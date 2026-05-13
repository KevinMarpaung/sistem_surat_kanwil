import pool from "../config/database.js";

export const checkNIPExists = async (nip) => {
  const connection = await pool.getConnection();
  try {
    const [rows] = await connection.query(
      "SELECT id FROM surat_requests WHERE nip = ?",
      [nip],
    );
    return rows.length > 0;
  } finally {
    connection.release();
  }
};

export const createSuratRequest = async (data) => {
  const connection = await pool.getConnection();
  try {
    const { nama, nip, jabatan, pangkat, unit_kerja, fileSurat } = data;

    // 1. Simpan data ke tabel pengajuan surat
    const [result] = await connection.query(
      "INSERT INTO surat_requests (nama, nip, jabatan, pangkat, unit_kerja, file_surat, status) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [nama, nip, jabatan, pangkat, unit_kerja, fileSurat, "Pending"],
    );

    // 2. CEK & SIMPAN OTOMATIS KE TABEL PEGAWAI
    const [cekPegawai] = await connection.query(
      "SELECT id FROM pegawai WHERE nip = ?",
      [nip],
    );

    // Jika NIP belum terdaftar di tabel pegawai, tambahkan datanya otomatis
    if (cekPegawai.length === 0) {
      await connection.query(
        "INSERT INTO pegawai (nama, nip, pangkat, jabatan, unit_kerja) VALUES (?, ?, ?, ?, ?)",
        [nama, nip, pangkat, jabatan, unit_kerja],
      );
    }

    return {
      id: result.insertId,
      nama,
      nip,
      jabatan,
      pangkat,
      unit_kerja,
      file_surat: fileSurat,
      status: "Pending",
    };
  } finally {
    connection.release();
  }
};

export const getAllSuratRequests = async () => {
  const connection = await pool.getConnection();
  try {
    const [rows] = await connection.query(
      "SELECT id, nama, nip, jabatan, pangkat, unit_kerja, status, file_surat, created_at FROM surat_requests ORDER BY created_at DESC",
    );
    return rows;
  } finally {
    connection.release();
  }
};

export const getSuratRequestById = async (id) => {
  const connection = await pool.getConnection();
  try {
    const [rows] = await connection.query(
      "SELECT * FROM surat_requests WHERE id = ?",
      [id],
    );
    return rows[0] || null;
  } finally {
    connection.release();
  }
};

export const updateSuratStatus = async (id, status) => {
  const connection = await pool.getConnection();
  try {
    await connection.query(
      "UPDATE surat_requests SET status = ? WHERE id = ?",
      [status, id],
    );
    return true;
  } finally {
    connection.release();
  }
};

export const deleteSuratRequest = async (id) => {
  const connection = await pool.getConnection();
  try {
    await connection.query("DELETE FROM surat_requests WHERE id = ?", [id]);
    return true;
  } finally {
    connection.release();
  }
};

export const updateSuratData = async (id, data) => {
  const connection = await pool.getConnection();
  try {
    const { status, nomor_surat, tanggal_acc, file_surat } = data;
    await connection.query(
      "UPDATE surat_requests SET status = ?, nomor_surat = ?, tanggal_acc = ?, file_surat = ? WHERE id = ?",
      [status, nomor_surat, tanggal_acc, file_surat, id],
    );
    return true;
  } finally {
    connection.release();
  }
};
