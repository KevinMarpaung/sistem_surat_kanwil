import { getAllUsersData, deleteUserData } from "../models/userModel.js";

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
