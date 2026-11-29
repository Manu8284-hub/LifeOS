import ScreenTimeRecord from '../models/ScreenTimeRecord.js';
import DailyLog from '../models/DailyLog.js';
import User from '../models/User.js';
import { isDatabaseConnected } from '../config/db.js';
import { demoState } from '../utils/demoData.js';
import { broadcastEvent } from '../services/sseService.js';
import { recordActivity } from '../services/activityService.js';

export const getScreenTimeRecords = async (req, res) => {
  const userId = req.user?.id || 'user-demo-1';
  const { startDate, endDate } = req.query;

  if (isDatabaseConnected()) {
    const query = { userId };
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = startDate;
      if (endDate) query.date.$lte = endDate;
    }
    const records = await ScreenTimeRecord.find(query).sort({ date: -1, createdAt: -1 });
    return res.status(200).json({ success: true, records });
  }

  let records = (demoState.screenTimeRecords || []).filter((s) => s.userId === userId || (!req.user?.id && s.userId === 'user-demo-1'));
  if (startDate) records = records.filter((s) => s.date >= startDate);
  if (endDate) records = records.filter((s) => s.date <= endDate);
  records.sort((a, b) => b.date.localeCompare(a.date));

  return res.status(200).json({ success: true, records });
};

export const createScreenTimeRecord = async (req, res) => {
  const userId = req.user?.id || 'user-demo-1';
  const {
    date,
    totalMinutes = 0,
    productiveMinutes = 0,
    unproductiveMinutes = 0,
    socialMediaMinutes = 0,
    gamingMinutes = 0,
    youtubeMinutes = 0,
    topDistractions = [],
    limitMinutes = 180,
  } = req.body;

  let record;
  if (isDatabaseConnected()) {
    record = await ScreenTimeRecord.create({
      userId,
      date,
      totalMinutes,
      productiveMinutes,
      unproductiveMinutes,
      socialMediaMinutes,
      gamingMinutes,
      youtubeMinutes,
      topDistractions,
      limitMinutes,
    });
  } else {
    record = {
      id: `screen-${Date.now()}`,
      userId,
      date,
      totalMinutes,
      productiveMinutes,
      unproductiveMinutes,
      socialMediaMinutes,
      gamingMinutes,
      youtubeMinutes,
      topDistractions,
      limitMinutes,
      createdAt: new Date().toISOString(),
    };
    if (!demoState.screenTimeRecords) demoState.screenTimeRecords = [];
    demoState.screenTimeRecords.unshift(record);
  }

  // Update DailyLog entertainment & distraction rollups
  if (isDatabaseConnected()) {
    await DailyLog.findOneAndUpdate(
      { userId, date },
      {
        $set: {
          gamingMinutes,
          socialMediaMinutes,
          youtubeMinutes,
        },
      },
      { upsert: true, setDefaultsOnInsert: true }
    );
  } else {
    const log = demoState.logs.find((l) => l.userId === userId && l.date === date);
    if (log) {
      log.gamingMinutes = gamingMinutes;
      log.socialMediaMinutes = socialMediaMinutes;
      log.youtubeMinutes = youtubeMinutes;
    }
  }

  // Award activity log
  await recordActivity(userId, {
    type: 'screen_time',
    title: `Logged Screen Time: ${totalMinutes}m`,
    details: `${productiveMinutes}m productive, ${unproductiveMinutes}m entertainment`,
    xpAwarded: 15,
    date,
  });

  broadcastEvent('screentime_updated', { record, userId });
  return res.status(201).json({ success: true, record });
};

export const deleteScreenTimeRecord = async (req, res) => {
  const userId = req.user?.id || 'user-demo-1';
  const { id } = req.params;

  if (isDatabaseConnected()) {
    const record = await ScreenTimeRecord.findOneAndDelete({ _id: id, userId });
    if (!record) return res.status(404).json({ success: false, message: 'Screen time record not found.' });
  } else {
    const idx = (demoState.screenTimeRecords || []).findIndex((s) => (s.id === id || s._id === id) && s.userId === userId);
    if (idx === -1) return res.status(404).json({ success: false, message: 'Screen time record not found.' });
    demoState.screenTimeRecords.splice(idx, 1);
  }

  broadcastEvent('screentime_updated', { deletedId: id, userId });
  return res.status(200).json({ success: true, message: 'Screen time record removed.' });
};

export const getScreenTimeStats = async (req, res) => {
  const userId = req.user?.id || 'user-demo-1';
  let records = [];

  if (isDatabaseConnected()) {
    records = await ScreenTimeRecord.find({ userId }).sort({ date: -1 });
  } else {
    records = (demoState.screenTimeRecords || []).filter((s) => s.userId === userId);
  }

  const count = records.length;
  const totalMinutes = records.reduce((acc, r) => acc + (r.totalMinutes || 0), 0);
  const totalProductive = records.reduce((acc, r) => acc + (r.productiveMinutes || 0), 0);
  const totalUnproductive = records.reduce((acc, r) => acc + (r.unproductiveMinutes || 0), 0);
  const avgDaily = count > 0 ? Math.round(totalMinutes / count) : 0;
  const productiveRatio = totalMinutes > 0 ? Math.round((totalProductive / totalMinutes) * 100) : 50;

  const user = isDatabaseConnected()
    ? await User.findById(userId)
    : demoState.users.find((u) => u.id === userId);
  const screenTimeLimit = user?.screenTimeLimit || 180;

  const daysWithinLimit = records.filter((r) => (r.totalMinutes || 0) <= (r.limitMinutes || screenTimeLimit)).length;

  return res.status(200).json({
    success: true,
    stats: {
      avgDaily,
      totalMinutes,
      totalProductive,
      totalUnproductive,
      productiveRatio,
      screenTimeLimit,
      daysWithinLimit,
      totalDaysTracked: count,
      recentRecords: records.slice(0, 7),
    },
  });
};

