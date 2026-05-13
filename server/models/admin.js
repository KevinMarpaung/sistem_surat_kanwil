import pool from '../config/database.js';

export const findAdminByUsername = async (username) => {
  const connection = await pool.getConnection();
  try {
    const [rows] = await connection.query(
      'SELECT id, username, password FROM admins WHERE username = ?',
      [username]
    );
    return rows[0] || null;
  } finally {
    connection.release();
  }
};

export const getAdminById = async (id) => {
  const connection = await pool.getConnection();
  try {
    const [rows] = await connection.query(
      'SELECT id, username FROM admins WHERE id = ?',
      [id]
    );
    return rows[0] || null;
  } finally {
    connection.release();
  }
};
