import { demoState } from '../utils/demoData.js';
import { simulateFuture } from '../services/futureService.js';
import DailyLog from '../models/DailyLog.js';
import User from '../models/User.js';
import { isDatabaseConnected } from '../config/db.js';

export const simulateFutureTrajectory = async (req, res) => {
  const body = req.body || {};
  const query = req.query || {};

  const sliderOverrides = {
    sleepTarget: parseFloat(body.sleepTarget ?? query.sleepTarget) || undefined,
    studyTarget: parseFloat(body.studyTarget ?? query.studyTarget) || undefined,
    codingTarget: parseFloat(body.codingTarget ?? query.codingTarget) || undefined,
    gamingTarget: parseFloat(body.gamingTarget ?? query.gamingTarget) || undefined,
    exerciseTarget: parseFloat(body.exerciseTarget ?? query.exerciseTarget) || undefined,
  };

  Object.keys(sliderOverrides).forEach((k) => sliderOverrides[k] === undefined && delete sliderOverrides[k]);

  if (isDatabaseConnected()) {
    const [user, logs] = await Promise.all([
      User.findById(req.user.id).lean(),
      DailyLog.find({ userId: req.user.id }).sort({ date: -1 }).limit(60).lean(),
    ]);

    return res.status(200).json({
      success: true,
      simulation: simulateFuture(logs, user || {}, sliderOverrides),
    });
  }

  const user = demoState.users.find((item) => item.id === req.user?.id) || demoState.users[0];
  const logs = demoState.logs.filter((log) => log.userId === user.id);

  return res.status(200).json({
    success: true,
    simulation: simulateFuture(logs, user, sliderOverrides),
  });
};
