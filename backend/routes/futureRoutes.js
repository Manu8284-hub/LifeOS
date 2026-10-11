import express from 'express';
import { protect } from '../middleware/auth.js';
import { simulateFutureTrajectory } from '../controllers/futureController.js';

const router = express.Router();

router.use(protect);
router.post('/simulate', simulateFutureTrajectory);

export default router;
