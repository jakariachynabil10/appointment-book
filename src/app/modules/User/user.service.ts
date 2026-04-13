import bcrypt from "bcryptjs";
import { fileUploader } from "../../../helpers/fileUploder";
import db from "../../../shared/db";
import { Role, User, Specialist, Appointment } from "../../../shared/types";
import { Request } from "express";
import { IAuthUser } from "./user.interface";
import { RowDataPacket, ResultSetHeader } from "mysql2";
import crypto from "crypto";

/**
 * Create ADMIN
 */
const createAdmin = async (req: Request) => {
  const { name, email, password } = req.body;
  const file: any = req.file;

  if (file) {
    const uploadToCloudinary = await fileUploader.uploadToCloudinary(file);
    req.body.profilePhoto = uploadToCloudinary?.secure_url;
  }

  const [existingUserRows] = await db.execute<RowDataPacket[]>('SELECT id FROM User WHERE email = ?', [email]);
  if (existingUserRows.length > 0) throw new Error("User with this email already exists");

  const hashedPassword = await bcrypt.hash(password, 10);
  const id = crypto.randomUUID();

  await db.execute(
    'INSERT INTO User (id, name, email, password, profilePhoto, role, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, NOW(3), NOW(3))',
    [id, name, email, hashedPassword, req.body.profilePhoto || null, Role.ADMIN]
  );

  const [newUserRows] = await db.execute<RowDataPacket[]>('SELECT id, name, email, profilePhoto, role, createdAt, updatedAt FROM User WHERE id = ?', [id]);
  return newUserRows[0];
};

/**
 * Create REGULAR USER
 */
const createUser = async (req: Request) => {
  const { name, email, password } = req.body;
  const file: any = req.file;

  if (file) {
    const uploadToCloudinary = await fileUploader.uploadToCloudinary(file);
    req.body.profilePhoto = uploadToCloudinary?.secure_url;
  }

  const [existingUserRows] = await db.execute<RowDataPacket[]>('SELECT id FROM User WHERE email = ?', [email]);
  if (existingUserRows.length > 0) throw new Error("User with this email already exists");

  const hashedPassword = await bcrypt.hash(password, 10);
  const id = crypto.randomUUID();

  await db.execute(
    'INSERT INTO User (id, name, email, password, profilePhoto, role, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, NOW(3), NOW(3))',
    [id, name, email, hashedPassword, req.body.profilePhoto || null, Role.USER]
  );

  const [newUserRows] = await db.execute<RowDataPacket[]>('SELECT id, name, email, profilePhoto, role, createdAt, updatedAt FROM User WHERE id = ?', [id]);
  return newUserRows[0];
};

/**
 * Get all users (no passwords)
 */
const getAllFromDB = async () => {
  const [rows] = await db.execute<RowDataPacket[]>('SELECT id, name, email, role, profilePhoto, createdAt, updatedAt FROM User ORDER BY createdAt DESC');
  return rows;
};

/**
 * Get logged-in user's profile (no password)
 */
const getMyProfile = async (user: IAuthUser) => {
  if (!user?.email) throw new Error("Invalid user");

  let userInfo: any;

  if (user.role === Role.SPECIALIST) {
    const [specRows] = await db.execute<RowDataPacket[]>('SELECT * FROM Specialist WHERE email = ?', [user.email]);
    if (specRows.length === 0) throw new Error("Specialist not found");
    userInfo = specRows[0];

    const [appointments] = await db.execute<RowDataPacket[]>(`
      SELECT a.*, u.id as u_id, u.name as u_name, u.email as u_email, u.profilePhoto as u_profilePhoto
      FROM Appointment a
      JOIN User u ON a.userId = u.id
      WHERE a.specialistId = ?
    `, [userInfo.id]);
    
    userInfo.appointments = appointments.map((a: any) => {
      const { u_id, u_name, u_email, u_profilePhoto, ...appData } = a;
      return {
        ...appData,
        user: { id: u_id, name: u_name, email: u_email, profilePhoto: u_profilePhoto }
      };
    });
  } else {
    const [userRows] = await db.execute<RowDataPacket[]>('SELECT * FROM User WHERE email = ?', [user.email]);
    if (userRows.length === 0) throw new Error("User not found");
    userInfo = userRows[0];

    const [appointments] = await db.execute<RowDataPacket[]>(`
      SELECT a.*, s.id as s_id, s.name as s_name, s.email as s_email, s.specialty as s_specialty, s.profilePhoto as s_profilePhoto
      FROM Appointment a
      JOIN Specialist s ON a.specialistId = s.id
      WHERE a.userId = ?
    `, [userInfo.id]);

    userInfo.appointments = appointments.map((a: any) => {
      const { s_id, s_name, s_email, s_specialty, s_profilePhoto, ...appData } = a;
      return {
        ...appData,
        specialist: { id: s_id, name: s_name, email: s_email, specialty: s_specialty, profilePhoto: s_profilePhoto }
      };
    });
  }

  // remove password field if it exists
  if (userInfo.password) {
    delete userInfo.password;
  }

  return userInfo;
};

/**
 * Delete user (with cascade handling)
 */
const deleteUserById = async (id: string) => {
  const [userRows] = await db.execute<RowDataPacket[]>('SELECT * FROM User WHERE id = ?', [id]);
  if (userRows.length === 0) throw new Error("User not found");
  const user = userRows[0] as User;

  const connection = await db.getConnection();
  await connection.beginTransaction();

  try {
    if (user.role === Role.SPECIALIST) {
      const [specRows] = await connection.execute<RowDataPacket[]>('SELECT id FROM Specialist WHERE email = ?', [user.email]);
      if (specRows.length > 0) {
        const specId = specRows[0].id;
        await connection.execute('DELETE FROM Appointment WHERE specialistId = ?', [specId]);
        await connection.execute('DELETE FROM Availability WHERE specialistId = ?', [specId]);
        await connection.execute('DELETE FROM Service WHERE specialistId = ?', [specId]);
        await connection.execute('DELETE FROM Specialist WHERE id = ?', [specId]);
      }
    }

    await connection.execute('DELETE FROM Appointment WHERE userId = ?', [id]);
    await connection.execute('DELETE FROM User WHERE id = ?', [id]);
    
    await connection.commit();
    connection.release();

    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  } catch (error) {
    await connection.rollback();
    connection.release();
    throw error;
  }
};

export const userService = {
  createAdmin,
  createUser,
  getAllFromDB,
  getMyProfile,
  deleteUserById,
};
