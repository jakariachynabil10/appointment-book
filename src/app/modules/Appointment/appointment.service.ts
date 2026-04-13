import db from "../../../shared/db";
import { Request } from "express";
import { RowDataPacket } from "mysql2";
import crypto from "crypto";
import { AppointmentStatus } from "../../../shared/types";

const createAppointment = async (req: Request) => {
  const { userId, specialistId, serviceId, date, startTime, endTime } = req.body;

  const appointmentDate = new Date(date);
  const start = new Date(startTime);
  const end = new Date(endTime);

  // ✅ Check if specialist already booked at that time
  const [conflictRows] = await db.execute<RowDataPacket[]>(`
    SELECT id FROM Appointment 
    WHERE specialistId = ? 
      AND date = DATE(?) 
      AND startTime <= ? 
      AND endTime >= ?
  `, [specialistId, appointmentDate, end, start]);

  if (conflictRows.length > 0) {
    throw new Error("The specialist is already booked during this time slot");
  }

  const id = crypto.randomUUID();

  await db.execute(`
    INSERT INTO Appointment (id, userId, specialistId, serviceId, status, date, startTime, endTime, createdAt, updatedAt) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(3), NOW(3))
  `, [id, userId, specialistId, serviceId, AppointmentStatus.PENDING, appointmentDate, start, end]);

  const [rows] = await db.execute<RowDataPacket[]>(`
    SELECT a.*, 
           u.id as u_id, u.name as u_name, u.email as u_email, u.profilePhoto as u_profilePhoto,
           s.id as s_id, s.name as s_name, s.email as s_email, s.specialty as s_specialty, s.profilePhoto as s_profilePhoto,
           srv.id as srv_id, srv.name as srv_name, srv.description as srv_description, srv.duration as srv_duration, srv.price as srv_price
    FROM Appointment a
    JOIN User u ON a.userId = u.id
    JOIN Specialist s ON a.specialistId = s.id
    JOIN Service srv ON a.serviceId = srv.id
    WHERE a.id = ?
  `, [id]);

  const row = rows[0];
  const { 
    u_id, u_name, u_email, u_profilePhoto,
    s_id, s_name, s_email, s_specialty, s_profilePhoto,
    srv_id, srv_name, srv_description, srv_duration, srv_price,
    ...appData 
  } = row;

  return {
    ...appData,
    user: { id: u_id, name: u_name, email: u_email, profilePhoto: u_profilePhoto },
    specialist: { id: s_id, name: s_name, email: s_email, specialty: s_specialty, profilePhoto: s_profilePhoto },
    service: { id: srv_id, name: srv_name, description: srv_description, duration: srv_duration, price: srv_price }
  };
};

const getUserAppointments = async (userId: string) => {
  const [rows] = await db.execute<RowDataPacket[]>(`
    SELECT a.*, 
           s.id as s_id, s.name as s_name, s.email as s_email, s.specialty as s_specialty, s.profilePhoto as s_profilePhoto,
           srv.id as srv_id, srv.name as srv_name, srv.description as srv_description, srv.duration as srv_duration, srv.price as srv_price
    FROM Appointment a
    JOIN Specialist s ON a.specialistId = s.id
    JOIN Service srv ON a.serviceId = srv.id
    WHERE a.userId = ?
    ORDER BY a.date DESC
  `, [userId]);

  return rows.map((row: RowDataPacket) => {
    const { 
      s_id, s_name, s_email, s_specialty, s_profilePhoto,
      srv_id, srv_name, srv_description, srv_duration, srv_price,
      ...appData 
    } = row;

    return {
      ...appData,
      specialist: { id: s_id, name: s_name, email: s_email, specialty: s_specialty, profilePhoto: s_profilePhoto },
      service: { id: srv_id, name: srv_name, description: srv_description, duration: srv_duration, price: srv_price }
    };
  });
};

const updateAppointmentStatus = async (req: Request) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!Object.values(AppointmentStatus).includes(status)) {
    throw new Error("Invalid appointment status");
  }

  await db.execute(`UPDATE Appointment SET status = ? WHERE id = ?`, [status, id]);

  const [rows] = await db.execute<RowDataPacket[]>('SELECT * FROM Appointment WHERE id = ?', [id]);
  return rows[0];
};

const getAllAppointment = async () => {
  const [rows] = await db.execute<RowDataPacket[]>(`
    SELECT a.*, 
           u.id as u_id, u.name as u_name, u.email as u_email, u.profilePhoto as u_profilePhoto,
           s.id as s_id, s.name as s_name, s.email as s_email, s.specialty as s_specialty, s.profilePhoto as s_profilePhoto,
           srv.id as srv_id, srv.name as srv_name, srv.description as srv_description, srv.duration as srv_duration, srv.price as srv_price
    FROM Appointment a
    JOIN User u ON a.userId = u.id
    JOIN Specialist s ON a.specialistId = s.id
    JOIN Service srv ON a.serviceId = srv.id
    ORDER BY a.date DESC
  `);

  return rows.map((row: RowDataPacket) => {
    const { 
      u_id, u_name, u_email, u_profilePhoto,
      s_id, s_name, s_email, s_specialty, s_profilePhoto,
      srv_id, srv_name, srv_description, srv_duration, srv_price,
      ...appData 
    } = row;

    return {
      ...appData,
      user: { id: u_id, name: u_name, email: u_email, profilePhoto: u_profilePhoto },
      specialist: { id: s_id, name: s_name, email: s_email, specialty: s_specialty, profilePhoto: s_profilePhoto },
      service: { id: srv_id, name: srv_name, description: srv_description, duration: srv_duration, price: srv_price }
    };
  });
};

export const appointmentService = {
  createAppointment,
  getUserAppointments,
  updateAppointmentStatus,
  getAllAppointment
};
