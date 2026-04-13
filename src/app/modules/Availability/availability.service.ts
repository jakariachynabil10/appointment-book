import db from "../../../shared/db";
import { Request } from "express";
import { RowDataPacket } from "mysql2";
import crypto from "crypto";

/**
 * Create availability for a specialist (with conflict prevention)
 */
const createAvailability = async (req: Request) => {
  const { specialistId, dayOfWeek, startTime, endTime } = req.body;

  if (!specialistId || dayOfWeek === undefined || !startTime || !endTime) {
    throw new Error("specialistId, dayOfWeek, startTime, and endTime are required");
  }

  const start = new Date(startTime);
  const end = new Date(endTime);

  if (start >= end) {
    throw new Error("Start time must be before end time");
  }

  // 🔍 Check for overlapping availability
  const [conflictRows] = await db.execute<RowDataPacket[]>(`
    SELECT id FROM Availability 
    WHERE specialistId = ? 
      AND dayOfWeek = ? 
      AND startTime < ? 
      AND endTime > ?
  `, [specialistId, parseInt(dayOfWeek), end, start]);

  if (conflictRows.length > 0) {
    throw new Error("Availability conflict: Time slot overlaps with an existing one");
  }

  const id = crypto.randomUUID();

  // ✅ Create new availability
  await db.execute(`
    INSERT INTO Availability (id, specialistId, dayOfWeek, startTime, endTime, createdAt, updatedAt) 
    VALUES (?, ?, ?, ?, ?, NOW(3), NOW(3))
  `, [id, specialistId, parseInt(dayOfWeek), start, end]);

  const [newAvailRows] = await db.execute<RowDataPacket[]>('SELECT * FROM Availability WHERE id = ?', [id]);
  return newAvailRows[0];
};

/**
 * Get availability by specialistId
 */
const getAvailabilityBySpecialist = async (specialistId: string) => {
  const [rows] = await db.execute<RowDataPacket[]>(`
    SELECT * FROM Availability WHERE specialistId = ? ORDER BY dayOfWeek ASC
  `, [specialistId]);

  return rows;
};

export const availabilityService = {
  createAvailability,
  getAvailabilityBySpecialist,
};
