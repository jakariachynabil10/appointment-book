import db from "../../../shared/db";
import { Request } from "express";
import { RowDataPacket } from "mysql2";
import crypto from "crypto";

/**
 * Create a new service
 * (Admin creates a service under a specific specialist)
 */
const createService = async (req: Request) => {
  const { name, description, duration, price, specialistId } = req.body;

  if (!name || !duration || !specialistId) {
    throw new Error("Name, duration, and specialistId are required");
  }

  const [specRows] = await db.execute<RowDataPacket[]>('SELECT id FROM Specialist WHERE id = ?', [specialistId]);
  if (specRows.length === 0) {
    throw new Error("Invalid specialist ID");
  }

  const id = crypto.randomUUID();
  const dur = parseInt(duration);
  const p = price ? parseFloat(price) : null;

  await db.execute(
    'INSERT INTO Service (id, name, description, duration, price, specialistId, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, NOW(3), NOW(3))',
    [id, name, description || null, dur, p, specialistId]
  );

  const [newServiceRows] = await db.execute<RowDataPacket[]>(`
    SELECT s.*, sp.id as sp_id, sp.name as sp_name, sp.email as sp_email, sp.specialty as sp_specialty, sp.profilePhoto as sp_profilePhoto, sp.createdAt as sp_createdAt, sp.updatedAt as sp_updatedAt 
    FROM Service s 
    LEFT JOIN Specialist sp ON s.specialistId = sp.id 
    WHERE s.id = ?
  `, [id]);

  const raw = newServiceRows[0];
  const { sp_id, sp_name, sp_email, sp_specialty, sp_profilePhoto, sp_createdAt, sp_updatedAt, ...serviceData } = raw;
  return {
    ...serviceData,
    specialist: {
      id: sp_id, name: sp_name, email: sp_email, specialty: sp_specialty, profilePhoto: sp_profilePhoto, createdAt: sp_createdAt, updatedAt: sp_updatedAt
    }
  };
};

/**
 * Get all services (with specialist info)
 */
const getAllServices = async () => {
  const [rows] = await db.execute<RowDataPacket[]>(`
    SELECT s.*, sp.id as sp_id, sp.name as sp_name, sp.email as sp_email 
    FROM Service s 
    LEFT JOIN Specialist sp ON s.specialistId = sp.id 
    ORDER BY s.createdAt DESC
  `);

  return rows.map((r: any) => {
    const { sp_id, sp_name, sp_email, ...serviceData } = r;
    return {
      ...serviceData,
      specialist: sp_id ? { id: sp_id, name: sp_name, email: sp_email } : null
    };
  });
};

const getServiceBySpecialistId = async (specialistId: string) => {
  if (!specialistId) {
    throw new Error("Specialist ID is required");
  }

  const [specRows] = await db.execute<RowDataPacket[]>('SELECT id FROM Specialist WHERE id = ?', [specialistId]);
  if (specRows.length === 0) {
    throw new Error("Specialist not found");
  }

  const [rows] = await db.execute<RowDataPacket[]>(`
    SELECT s.*, sp.id as sp_id, sp.name as sp_name, sp.email as sp_email 
    FROM Service s 
    LEFT JOIN Specialist sp ON s.specialistId = sp.id 
    WHERE s.specialistId = ?
    ORDER BY s.createdAt DESC
  `, [specialistId]);

  return rows.map((r: any) => {
    const { sp_id, sp_name, sp_email, ...serviceData } = r;
    return {
      ...serviceData,
      specialist: sp_id ? { id: sp_id, name: sp_name, email: sp_email } : null
    };
  });
};

export const serviceServices = {
  createService,
  getAllServices,
  getServiceBySpecialistId
};
