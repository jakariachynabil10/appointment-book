const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

async function setupDatabase() {
  try {
    // Connect without database selected
    const connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '',
      multipleStatements: true
    });

    console.log("Connected to local MySQL successfully.");

    await connection.query('CREATE DATABASE IF NOT EXISTS smart_appointment;');
    console.log("Created database smart_appointment (if it didn't exist).");

    await connection.query('USE smart_appointment;');

    // Read schema.sql
    const schemaPath = path.join(__dirname, 'schema.sql');
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');

    console.log("Executing schema.sql...");
    
    // Split by semicolons and filter out empty statements
    const statements = schemaSql.split(';').map(s => s.trim()).filter(s => s.length > 0);
    
    for (const statement of statements) {
      await connection.query(statement);
    }
    
    console.log("Schema successfully imported!");
    await connection.end();
  } catch (error) {
    console.error("Error setting up database:", error);
    process.exit(1);
  }
}

setupDatabase();
