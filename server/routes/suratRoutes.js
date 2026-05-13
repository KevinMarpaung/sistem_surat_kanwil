import express from 'express';
import {
  submitSuratRequest,
  getSuratList,
  approveSurat,
  rejectSurat,
  deleteSurat,
} from '../controllers/suratController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.post('/submit', submitSuratRequest);

// Admin only routes
router.get('/list', authenticateToken, getSuratList);
router.patch('/:id/approve', authenticateToken, approveSurat);
router.patch('/:id/reject', authenticateToken, rejectSurat);
router.delete('/:id', authenticateToken, deleteSurat);

export default router;
