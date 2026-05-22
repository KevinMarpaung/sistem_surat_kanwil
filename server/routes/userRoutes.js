import express from "express";
// 1. Tambahkan toggleHukdis ke dalam daftar impor
import {
  getUsers,
  deleteUser,
  toggleHukdis,
  createUser,
} from "../controllers/userController.js";

const router = express.Router();

// Route untuk mengambil data: GET /api/users
router.get("/", getUsers);

// 2. Route baru untuk update status Hukdis: PATCH /api/users/:id/hukdis
router.patch("/:id/hukdis", toggleHukdis);

// Route untuk menghapus data: DELETE /api/users/:id
router.delete("/:id", deleteUser);
router.post("/", createUser);

export default router;
