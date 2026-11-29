import express from 'express';
import {
  chatWithAI,
  generateDailyPlan,
  getRecommendations,
  getConversations,
  getConversationById,
  deleteConversation,
  getMLPredictions,
} from '../controllers/aiController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);
router.post('/chat', chatWithAI);
router.post('/recommendations', getRecommendations);
router.post('/daily-plan', generateDailyPlan);
router.get('/conversations', getConversations);
router.get('/conversations/:id', getConversationById);
router.delete('/conversations/:id', deleteConversation);
router.get('/predictions', getMLPredictions);
router.post('/predictions', getMLPredictions);

export default router;
