import express from 'express';
import {
  getScreenTimeRecords,
  createScreenTimeRecord,
  deleteScreenTimeRecord,
  getScreenTimeStats,
} from '../controllers/screenTimeController.js';
import { protect } from '../middleware/auth.js';
import { validateScreenTime } from '../middleware/validator.js';

const router = express.Router();

router.use(protect);

router.get('/', getScreenTimeRecords);
router.post('/', validateScreenTime, createScreenTimeRecord);
router.delete('/:id', deleteScreenTimeRecord);
router.get('/stats', getScreenTimeStats);

export default router;

