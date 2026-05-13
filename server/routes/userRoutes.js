import express from "express";
import { getUsers, deleteUser } from "../controllers/userController.js";

const router = express.Router();

// Route untuk mengambil data: GET /api/users
router.get("/", getUsers);

// Route untuk menghapus data: DELETE /api/users/:id
router.delete("/:id", deleteUser);

export default router;
