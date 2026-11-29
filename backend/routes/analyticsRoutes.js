import express from 'express';
import {
  getDailyInsight,
  getLifeScoreHistory,
  getSummaryAnalytics,
  getTrends,
  getRecentActivities,
  getDashboardData,
} from '../controllers/analyticsController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.get('/dashboard', getDashboardData);
router.get('/summary', getSummaryAnalytics);
router.get('/trends', getTrends);
router.get('/life-score', getLifeScoreHistory);
router.get('/daily-insight', getDailyInsight);
router.get('/activities', getRecentActivities);

export default router;
