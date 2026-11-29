import CodingSession from '../models/CodingSession.js';
import DailyLog from '../models/DailyLog.js';
import User from '../models/User.js';
import { isDatabaseConnected } from '../config/db.js';
import { demoState } from '../utils/demoData.js';
import { broadcastEvent } from '../services/sseService.js';
import { recordActivity } from '../services/activityService.js';

export const getCodingSessions = async (req, res) => {
  const userId = req.user?.id || 'user-demo-1';
  const { startDate, endDate } = req.query;

  if (isDatabaseConnected()) {
    const query = { userId };
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = startDate;
      if (endDate) query.date.$lte = endDate;
    }
    const sessions = await CodingSession.find(query).sort({ date: -1, createdAt: -1 });
    return res.status(200).json({ success: true, sessions });
  }

  let sessions = (demoState.codingSessions || []).filter((s) => s.userId === userId || (!req.user?.id && s.userId === 'user-demo-1'));
  if (startDate) sessions = sessions.filter((s) => s.date >= startDate);
  if (endDate) sessions = sessions.filter((s) => s.date <= endDate);
  sessions.sort((a, b) => b.date.localeCompare(a.date));

  return res.status(200).json({ success: true, sessions });
};

export const createCodingSession = async (req, res) => {
  const userId = req.user?.id || 'user-demo-1';
  const {
    date,
    language,
    durationMinutes,
    dsaProblems = 0,
    difficulty = 'Medium',
    projectName = '',
    commitSummary = '',
    notes = '',
    completed = true,
  } = req.body;

  let session;
  if (isDatabaseConnected()) {
    session = await CodingSession.create({
      userId,
      date,
      language,
      durationMinutes,
      dsaProblems,
      difficulty,
      projectName,
      commitSummary,
      notes,
      completed,
    });
  } else {
    session = {
      id: `code-${Date.now()}`,
      userId,
      date,
      language,
      durationMinutes,
      dsaProblems,
      difficulty,
      projectName,
      commitSummary,
      notes,
      completed,
      createdAt: new Date().toISOString(),
    };
    if (!demoState.codingSessions) demoState.codingSessions = [];
    demoState.codingSessions.unshift(session);
  }

  // Update DailyLog codingHours rollup
  const addedHours = Number((durationMinutes / 60).toFixed(2));
  if (isDatabaseConnected()) {
    await DailyLog.findOneAndUpdate(
      { userId, date },
      { $inc: { codingHours: addedHours } },
      { upsert: true, setDefaultsOnInsert: true }
    );
  } else {
    const log = demoState.logs.find((l) => l.userId === userId && l.date === date);
    if (log) {
      log.codingHours = Number(((log.codingHours || 0) + addedHours).toFixed(2));
    }
  }

  // Award XP and log activity
  const xp = 30 + (dsaProblems * 15);
  await recordActivity(userId, {
    type: 'coding',
    title: `Coded in ${language}${dsaProblems > 0 ? ` (${dsaProblems} DSA solved)` : ''}`,
    details: `${durationMinutes}m | Project: ${projectName || 'Practice'}`,
    xpAwarded: xp,
    date,
  });

  broadcastEvent('coding_updated', { session, userId });
  return res.status(201).json({ success: true, session });
};

export const deleteCodingSession = async (req, res) => {
  const userId = req.user?.id || 'user-demo-1';
  const { id } = req.params;

  if (isDatabaseConnected()) {
    const session = await CodingSession.findOneAndDelete({ _id: id, userId });
    if (!session) return res.status(404).json({ success: false, message: 'Coding session not found.' });
  } else {
    const idx = (demoState.codingSessions || []).findIndex((s) => (s.id === id || s._id === id) && s.userId === userId);
    if (idx === -1) return res.status(404).json({ success: false, message: 'Coding session not found.' });
    demoState.codingSessions.splice(idx, 1);
  }

  broadcastEvent('coding_updated', { deletedId: id, userId });
  return res.status(200).json({ success: true, message: 'Coding session removed.' });
};

export const getCodingStats = async (req, res) => {
  const userId = req.user?.id || 'user-demo-1';
  let sessions = [];

  if (isDatabaseConnected()) {
    sessions = await CodingSession.find({ userId }).sort({ date: -1 });
  } else {
    sessions = (demoState.codingSessions || []).filter((s) => s.userId === userId);
  }

  const totalMinutes = sessions.reduce((acc, s) => acc + (s.durationMinutes || 0), 0);
  const totalHours = Number((totalMinutes / 60).toFixed(1));
  const totalDSAProblems = sessions.reduce((acc, s) => acc + (s.dsaProblems || 0), 0);

  // Group by language
  const langMap = {};
  sessions.forEach((s) => {
    const lang = s.language || 'Other';
    if (!langMap[lang]) langMap[lang] = { language: lang, minutes: 0, count: 0 };
    langMap[lang].minutes += s.durationMinutes || 0;
    langMap[lang].count++;
  });
  const languageBreakdown = Object.values(langMap).map((item) => ({
    ...item,
    hours: Number((item.minutes / 60).toFixed(1)),
  })).sort((a, b) => b.minutes - a.minutes);

  // Difficulty breakdown
  const difficultyMap = { Easy: 0, Medium: 0, Hard: 0, Mixed: 0 };
  sessions.forEach((s) => {
    if (s.difficulty && difficultyMap[s.difficulty] !== undefined) {
      difficultyMap[s.difficulty] += (s.dsaProblems || 0);
    }
  });

  // Calculate streak
  const uniqueDates = [...new Set(sessions.map((s) => s.date))].sort().reverse();
  let currentStreak = 0;
  let checkDate = new Date();
  for (let i = 0; i < 30; i++) {
    const dateStr = checkDate.toISOString().split('T')[0];
    if (uniqueDates.includes(dateStr)) {
      currentStreak++;
      checkDate.setDate(checkDate.getDate() - 1);
    } else if (i === 0) {
      checkDate.setDate(checkDate.getDate() - 1);
    } else {
      break;
    }
  }

  const user = isDatabaseConnected()
    ? await User.findById(userId)
    : demoState.users.find((u) => u.id === userId);
  const dailyTarget = user?.codingTarget || 2;

  return res.status(200).json({
    success: true,
    stats: {
      totalHours,
      totalMinutes,
      totalDSAProblems,
      currentStreak,
      dailyTarget,
      languageBreakdown,
      difficultyBreakdown: Object.entries(difficultyMap).map(([difficulty, count]) => ({ difficulty, count })),
      recentSessions: sessions.slice(0, 5),
    },
  });
};

