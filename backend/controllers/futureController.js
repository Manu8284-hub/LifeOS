import { demoState } from '../utils/demoData.js';
import { simulateFuture } from '../services/futureService.js';
import DailyLog from '../models/DailyLog.js';
import User from '../models/User.js';
import { isDatabaseConnected } from '../config/db.js';

export const simulateFutureTrajectory = async (req, res) => {
  if (isDatabaseConnected()) {
    const [user, logs] = await Promise.all([
      User.findById(req.user.id).lean(),
      DailyLog.find({ userId: req.user.id }).sort({ date: -1 }).lean(),
    ]);
    return res.status(200).json({ success: true, simulation: simulateFuture(logs, user || {}) });
  }
  const user = demoState.users.find((item) => item.id === req.user?.id) || demoState.users[0];
  const logs = demoState.logs.filter((log) => log.userId === user.id);

  return res.status(200).json({
    success: true,
    simulation: simulateFuture(logs, user),
  });
};
