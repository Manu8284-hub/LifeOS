import { demoState } from '../utils/demoData.js';
import { DEFAULT_WEIGHTS, getLifeScoreBreakdown, getSummary } from '../services/scoringService.js';
import { calculateStreaks } from '../services/streakService.js';
import { generateDailyInsight } from '../services/dailyInsightService.js';
import DailyLog from '../models/DailyLog.js';
import User from '../models/User.js';
import Activity from '../models/Activity.js';
import { isDatabaseConnected } from '../config/db.js';

export const getSummaryAnalytics = async (req, res) => {
  const userId = req.user?.id || 'user-demo-1';

  if (isDatabaseConnected()) {
    const [user, logs] = await Promise.all([
      User.findById(userId).lean(),
      DailyLog.find({ userId }).sort({ date: -1 }).lean(),
    ]);
    return res.status(200).json({
      success: true,
      summary: { ...getSummary(logs, user || {}), ...calculateStreaks(logs) },
      logs,
    });
  }

  const user = demoState.users.find((item) => item.id === userId) || (req.user ? null : demoState.users[0]);
  const logs = user ? demoState.logs.filter((log) => log.userId === user.id) : [];

  return res.status(200).json({
    success: true,
    summary: { ...getSummary(logs, user), ...calculateStreaks(logs) },
    logs,
  });
};

export const getTrends = async (req, res) => {
  const userId = req.user?.id || 'user-demo-1';

  if (isDatabaseConnected()) {
    const logs = await DailyLog.find({ userId }).sort({ date: 1 }).limit(30).lean();
    return res.status(200).json({ success: true, trends: logs.map(toTrend) });
  }

  const user = demoState.users.find((item) => item.id === userId) || (req.user ? null : demoState.users[0]);
  const logs = (user ? demoState.logs : [])
    .filter((log) => log.userId === user?.id)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-30);

  const trends = logs.map(toTrend);
  return res.status(200).json({ success: true, trends });
};

export const getLifeScoreHistory = async (req, res) => {
  const userId = req.user?.id || 'user-demo-1';

  if (isDatabaseConnected()) {
    const [user, logs] = await Promise.all([
      User.findById(userId).lean(),
      DailyLog.find({ userId }).sort({ date: -1 }).limit(7).lean(),
    ]);
    return res.status(200).json({
      success: true,
      history: logs.reverse().map((log) => toLifeScorePoint(log, user || {})),
    });
  }

  const user = demoState.users.find((item) => item.id === userId);
  const logs = user
    ? demoState.logs.filter((log) => log.userId === user.id).sort((a, b) => a.date.localeCompare(b.date)).slice(-7)
    : [];
  const history = logs.map((log) => toLifeScorePoint(log, user || {}));
  return res.status(200).json({ success: true, history });
};

export const getDailyInsight = async (req, res) => {
  const userId = req.user?.id || 'user-demo-1';

  if (isDatabaseConnected()) {
    const [user, latestLog] = await Promise.all([
      User.findById(userId).lean(),
      DailyLog.findOne({ userId }).sort({ date: -1 }).lean(),
    ]);
    return res.status(200).json({ success: true, insight: generateDailyInsight(latestLog, user || {}) });
  }

  const user = demoState.users.find((item) => item.id === userId);
  const latestLog = user
    ? demoState.logs
      .filter((log) => log.userId === user.id)
      .sort((a, b) => b.date.localeCompare(a.date))[0]
    : null;

  return res.status(200).json({ success: true, insight: generateDailyInsight(latestLog, user || {}) });
};

export const getRecentActivities = async (req, res) => {
  const userId = req.user?.id || 'user-demo-1';
  const limit = Number(req.query.limit) || 10;

  if (isDatabaseConnected()) {
    const activities = await Activity.find({ userId }).sort({ timestamp: -1 }).limit(limit).lean();
    return res.status(200).json({ success: true, activities });
  }

  const activities = (demoState.activities || [])
    .filter((a) => a.userId === userId || (!req.user?.id && a.userId === 'user-demo-1'))
    .slice(0, limit);

  return res.status(200).json({ success: true, activities });
};

