import express from 'express';
import { getDailyInsight, getLifeScoreHistory, getSummaryAnalytics, getTrends } from '../controllers/analyticsController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);
router.get('/summary', getSummaryAnalytics);
router.get('/trends', getTrends);
router.get('/life-score', getLifeScoreHistory);
router.get('/daily-insight', getDailyInsight);

export default router;
