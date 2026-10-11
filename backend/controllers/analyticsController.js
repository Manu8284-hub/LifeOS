import { demoState } from '../utils/demoData.js';
import { getSummary } from '../services/scoringService.js';
import DailyLog from '../models/DailyLog.js';
import User from '../models/User.js';
import { isDatabaseConnected } from '../config/db.js';

export const getSummaryAnalytics = async (req, res) => {
  if (isDatabaseConnected()) {
    const [user, logs] = await Promise.all([User.findById(req.user.id).lean(), DailyLog.find({ userId: req.user.id }).sort({ date: -1 }).lean()]);
    return res.status(200).json({ success: true, summary: getSummary(logs, user || {}), logs });
  }
  const user = demoState.users.find((item) => item.id === req.user?.id) || demoState.users[0];
  const logs = demoState.logs.filter((log) => log.userId === user.id);

  return res.status(200).json({
    success: true,
    summary: getSummary(logs, user),
    logs,
  });
};

export const getTrends = async (req, res) => {
  if (isDatabaseConnected()) {
    const logs = await DailyLog.find({ userId: req.user.id }).sort({ date: 1 }).limit(30).lean();
    return res.status(200).json({ success: true, trends: logs.map(toTrend) });
  }
  const user = demoState.users.find((item) => item.id === req.user?.id) || demoState.users[0];
  const logs = demoState.logs.filter((log) => log.userId === user.id).slice(-30);

  const trends = logs.map((log) => ({
    date: log.date,
    lifeScore: log.lifeScore || 72,
    studyHours: log.studyHours,
    codingHours: log.codingHours,
    sleepHours: log.sleepHours,
    workoutMinutes: log.workoutMinutes,
    gamingMinutes: log.gamingMinutes,
    socialMediaMinutes: log.socialMediaMinutes,
    totalSpending: log.totalSpending,
    completionRate: Math.round((log.tasksCompleted / Math.max(log.tasksPlanned, 1)) * 100),
  }));

  return res.status(200).json({ success: true, trends });
};

export const getLifeScoreHistory = async (req, res) => {
  if (isDatabaseConnected()) {
    const logs = await DailyLog.find({ userId: req.user.id }).sort({ date: 1 }).limit(30).lean();
    return res.status(200).json({ success: true, history: logs.map((log) => ({ date: log.date, score: log.lifeScore || 72 })) });
  }
  const user = demoState.users.find((item) => item.id === req.user?.id) || demoState.users[0];
  const logs = demoState.logs.filter((log) => log.userId === user.id).slice(-30);
  const history = logs.map((log) => ({ date: log.date, score: log.lifeScore || 72 }));
  return res.status(200).json({ success: true, history });
};

const toTrend = (log) => ({
  date: log.date,
  lifeScore: log.lifeScore || 72,
  studyHours: log.studyHours,
  codingHours: log.codingHours,
  sleepHours: log.sleepHours,
  workoutMinutes: log.workoutMinutes,
  gamingMinutes: log.gamingMinutes,
  socialMediaMinutes: log.socialMediaMinutes,
  totalSpending: log.totalSpending,
  completionRate: Math.round((log.tasksCompleted / Math.max(log.tasksPlanned, 1)) * 100),
});
