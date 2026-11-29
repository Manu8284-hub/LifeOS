import StudySession from '../models/StudySession.js';
import DailyLog from '../models/DailyLog.js';
import User from '../models/User.js';
import { isDatabaseConnected } from '../config/db.js';
import { demoState } from '../utils/demoData.js';
import { broadcastEvent } from '../services/sseService.js';
import { recordActivity } from '../services/activityService.js';

export const getStudySessions = async (req, res) => {
  const userId = req.user?.id || 'user-demo-1';
  const { startDate, endDate } = req.query;

  if (isDatabaseConnected()) {
    const query = { userId };
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = startDate;
      if (endDate) query.date.$lte = endDate;
    }
    const sessions = await StudySession.find(query).sort({ date: -1, createdAt: -1 });
    return res.status(200).json({ success: true, sessions });
  }

  let sessions = (demoState.studySessions || []).filter((s) => s.userId === userId || (!req.user?.id && s.userId === 'user-demo-1'));
  if (startDate) sessions = sessions.filter((s) => s.date >= startDate);
  if (endDate) sessions = sessions.filter((s) => s.date <= endDate);
  sessions.sort((a, b) => b.date.localeCompare(a.date));

  return res.status(200).json({ success: true, sessions });
};

export const createStudySession = async (req, res) => {
  const userId = req.user?.id || 'user-demo-1';
  const { date, subject, topic = '', durationMinutes, notes = '', completed = true } = req.body;

  let session;
  if (isDatabaseConnected()) {
    session = await StudySession.create({
      userId,
      date,
      subject,
      topic,
      durationMinutes,
      notes,
      completed,
    });
  } else {
    session = {
      id: `study-${Date.now()}`,
      userId,
      date,
      subject,
      topic,
      durationMinutes,
      notes,
      completed,
      createdAt: new Date().toISOString(),
    };
    if (!demoState.studySessions) demoState.studySessions = [];
    demoState.studySessions.unshift(session);
  }

  // Update DailyLog studyHours rollup
  const addedHours = Number((durationMinutes / 60).toFixed(2));
  if (isDatabaseConnected()) {
    await DailyLog.findOneAndUpdate(
      { userId, date },
      { $inc: { studyHours: addedHours } },
      { upsert: true, setDefaultsOnInsert: true }
    );
  } else {
    const log = demoState.logs.find((l) => l.userId === userId && l.date === date);
    if (log) {
      log.studyHours = Number(((log.studyHours || 0) + addedHours).toFixed(2));
    }
  }

  // Award XP and log activity
  const xp = Math.min(60, Math.max(10, Math.round(durationMinutes * 0.5)));
  await recordActivity(userId, {
    type: 'study',
    title: `Studied ${subject}`,
    details: `${durationMinutes}m focused on ${topic || 'key concepts'}`,
    xpAwarded: xp,
    date,
  });

  broadcastEvent('study_updated', { session, userId });
  return res.status(201).json({ success: true, session });
};

export const deleteStudySession = async (req, res) => {
  const userId = req.user?.id || 'user-demo-1';
  const { id } = req.params;

  if (isDatabaseConnected()) {
    const session = await StudySession.findOneAndDelete({ _id: id, userId });
    if (!session) return res.status(404).json({ success: false, message: 'Study session not found.' });
  } else {
    const idx = (demoState.studySessions || []).findIndex((s) => (s.id === id || s._id === id) && s.userId === userId);
    if (idx === -1) return res.status(404).json({ success: false, message: 'Study session not found.' });
    demoState.studySessions.splice(idx, 1);
  }

  broadcastEvent('study_updated', { deletedId: id, userId });
  return res.status(200).json({ success: true, message: 'Study session removed.' });
};

export const getStudyStats = async (req, res) => {
  const userId = req.user?.id || 'user-demo-1';
  let sessions = [];

  if (isDatabaseConnected()) {
    sessions = await StudySession.find({ userId }).sort({ date: -1 });
  } else {
    sessions = (demoState.studySessions || []).filter((s) => s.userId === userId);
  }

  const totalMinutes = sessions.reduce((acc, s) => acc + (s.durationMinutes || 0), 0);
  const totalHours = Number((totalMinutes / 60).toFixed(1));
  const totalSessions = sessions.length;

  // Group by subject
  const subjectMap = {};
  sessions.forEach((s) => {
    const sub = s.subject || 'Other';
    subjectMap[sub] = (subjectMap[sub] || 0) + s.durationMinutes;
  });
  const subjectBreakdown = Object.entries(subjectMap).map(([subject, minutes]) => ({
    subject,
    hours: Number((minutes / 60).toFixed(1)),
    minutes,
  })).sort((a, b) => b.minutes - a.minutes);

  // Group by date for streak
  const uniqueDates = [...new Set(sessions.map((s) => s.date))].sort().reverse();
  let currentStreak = 0;
  const today = new Date().toISOString().split('T')[0];
  let checkDate = new Date();

  for (let i = 0; i < 30; i++) {
    const dateStr = checkDate.toISOString().split('T')[0];
    if (uniqueDates.includes(dateStr)) {
      currentStreak++;
      checkDate.setDate(checkDate.getDate() - 1);
    } else if (i === 0) {
      // today might not be logged yet, check yesterday
      checkDate.setDate(checkDate.getDate() - 1);
    } else {
      break;
    }
  }

  // User target comparison
  const user = isDatabaseConnected()
    ? await User.findById(userId)
    : demoState.users.find((u) => u.id === userId);
  const dailyTarget = user?.dailyStudyTarget || 2;

  return res.status(200).json({
    success: true,
    stats: {
      totalHours,
      totalMinutes,
      totalSessions,
      currentStreak,
      dailyTarget,
      subjectBreakdown,
      recentSessions: sessions.slice(0, 5),
    },
  });
};

