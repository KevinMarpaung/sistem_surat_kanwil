import pool from "../config/database.js";

// Fungsi untuk mengambil semua data pegawai
export const getAllUsersData = async () => {
  const connection = await pool.getConnection();
  try {
    // ⚠️ PENTING: Ganti 'users' dengan nama tabel pegawai kamu yang sebenarnya (misal: 'pegawai' atau 'users')
    const [rows] = await connection.query(
      "SELECT id, nama, nip, pangkat, jabatan, unit_kerja FROM pegawai ORDER BY id DESC",
    );
    return rows;
  } finally {
    connection.release();
  }
};

export const deleteUserData = async (id) => {
  const connection = await pool.getConnection();
  try {
    await connection.query("DELETE FROM users WHERE id = ?", [id]);
    return true;
  } finally {
    connection.release();
  }
};