export const getDashboardData = async (req, res) => {
  const userId = req.user?.id || 'user-demo-1';
  const todayStr = new Date().toISOString().split('T')[0];

  let user, logs, activities;

  if (isDatabaseConnected()) {
    [user, logs, activities] = await Promise.all([
      User.findById(userId).lean(),
      DailyLog.find({ userId }).sort({ date: -1 }).limit(30).lean(),
      Activity.find({ userId }).sort({ timestamp: -1 }).limit(8).lean(),
    ]);
  } else {
    user = demoState.users.find((item) => item.id === userId) || (req.user ? null : demoState.users[0]);
    logs = (demoState.logs || [])
      .filter((l) => l.userId === user?.id)
      .sort((a, b) => b.date.localeCompare(a.date));
    activities = (demoState.activities || []).filter((a) => a.userId === user?.id).slice(0, 8);
  }

  const latestLog = logs[0] || {};
  const todayLog = logs.find((l) => l.date === todayStr) || latestLog;
  const summary = { ...getSummary(logs, user || {}), ...calculateStreaks(logs) };
  const currentBreakdown = logs.length
    ? getLifeScoreBreakdown(todayLog, user || {})
    : { ...getSummary([], user || {}), weights: user?.weights || DEFAULT_WEIGHTS };
  const insight = generateDailyInsight(todayLog, user || {});

  // Weekly productivity chart points
  const weeklyProductivity = logs.slice(0, 7).reverse().map((l) => ({
    date: l.date,
    score: l.lifeScore ?? getLifeScoreBreakdown(l, user || {}).lifeScore,
    study: l.studyHours || 0,
    coding: l.codingHours || 0,
    sleep: l.sleepHours || 0,
  }));

  return res.status(200).json({
    success: true,
    dashboard: {
      user: {
        id: user?.id || user?._id || req.user?.id,
        name: user?.name || req.user?.name || '',
        email: user?.email || req.user?.email || '',
        xp: user?.xp ?? 0,
        level: user?.level ?? Math.floor((user?.xp ?? 0) / 500) + 1,
        streak: summary.currentStreak ?? user?.streak ?? 0,
        weights: user?.weights || DEFAULT_WEIGHTS,
      },
      lifeScore: {
        score: currentBreakdown.lifeScore,
        weeklyAverage: summary.weeklyAverage,
        monthlyAverage: summary.monthlyAverage,
        deltaVsYesterday: summary.deltaVsYesterday,
        categoryScores: {
          study: currentBreakdown.studyScore,
          coding: currentBreakdown.codingScore,
          sleep: currentBreakdown.sleepScore,
          fitness: currentBreakdown.healthScore,
          expenses: currentBreakdown.financialScore,
          screenTime: currentBreakdown.digitalScore,
          habits: currentBreakdown.productivityScore,
        },
        weights: currentBreakdown.weights,
      },
      todaySummary: {
        date: todayLog.date || todayStr,
        studyHours: todayLog.studyHours || 0,
        codingHours: todayLog.codingHours || 0,
        sleepHours: todayLog.sleepHours || 0,
        workoutMinutes: todayLog.workoutMinutes || 0,
        totalSpending: todayLog.totalSpending || 0,
        entertainmentMinutes: (todayLog.gamingMinutes || 0) + (todayLog.socialMediaMinutes || 0) + (todayLog.youtubeMinutes || 0),
        tasksCompleted: todayLog.tasksCompleted || 0,
        tasksPlanned: todayLog.tasksPlanned || 0,
      },
      weeklyProductivity,
      recentActivities: activities,
      insight,
      streaks: {
        currentStreak: summary.currentStreak,
        longestStreak: summary.longestStreak,
      },
    },
  });
};

const toTrend = (log) => ({
  date: log.date,
  lifeScore: log.lifeScore || 72,
  studyHours: log.studyHours || 0,
  codingHours: log.codingHours || 0,
  sleepHours: log.sleepHours || 0,
  workoutMinutes: log.workoutMinutes || 0,
  gamingMinutes: log.gamingMinutes || 0,
  socialMediaMinutes: log.socialMediaMinutes || 0,
  totalSpending: log.totalSpending || 0,
  completionRate: Math.round(((log.tasksCompleted || 0) / Math.max(log.tasksPlanned || 1, 1)) * 100),
});

const toLifeScorePoint = (log, user) => ({
  date: log.date,
  score: log.lifeScore ?? getLifeScoreBreakdown(log, user).lifeScore,
});
