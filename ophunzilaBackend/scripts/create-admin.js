require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const pool = require('../models/db');
const bcrypt = require('bcryptjs');

async function createAdmin() {
  try {
    const passwordHash = await bcrypt.hash('test123', 10);
    await pool.query(`
      INSERT INTO users (name, email, password, role, is_verified) 
      VALUES ($1, $2, $3, $4, $5) 
      ON CONFLICT (email) DO UPDATE 
      SET password = $3, role = $4, is_verified = $5
    `, ['Test Admin', 'test@example.com', passwordHash, 'admin', true]);
    console.log("Admin user test@example.com created successfully.");
    process.exit(0);
  } catch (e) {
    console.error("Error creating admin user:", e);
    process.exit(1);
  }
}

createAdmin();
