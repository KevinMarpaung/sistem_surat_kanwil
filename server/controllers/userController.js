// 1. Tambahkan impor fungsi updateHukdisStatus
import {
  getAllUsersData,
  deleteUserData,
  updateHukdisStatus,
  createUserData,
} from "../models/userModel.js";

export const getUsers = async (req, res) => {
  try {
    const users = await getAllUsersData();
    res.status(200).json({
      success: true,
      data: users,
    });
  } catch (error) {
    console.error("Get Users Error:", error);
    res.status(500).json({
      success: false,
      message: "Terjadi kesalahan saat mengambil data pegawai",
    });
  }
};

// 2. Tambahkan fungsi baru untuk merubah status Hukdis
export const toggleHukdis = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body; // Menerima angka 1 atau 0 dari frontend

    // Validasi input
    if (id === undefined || status === undefined) {
      return res.status(400).json({
        success: false,
        message: "ID dan Status harus disediakan",
      });
    }

    // Panggil fungsi model yang sudah dibuat sebelumnya
    await updateHukdisStatus(id, status);

    res.status(200).json({
      success: true,
      message:
        status === 1
          ? "Pegawai berhasil ditandai sedang Hukuman Disiplin"
          : "Status hukuman pegawai berhasil dicabut",
    });
  } catch (error) {
    console.error("Toggle Hukdis Error:", error);
    res.status(500).json({
      success: false,
      message: "Terjadi kesalahan saat memperbarui status hukuman",
    });
  }
};

export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "ID pegawai harus disediakan",
      });
    }

    await deleteUserData(id);

    res.status(200).json({
      success: true,
      message: "Data pegawai berhasil dihapus",
    });
  } catch (error) {
    console.error("Delete User Error:", error);
    res.status(500).json({
      success: false,
      message: "Terjadi kesalahan saat menghapus pegawai",
    });
  }
};

export const createUser = async (req, res) => {
  try {
    const { nama, nip, pangkat, jabatan } = req.body;

    // Validasi singkat
    if (!nama || !nip || !pangkat || !jabatan) {
      return res
        .status(400)
        .json({ success: false, message: "Semua form harus diisi" });
    }

    await createUserData(req.body);

    res
      .status(201)
      .json({ success: true, message: "Pegawai berhasil ditambahkan" });
  } catch (error) {
    console.error("Create User Error:", error);
    // Jika NIP duplikat di database
    if (error.code === "ER_DUP_ENTRY") {
      return res
        .status(409)
        .json({ success: false, message: "NIP sudah terdaftar di database" });
    }
    res
      .status(500)
      .json({ success: false, message: "Gagal menyimpan ke database" });
  }
};
