const mysql = require('mysql2/promise');

async function createDatabase() {
  try {
    const connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: 'root',
    });
    await connection.query('CREATE DATABASE IF NOT EXISTS trikarsa_db;');
    console.log('Database trikarsa_db created or already exists.');
    await connection.end();
  } catch (error) {
    console.error('Error creating database:', error);
  }
}

createDatabase();
