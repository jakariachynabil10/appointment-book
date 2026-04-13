import bcrypt from "bcryptjs";
import crypto from "crypto";
import db from "./shared/db";
import { Role } from "./shared/types";

const seedAdmin = async () => {
  try {
    const adminEmail = "admin@example.com";
    const adminPassword = "password123";

    // Check if an admin already exists
    const [existingAdminRows]: any = await db.execute(
      'SELECT id FROM User WHERE email = ?',
      [adminEmail]
    );

    if (existingAdminRows.length > 0) {
      console.log(`Admin with email ${adminEmail} already exists!`);
      process.exit();
    }

    const hashedPassword = await bcrypt.hash(adminPassword, 10);
    const id = crypto.randomUUID();

    console.log(`Creating Admin...`);
    await db.execute(
      'INSERT INTO User (id, name, email, password, role, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, NOW(3), NOW(3))',
      [id, "Super Admin", adminEmail, hashedPassword, Role.SUPERADMIN]
    );

    console.log(`Successfully seeded Super Admin!`);
    console.log(`Email: ${adminEmail}`);
    console.log(`Password: ${adminPassword}`);
    process.exit(0);
  } catch (err) {
    console.error("Failed to seed admin:", err);
    process.exit(1);
  }
};

seedAdmin();
