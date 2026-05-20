import express from "express";
import {
  submitSuratRequest,
  getSuratList,
  checkSuratStatus,
  downloadSuratByTicket,
  approveSurat,
  rejectSurat,
  deleteSurat,
} from "../controllers/suratController.js";
import { authenticateToken } from "../middleware/auth.js";

const router = express.Router();

// Public routes
router.post("/submit", submitSuratRequest);
router.get("/status/:nomor_tiket", checkSuratStatus);
router.get("/download/:nomor_tiket", downloadSuratByTicket);

// Admin only routes
router.get("/list", authenticateToken, getSuratList);
router.patch("/:id/approve", authenticateToken, approveSurat);
router.patch("/:id/reject", authenticateToken, rejectSurat);
router.delete("/:id", authenticateToken, deleteSurat);

export default router;
