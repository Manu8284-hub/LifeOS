import express from 'express';
import {
  getStudySessions,
  createStudySession,
  deleteStudySession,
  getStudyStats,
} from '../controllers/studyController.js';
import { protect } from '../middleware/auth.js';
import { validateStudySession } from '../middleware/validator.js';

const router = express.Router();

router.use(protect);

router.get('/', getStudySessions);
router.post('/', validateStudySession, createStudySession);
router.delete('/:id', deleteStudySession);
router.get('/stats', getStudyStats);

export default router;

