import { demoState } from '../utils/demoData.js';
import { generateRecommendations } from '../services/recommendationService.js';
import User from '../models/User.js';
import DailyLog from '../models/DailyLog.js';
import Goal from '../models/Goal.js';
import { isDatabaseConnected } from '../config/db.js';
import { answerCoachQuestion, buildCoachContext } from '../services/coachService.js';

const getUserContext = async (userId) => {
  if (!isDatabaseConnected()) {
    const user = demoState.users.find((item) => item.id === userId);
    const logs = user ? demoState.logs.filter((log) => log.userId === user.id) : [];
    const goals = demoState.goals.filter((goal) => goal.userId === userId);
    return { user, logs, goals, recommendations: generateRecommendations(logs, user || {}, goals) };
  }
  const [user, logs, goals] = await Promise.all([
    User.findById(userId).lean(),
    DailyLog.find({ userId }).sort({ date: -1 }).lean(),
    Goal.find({ userId }).sort({ createdAt: -1 }).lean(),
  ]);
  return { user, logs, goals, recommendations: generateRecommendations(logs, user || {}, goals) };
};

export const chatWithAI = async (req, res) => {
  const { question } = req.body;
  if (!question?.trim()) return res.status(400).json({ success: false, message: 'A question is required.' });
  const { user, logs, goals, recommendations } = await getUserContext(req.user?.id);
  const sortedLogs = [...logs].sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const aiContext = buildCoachContext({ user, logs: sortedLogs, goals, recommendations });
  const answer = answerCoachQuestion(question, aiContext);

  return res.status(200).json({ success: true, answer, context: aiContext, mode: 'contextual-fallback' });
};

export const getRecommendations = async (req, res) => {
  const { user, logs, goals } = await getUserContext(req.user?.id);
  const recommendations = generateRecommendations(logs, user || {}, goals);

  return res.status(200).json({ success: true, recommendations });
};

export const generateDailyPlan = async (req, res) => {
  const { user } = await getUserContext(req.user?.id);
  const defaultPlan = [
    '08:00 - College',
    '12:30 - Deep study',
    '15:30 - Lunch and reset',
    '18:00 - DSA practice',
    '20:00 - Project work',
    '21:30 - Revision',
    '22:30 - Wind down',
  ];

  demoState.dailyPlans.push({ id: `plan-${Date.now()}`, date: new Date().toISOString().slice(0, 10), slots: defaultPlan });

  return res.status(200).json({ success: true, plan: defaultPlan, user });
};
