import express from 'express';
import {
  getWorkouts,
  createWorkout,
  deleteWorkout,
  getFitnessStats,
} from '../controllers/fitnessController.js';
import { protect } from '../middleware/auth.js';
import { validateWorkout } from '../middleware/validator.js';

const router = express.Router();

router.use(protect);

router.get('/', getWorkouts);
router.post('/', validateWorkout, createWorkout);
router.delete('/:id', deleteWorkout);
router.get('/stats', getFitnessStats);

export default router;

