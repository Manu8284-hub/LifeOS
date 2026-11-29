import express from 'express';
import { protect } from '../middleware/auth.js';
import { simulateFutureTrajectory } from '../controllers/futureController.js';

const router = express.Router();

router.use(protect);
router.get('/', simulateFutureTrajectory);
router.post('/', simulateFutureTrajectory);
router.get('/simulate', simulateFutureTrajectory);
router.post('/simulate', simulateFutureTrajectory);

export default router;
