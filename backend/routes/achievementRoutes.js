import express from 'express';
import { demoState } from '../utils/demoData.js';
import Achievement from '../models/Achievement.js';
import { isDatabaseConnected } from '../config/db.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);
router.get('/', (req, res) => {
  if (isDatabaseConnected()) {
    return Achievement.find({ userId: req.user.id }).sort({ createdAt: 1 })
      .then((achievements) => res.status(200).json({ success: true, achievements }));
  }
  const achievements = demoState.achievements;
  return res.status(200).json({ success: true, achievements });
});

export default router;
