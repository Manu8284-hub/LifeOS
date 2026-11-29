import WorkoutRecord from '../models/WorkoutRecord.js';
import DailyLog from '../models/DailyLog.js';
import User from '../models/User.js';
import { isDatabaseConnected } from '../config/db.js';
import { demoState } from '../utils/demoData.js';
import { broadcastEvent } from '../services/sseService.js';
import { recordActivity } from '../services/activityService.js';

export const getWorkouts = async (req, res) => {
  const userId = req.user?.id || 'user-demo-1';
  const { startDate, endDate, type } = req.query;

  if (isDatabaseConnected()) {
    const query = { userId };
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = startDate;
      if (endDate) query.date.$lte = endDate;
    }
    if (type) query.type = type;
    const workouts = await WorkoutRecord.find(query).sort({ date: -1, createdAt: -1 });
    return res.status(200).json({ success: true, workouts });
  }

  let workouts = (demoState.workouts || []).filter((w) => w.userId === userId || (!req.user?.id && w.userId === 'user-demo-1'));
  if (startDate) workouts = workouts.filter((w) => w.date >= startDate);
  if (endDate) workouts = workouts.filter((w) => w.date <= endDate);
  if (type) workouts = workouts.filter((w) => w.type === type);
  workouts.sort((a, b) => b.date.localeCompare(a.date));

  return res.status(200).json({ success: true, workouts });
};

export const createWorkout = async (req, res) => {
  const userId = req.user?.id || 'user-demo-1';
  const {
    date,
    type,
    durationMinutes,
    intensity = 'moderate',
    waterLiters = 0,
    steps = 0,
    notes = '',
  } = req.body;

  let workout;
  if (isDatabaseConnected()) {
    workout = await WorkoutRecord.create({
      userId,
      date,
      type,
      durationMinutes,
      intensity,
      waterLiters,
      steps,
      notes,
    });
  } else {
    workout = {
      id: `wo-${Date.now()}`,
      userId,
      date,
      type,
      durationMinutes,
      intensity,
      waterLiters,
      steps,
      notes,
      createdAt: new Date().toISOString(),
    };
    if (!demoState.workouts) demoState.workouts = [];
    demoState.workouts.unshift(workout);
  }

  // Update DailyLog workout and hydration rollup
  if (isDatabaseConnected()) {
    await DailyLog.findOneAndUpdate(
      { userId, date },
      {
        $inc: { workoutMinutes: durationMinutes },
        $max: { waterIntake: waterLiters },
      },
      { upsert: true, setDefaultsOnInsert: true }
    );
  } else {
    const log = demoState.logs.find((l) => l.userId === userId && l.date === date);
    if (log) {
      log.workoutMinutes = (log.workoutMinutes || 0) + durationMinutes;
      log.waterIntake = Math.max(log.waterIntake || 0, waterLiters);
    }
  }

  // Award XP and log activity
  const xp = 30 + Math.round(durationMinutes * 0.4);
  await recordActivity(userId, {
    type: 'workout',
    title: `Completed ${type} Workout`,
    details: `${durationMinutes}m | ${intensity} intensity | ${steps} steps`,
    xpAwarded: xp,
    date,
  });

  broadcastEvent('fitness_updated', { workout, userId });
  return res.status(201).json({ success: true, workout });
};

export const deleteWorkout = async (req, res) => {
  const userId = req.user?.id || 'user-demo-1';
  const { id } = req.params;

  if (isDatabaseConnected()) {
    const workout = await WorkoutRecord.findOneAndDelete({ _id: id, userId });
    if (!workout) return res.status(404).json({ success: false, message: 'Workout record not found.' });
  } else {
    const idx = (demoState.workouts || []).findIndex((w) => (w.id === id || w._id === id) && w.userId === userId);
    if (idx === -1) return res.status(404).json({ success: false, message: 'Workout record not found.' });
    demoState.workouts.splice(idx, 1);
  }

  broadcastEvent('fitness_updated', { deletedId: id, userId });
  return res.status(200).json({ success: true, message: 'Workout record removed.' });
};

export const getFitnessStats = async (req, res) => {
  const userId = req.user?.id || 'user-demo-1';
  let workouts = [];

  if (isDatabaseConnected()) {
    workouts = await WorkoutRecord.find({ userId }).sort({ date: -1 });
  } else {
    workouts = (demoState.workouts || []).filter((s) => s.userId === userId);
  }

  const totalMinutes = workouts.reduce((acc, w) => acc + (w.durationMinutes || 0), 0);
  const totalWorkouts = workouts.length;
  const totalSteps = workouts.reduce((acc, w) => acc + (w.steps || 0), 0);
  const avgWater = workouts.length > 0
    ? Number((workouts.reduce((acc, w) => acc + (w.waterLiters || 0), 0) / workouts.length).toFixed(1))
    : 0;

  // Type breakdown
  const typeMap = {};
  workouts.forEach((w) => {
    typeMap[w.type] = (typeMap[w.type] || 0) + 1;
  });

  // Calculate workout streak
  const uniqueDates = [...new Set(workouts.map((w) => w.date))].sort().reverse();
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
  const workoutTarget = user?.workoutTarget || 45;

  return res.status(200).json({
    success: true,
    stats: {
      totalMinutes,
      totalWorkouts,
      totalSteps,
      avgWater,
      workoutTarget,
      currentStreak,
      typeBreakdown: Object.entries(typeMap).map(([type, count]) => ({ type, count })),
      recentWorkouts: workouts.slice(0, 5),
    },
  });
};

