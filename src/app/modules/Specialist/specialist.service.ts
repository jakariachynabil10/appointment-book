import { Request } from "express";
import { Role } from "../../../shared/types";
import { fileUploader } from "../../../helpers/fileUploder";
import db from "../../../shared/db";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { RowDataPacket } from "mysql2";

/**
 * Create SPECIALIST
 * - Adds record in User table (role = SPECIALIST)
 * - Adds record in Specialist table
 */
const createSpecialist = async (req: Request) => {
  const { name, email, password, specialty } = req.body;
  const file: any = req.file;

  if (file) {
    const uploadToCloudinary = await fileUploader.uploadToCloudinary(file);
    req.body.profilePhoto = uploadToCloudinary?.secure_url;
  }

  const [existingUserRows] = await db.execute<RowDataPacket[]>('SELECT id FROM User WHERE email = ?', [email]);
  if (existingUserRows.length > 0) throw new Error("User with this email already exists");

  const [existingSpecialistRows] = await db.execute<RowDataPacket[]>('SELECT id FROM Specialist WHERE email = ?', [email]);
  if (existingSpecialistRows.length > 0) throw new Error("Specialist with this email already exists");

  const hashedPassword = await bcrypt.hash(password, 10);
  const userId = crypto.randomUUID();
  const specialistId = crypto.randomUUID();

  const connection = await db.getConnection();
  await connection.beginTransaction();

  try {
    await connection.execute(
      'INSERT INTO User (id, name, email, password, profilePhoto, role, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, NOW(3), NOW(3))',
      [userId, name, email, hashedPassword, req.body.profilePhoto || null, Role.SPECIALIST]
    );

    await connection.execute(
      'INSERT INTO Specialist (id, name, email, specialty, profilePhoto, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, NOW(3), NOW(3))',
      [specialistId, name, email, specialty || null, req.body.profilePhoto || null]
    );

    await connection.commit();
    connection.release();

    const [newUserRows] = await db.execute<RowDataPacket[]>('SELECT id, name, email, profilePhoto, role, createdAt, updatedAt FROM User WHERE id = ?', [userId]);
    const [newSpecialistRows] = await db.execute<RowDataPacket[]>('SELECT id, name, email, profilePhoto, createdAt, updatedAt FROM Specialist WHERE id = ?', [specialistId]);

    return { user: newUserRows[0], specialist: newSpecialistRows[0] };
  } catch (error) {
    await connection.rollback();
    connection.release();
    throw error;
  }
};

/**
 * Get All Specialists
 */
const getAllSpecialist = async () => {
  const [specialists] = await db.execute<RowDataPacket[]>('SELECT * FROM Specialist ORDER BY createdAt DESC');
  
  if (specialists.length === 0) return [];

  const specialistIds = specialists.map((s: any) => s.id);
  const placeholders = specialistIds.map(() => '?').join(',');

  const [availabilities] = await db.execute<RowDataPacket[]>(
    `SELECT * FROM Availability WHERE specialistId IN (${placeholders})`,
    specialistIds
  );

  const [appointments] = await db.execute<RowDataPacket[]>(
    `SELECT * FROM Appointment WHERE specialistId IN (${placeholders})`,
    specialistIds
  );

  return specialists.map((s: any) => ({
    ...s,
    availability: availabilities.filter((a: any) => a.specialistId === s.id),
    appointments: appointments.filter((a: any) => a.specialistId === s.id),
  }));
};

/**
 * Get Appointments by Specialist ID
 */
const getAppointmentBySpecialistID = async (specialistId: string) => {
  const [specRows] = await db.execute<RowDataPacket[]>('SELECT * FROM Specialist WHERE id = ?', [specialistId]);
  if (specRows.length === 0) throw new Error("Specialist not found");
  const specialist = specRows[0];

  const [appointments] = await db.execute<RowDataPacket[]>(`
    SELECT a.*, 
           u.id as u_id, u.name as u_name, u.email as u_email, u.profilePhoto as u_profilePhoto,
           s.id as s_id, s.name as s_name, s.specialty as s_specialty, s.profilePhoto as s_profilePhoto,
           srv.id as srv_id, srv.name as srv_name, srv.description as srv_description, srv.duration as srv_duration, srv.price as srv_price
    FROM Appointment a
    JOIN User u ON a.userId = u.id
    JOIN Specialist s ON a.specialistId = s.id
    JOIN Service srv ON a.serviceId = srv.id
    WHERE a.specialistId = ?
    ORDER BY a.date DESC
  `, [specialistId]);

  const formattedAppointments = appointments.map((a: any) => {
    const { 
      u_id, u_name, u_email, u_profilePhoto,
      s_id, s_name, s_specialty, s_profilePhoto,
      srv_id, srv_name, srv_description, srv_duration, srv_price,
      ...appData 
    } = a;

    return {
      ...appData,
      user: { id: u_id, name: u_name, email: u_email, profilePhoto: u_profilePhoto },
      specialist: { id: s_id, name: s_name, specialty: s_specialty, profilePhoto: s_profilePhoto },
      service: { id: srv_id, name: srv_name, description: srv_description, duration: srv_duration, price: srv_price }
    };
  });

  return {
    specialist,
    totalAppointments: formattedAppointments.length,
    appointments: formattedAppointments,
  };
};

export const specialistService = {
  createSpecialist,
  getAllSpecialist,
  getAppointmentBySpecialistID,
};
