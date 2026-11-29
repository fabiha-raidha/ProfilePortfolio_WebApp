/**
 * db.js - MySQL Database Connection Pool
 * Uses mysql2/promise for clean async/await syntax and parameterized queries.
 */

const mysql = require('mysql2/promise');
require('dotenv').config();

// Create connection pool
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD !== undefined ? process.env.DB_PASSWORD : '',
  database: process.env.DB_NAME || 'portfolio_db',
  port: parseInt(process.env.DB_PORT, 10) || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0
});

// Test database connection helper
async function testConnection() {
  try {
    const connection = await pool.getConnection();
    console.log(`[DB] Connected successfully to MySQL database "${process.env.DB_NAME || 'portfolio_db'}" on host "${process.env.DB_HOST || 'localhost'}".`);
    connection.release();
    return true;
  } catch (error) {
    console.error('[DB] Database connection error:');
    console.error(`     Code: ${error.code || 'UNKNOWN'}`);
    console.error(`     Message: ${error.message}`);
    console.error('     Tip: Ensure MySQL service is running, credentials in .env are correct, and schema.sql has been executed.');
    return false;
  }
}

module.exports = {
  pool,
  testConnection
};
