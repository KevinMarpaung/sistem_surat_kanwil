import bcrypt from "bcryptjs";
import { findAdminByUsername } from "../models/admin.js";
import { generateToken } from "../middleware/auth.js";

export const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: "Username dan password harus diisi",
      });
    }

    // Find admin by username
    const admin = await findAdminByUsername(username);
    if (!admin) {
      return res.status(401).json({
        success: false,
        message: "Username atau password salah",
      });
    }



    const passwordMatch =await bcrypt.compare(password, admin.password);
    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: "Username atau password salah",
      });
    }

    const token = generateToken(admin.id, admin.username);

    res.status(200).json({
      success: true,
      message: "Login berhasil",
      data: {
        token,
        admin: {
          id: admin.id,
          username: admin.username,
        },
      },
    });
  } catch (error) {
    console.error("Login Error:", error);
    res.status(500).json({
      success: false,
      message: "Terjadi kesalahan server",
    });
  }
};

export const verifyToken = async (req, res) => {
  try {
    res.status(200).json({
      success: true,
      message: "Token valid",
      data: {
        admin: req.admin,
      },
    });
  } catch (error) {
    console.error("Verify Token Error:", error);
    res.status(500).json({
      success: false,
      message: "Terjadi kesalahan server",
    });
  }
};
