import { demoState } from '../utils/demoData.js';
import { getLifeScoreBreakdown } from '../services/scoringService.js';
import DailyLog from '../models/DailyLog.js';
import User from '../models/User.js';
import { isDatabaseConnected } from '../config/db.js';
import { broadcastEvent } from '../services/sseService.js';

export const createLog = async (req, res) => {
  const userId = req.user?.id || 'user-demo-1';
  const user = isDatabaseConnected()
    ? (await User.findById(userId).catch(() => null)) || demoState.users.find((item) => item.id === userId)
    : demoState.users.find((item) => item.id === userId) || demoState.users[0];
  const payload = { ...req.body, userId, lifeScore: undefined };

  const score = getLifeScoreBreakdown(payload, user || {});
  payload.lifeScore = score.lifeScore;

  if (isDatabaseConnected()) {
    const log = await DailyLog.findOneAndUpdate(
      { userId, date: payload.date },
      payload,
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );
    broadcastEvent('log_saved', { log, userId });
    return res.status(201).json({ success: true, log });
  }

  const existingIdx = demoState.logs.findIndex((item) => item.userId === userId && item.date === payload.date);
  if (existingIdx !== -1) {
    demoState.logs[existingIdx] = { ...demoState.logs[existingIdx], ...payload };
    broadcastEvent('log_saved', { log: demoState.logs[existingIdx], userId });
    return res.status(201).json({ success: true, log: demoState.logs[existingIdx] });
  }

  payload.id = `log-${Date.now()}`;
  demoState.logs.unshift(payload);
  demoState.logs.sort((a, b) => b.date.localeCompare(a.date));
  broadcastEvent('log_saved', { log: payload, userId });
  return res.status(201).json({ success: true, log: payload });
};

export const getLogs = async (req, res) => {
  const userId = req.user?.id || 'user-demo-1';
  if (isDatabaseConnected()) {
    const logs = await DailyLog.find({ userId }).sort({ date: -1 });
    return res.status(200).json({ success: true, logs });
  }
  const logs = demoState.logs
    .filter((log) => log.userId === userId || (!req.user?.id && log.userId === 'user-demo-1'))
    .sort((a, b) => b.date.localeCompare(a.date));
  return res.status(200).json({ success: true, logs });
};

export const getLogByDate = async (req, res) => {
  const userId = req.user?.id || 'user-demo-1';
  if (isDatabaseConnected()) {
    const log = await DailyLog.findOne({ userId, date: req.params.date });
    if (!log) return res.status(404).json({ success: false, message: 'Log not found for this date.' });
    return res.status(200).json({ success: true, log });
  }
  const log = demoState.logs.find((item) => item.userId === userId && item.date === req.params.date);
  if (!log) {
    return res.status(404).json({ success: false, message: 'Log not found for this date.' });
  }
  return res.status(200).json({ success: true, log });
};

export const updateLog = async (req, res) => {
  const userId = req.user?.id || 'user-demo-1';
  if (isDatabaseConnected()) {
    const existing = await DailyLog.findOne({ _id: req.params.id, userId }).catch(() => null);
    if (!existing) return res.status(404).json({ success: false, message: 'Daily log not found.' });
    Object.assign(existing, req.body);
    const user = await User.findById(userId).catch(() => null);
    existing.lifeScore = getLifeScoreBreakdown(existing.toObject(), user || {}).lifeScore;
    await existing.save();
    broadcastEvent('log_saved', { log: existing, userId });
    return res.status(200).json({ success: true, log: existing });
  }
  const index = demoState.logs.findIndex((log) => (log.id === req.params.id || log._id === req.params.id) && log.userId === userId);

  if (index === -1) {
    return res.status(404).json({ success: false, message: 'Daily log not found.' });
  }

  const updated = { ...demoState.logs[index], ...req.body };
  updated.lifeScore = getLifeScoreBreakdown(updated, demoState.users.find((user) => user.id === userId) || {}).lifeScore;
  demoState.logs[index] = updated;
  broadcastEvent('log_saved', { log: updated, userId });
  return res.status(200).json({ success: true, log: updated });
};

export const deleteLog = async (req, res) => {
  const userId = req.user?.id || 'user-demo-1';
  if (isDatabaseConnected()) {
    const deleted = await DailyLog.findOneAndDelete({ _id: req.params.id, userId }).catch(() => null);
    if (!deleted) return res.status(404).json({ success: false, message: 'Daily log not found.' });
    broadcastEvent('log_deleted', { id: req.params.id, userId });
    return res.status(200).json({ success: true, message: 'Daily log deleted.' });
  }
  const index = demoState.logs.findIndex((log) => (log.id === req.params.id || log._id === req.params.id) && log.userId === userId);

  if (index === -1) {
    return res.status(404).json({ success: false, message: 'Daily log not found.' });
  }

  demoState.logs.splice(index, 1);
  broadcastEvent('log_deleted', { id: req.params.id, userId });
  return res.status(200).json({ success: true, message: 'Daily log deleted.' });
};
