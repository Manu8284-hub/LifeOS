import express from 'express';
import {
  getCodingSessions,
  createCodingSession,
  deleteCodingSession,
  getCodingStats,
} from '../controllers/codingController.js';
import { protect } from '../middleware/auth.js';
import { validateCodingSession } from '../middleware/validator.js';

const router = express.Router();

router.use(protect);

router.get('/', getCodingSessions);
router.post('/', validateCodingSession, createCodingSession);
router.delete('/:id', deleteCodingSession);
router.get('/stats', getCodingStats);

export default router;

