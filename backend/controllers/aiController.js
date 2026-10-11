import { demoState } from '../utils/demoData.js';
import { generateRecommendations } from '../services/recommendationService.js';
import User from '../models/User.js';
import DailyLog from '../models/DailyLog.js';
import Goal from '../models/Goal.js';
import { isDatabaseConnected } from '../config/db.js';

const getUserContext = async (userId) => {
  if (!isDatabaseConnected()) {
    const user = demoState.users.find((item) => item.id === userId) || demoState.users[0];
    return { user, logs: demoState.logs.filter((log) => log.userId === user.id), goals: demoState.goals.filter((goal) => goal.userId === user.id), recommendations: demoState.recommendations };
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
  const { user, logs, goals, recommendations } = await getUserContext(req.user?.id);
  const aiContext = {
    recentLogs: logs.slice(-5),
    goals,
    recommendations,
    summary: { averageLife: logs.reduce((sum, item) => sum + (item.lifeScore || 72), 0) / Math.max(logs.length, 1) },
  };

  const answer = question?.toLowerCase().includes('productivity')
    ? 'Your productivity is strongest on days with at least 2.5 hours of focused study and at least 2 hours of coding. Reducing gaming before 10 p.m. should improve your momentum.'
    : question?.toLowerCase().includes('coding')
      ? 'Your coding trend improves when you protect your after-class block. A 90-minute focused sprint with a clear goal will likely outperform scattered second-screen sessions.'
      : question?.toLowerCase().includes('gaming')
        ? 'Your gaming minutes remain high enough to shrink your available recovery and study time. A 1–1.5 hour reduction would likely increase your focus and daily life score.'
        : question?.toLowerCase().includes('study')
          ? 'Your most successful study days include a clear block before 8 p.m. and a short review loop after coding sessions. Try a 60-minute deep-work block daily.'
          : `Based on your AI context, your recent performance suggests a consistent need for better sleep and a more focused daily plan. Your best days have both study and coding above 2 hours.`;

  return res.status(200).json({ success: true, answer, context: aiContext, mode: 'demo' });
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
