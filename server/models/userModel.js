import pool from "../config/database.js";

// Fungsi untuk mengambil semua data pegawai
export const getAllUsersData = async () => {
  const connection = await pool.getConnection();
  try {
    // Menambahkan 'is_hukuman_disiplin' ke dalam SELECT agar statusnya bisa dibaca di Admin Dashboard
    const [rows] = await connection.query(
      "SELECT id, nama, nip, pangkat, jabatan, unit_kerja, is_hukuman_disiplin FROM pegawai ORDER BY id DESC",
    );
    return rows;
  } finally {
    connection.release();
  }
};

// Fungsi baru untuk mengubah status hukuman disiplin
export const updateHukdisStatus = async (id, status) => {
  const connection = await pool.getConnection();
  try {
    // status dikirim sebagai 1 (Hukdis) atau 0 (Bersih)
    await connection.query(
      "UPDATE pegawai SET is_hukuman_disiplin = ? WHERE id = ?",
      [status, id],
    );
    return true;
  } finally {
    connection.release();
  }
};

export const deleteUserData = async (id) => {
  const connection = await pool.getConnection();
  try {
    // Pastikan nama tabel konsisten, jika tabel utama adalah 'pegawai', ganti 'users' menjadi 'pegawai'
    await connection.query("DELETE FROM pegawai WHERE id = ?", [id]);
    return true;
  } finally {
    connection.release();
  }
};

export const createUserData = async (data) => {
  const connection = await pool.getConnection();
  try {
    const { nama, nip, pangkat, jabatan, unit_kerja } = data;
    const [result] = await connection.query(
      "INSERT INTO pegawai (nama, nip, pangkat, jabatan, unit_kerja, is_hukuman_disiplin) VALUES (?, ?, ?, ?, ?, 1)",
      [nama, nip, pangkat, jabatan, unit_kerja],
    );
    return result;
  } finally {
    connection.release();
  }
};

// Tambahkan di bagian bawah models/userModel.js
export const checkStatusHukdisByNip = async (nip) => {
  const connection = await pool.getConnection();
  try {
    const [rows] = await connection.query(
      "SELECT is_hukuman_disiplin FROM pegawai WHERE nip = ?",
      [nip],
    );
    // Jika pegawai ditemukan, kembalikan statusnya (0 atau 1). Jika tidak, anggap 0 (aman).
    return rows.length > 0 ? rows[0].is_hukuman_disiplin : 0;
  } finally {
    connection.release();
  }
};
