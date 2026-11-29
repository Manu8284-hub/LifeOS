import SleepRecord from '../models/SleepRecord.js';
import DailyLog from '../models/DailyLog.js';
import User from '../models/User.js';
import { isDatabaseConnected } from '../config/db.js';
import { demoState } from '../utils/demoData.js';
import { broadcastEvent } from '../services/sseService.js';
import { recordActivity } from '../services/activityService.js';

export const getSleepRecords = async (req, res) => {
  const userId = req.user?.id || 'user-demo-1';
  const { startDate, endDate } = req.query;

  if (isDatabaseConnected()) {
    const query = { userId };
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = startDate;
      if (endDate) query.date.$lte = endDate;
    }
    const records = await SleepRecord.find(query).sort({ date: -1, createdAt: -1 });
    return res.status(200).json({ success: true, records });
  }

  let records = (demoState.sleepRecords || []).filter((s) => s.userId === userId || (!req.user?.id && s.userId === 'user-demo-1'));
  if (startDate) records = records.filter((s) => s.date >= startDate);
  if (endDate) records = records.filter((s) => s.date <= endDate);
  records.sort((a, b) => b.date.localeCompare(a.date));

  return res.status(200).json({ success: true, records });
};

export const createSleepRecord = async (req, res) => {
  const userId = req.user?.id || 'user-demo-1';
  const { date, bedTime, wakeTime, durationHours, quality = 7, factors = [], notes = '' } = req.body;

  let record;
  if (isDatabaseConnected()) {
    record = await SleepRecord.create({
      userId,
      date,
      bedTime,
      wakeTime,
      durationHours,
      quality,
      factors,
      notes,
    });
  } else {
    record = {
      id: `sleep-${Date.now()}`,
      userId,
      date,
      bedTime,
      wakeTime,
      durationHours,
      quality,
      factors,
      notes,
      createdAt: new Date().toISOString(),
    };
    if (!demoState.sleepRecords) demoState.sleepRecords = [];
    demoState.sleepRecords.unshift(record);
  }

  // Update DailyLog sleepHours rollup
  if (isDatabaseConnected()) {
    await DailyLog.findOneAndUpdate(
      { userId, date },
      { $set: { sleepHours: durationHours } },
      { upsert: true, setDefaultsOnInsert: true }
    );
  } else {
    const log = demoState.logs.find((l) => l.userId === userId && l.date === date);
    if (log) {
      log.sleepHours = durationHours;
    }
  }

  // Award XP and log activity
  await recordActivity(userId, {
    type: 'sleep',
    title: `Logged ${durationHours}h Sleep`,
    details: `Quality ${quality}/10 | Bed: ${bedTime} - Wake: ${wakeTime}`,
    xpAwarded: 20,
    date,
  });

  broadcastEvent('sleep_updated', { record, userId });
  return res.status(201).json({ success: true, record });
};

export const deleteSleepRecord = async (req, res) => {
  const userId = req.user?.id || 'user-demo-1';
  const { id } = req.params;

  if (isDatabaseConnected()) {
    const record = await SleepRecord.findOneAndDelete({ _id: id, userId });
    if (!record) return res.status(404).json({ success: false, message: 'Sleep record not found.' });
  } else {
    const idx = (demoState.sleepRecords || []).findIndex((s) => (s.id === id || s._id === id) && s.userId === userId);
    if (idx === -1) return res.status(404).json({ success: false, message: 'Sleep record not found.' });
    demoState.sleepRecords.splice(idx, 1);
  }

  broadcastEvent('sleep_updated', { deletedId: id, userId });
  return res.status(200).json({ success: true, message: 'Sleep record removed.' });
};

export const getSleepStats = async (req, res) => {
  const userId = req.user?.id || 'user-demo-1';
  let records = [];

  if (isDatabaseConnected()) {
    records = await SleepRecord.find({ userId }).sort({ date: -1 });
  } else {
    records = (demoState.sleepRecords || []).filter((s) => s.userId === userId);
  }

  const count = records.length;
  const avgDuration = count > 0 ? Number((records.reduce((acc, r) => acc + (r.durationHours || 0), 0) / count).toFixed(1)) : 0;
  const avgQuality = count > 0 ? Number((records.reduce((acc, r) => acc + (r.quality || 0), 0) / count).toFixed(1)) : 0;

  // Factor frequency
  const factorMap = {};
  records.forEach((r) => {
    (r.factors || []).forEach((f) => {
      factorMap[f] = (factorMap[f] || 0) + 1;
    });
  });

  // Target comparison & debt
  const user = isDatabaseConnected()
    ? await User.findById(userId)
    : demoState.users.find((u) => u.id === userId);
  const sleepTarget = user?.sleepTarget || 8;
  const sleepDebt = Number(Math.max(0, (sleepTarget * Math.min(count, 7)) - records.slice(0, 7).reduce((acc, r) => acc + (r.durationHours || 0), 0)).toFixed(1));

  // Consistency score: percentage of records within ±1 hour of target
  const consistentRecords = records.filter((r) => Math.abs(r.durationHours - sleepTarget) <= 1).length;
  const consistencyScore = count > 0 ? Math.round((consistentRecords / count) * 100) : 85;

  return res.status(200).json({
    success: true,
    stats: {
      avgDuration,
      avgQuality,
      consistencyScore,
      sleepTarget,
      sleepDebt,
      factorBreakdown: Object.entries(factorMap).map(([factor, occurrences]) => ({ factor, occurrences })),
      recentRecords: records.slice(0, 7),
    },
  });
};

