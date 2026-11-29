import Activity from '../models/Activity.js';
import User from '../models/User.js';
import { isDatabaseConnected } from '../config/db.js';
import { demoState } from '../utils/demoData.js';
import { broadcastEvent } from './sseService.js';

export const recordActivity = async (userId, { type, title, details = '', xpAwarded = 0, date = new Date().toISOString().split('T')[0] }) => {
  const timestamp = new Date();

  if (isDatabaseConnected()) {
    try {
      const activity = await Activity.create({
        userId,
        type,
        title,
        details,
        xpAwarded,
        date,
        timestamp,
      });

      if (xpAwarded > 0) {
        const user = await User.findById(userId);
        if (user) {
          user.xp = (user.xp || 0) + xpAwarded;
          user.level = Math.floor(user.xp / 500) + 1;
          await user.save();
        }
      }

      broadcastEvent('activity_logged', { activity, userId });
      return activity;
    } catch (err) {
      console.error('[ActivityService Error]', err);
    }
  }

  // Demo / offline fallback
  const demoActivity = {
    id: `act-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
    userId,
    type,
    title,
    details,
    xpAwarded,
    date,
    timestamp,
  };

  if (!demoState.activities) demoState.activities = [];
  demoState.activities.unshift(demoActivity);

  const demoUser = demoState.users.find((u) => u.id === userId) || demoState.users[0];
  if (demoUser && xpAwarded > 0) {
    demoUser.xp = (demoUser.xp || 0) + xpAwarded;
    demoUser.level = Math.floor(demoUser.xp / 500) + 1;
  }

  broadcastEvent('activity_logged', { activity: demoActivity, userId });
  return demoActivity;
};

