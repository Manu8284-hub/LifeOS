import express from 'express';
import {
  getSleepRecords,
  createSleepRecord,
  deleteSleepRecord,
  getSleepStats,
} from '../controllers/sleepController.js';
import { protect } from '../middleware/auth.js';
import { validateSleepRecord } from '../middleware/validator.js';

const router = express.Router();

router.use(protect);

router.get('/', getSleepRecords);
router.post('/', validateSleepRecord, createSleepRecord);
router.delete('/:id', deleteSleepRecord);
router.get('/stats', getSleepStats);

export default router;

