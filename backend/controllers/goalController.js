import { demoState } from '../utils/demoData.js';
import Goal from '../models/Goal.js';
import { isDatabaseConnected } from '../config/db.js';

export const createGoal = async (req, res) => {
  if (isDatabaseConnected()) {
    const goal = await Goal.create({ ...req.body, userId: req.user.id });
    return res.status(201).json({ success: true, goal });
  }
  const goal = {
    id: `goal-${Date.now()}`,
    userId: req.user?.id,
    ...req.body,
  };

  demoState.goals.unshift(goal);
  return res.status(201).json({ success: true, goal });
};

export const getGoals = async (req, res) => {
  if (isDatabaseConnected()) {
    const goals = await Goal.find({ userId: req.user.id }).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, goals });
  }
  const goals = demoState.goals.filter((goal) => goal.userId === req.user?.id || !goal.userId);
  return res.status(200).json({ success: true, goals });
};

export const updateGoal = async (req, res) => {
  if (isDatabaseConnected()) {
    const goal = await Goal.findOneAndUpdate({ _id: req.params.id, userId: req.user.id }, { $set: req.body }, { new: true, runValidators: true });
    if (!goal) return res.status(404).json({ success: false, message: 'Goal not found.' });
    return res.status(200).json({ success: true, goal });
  }
  const index = demoState.goals.findIndex((goal) => goal.id === req.params.id && (goal.userId === req.user?.id || !goal.userId));

  if (index === -1) {
    return res.status(404).json({ success: false, message: 'Goal not found.' });
  }

  demoState.goals[index] = { ...demoState.goals[index], ...req.body };
  return res.status(200).json({ success: true, goal: demoState.goals[index] });
};

export const deleteGoal = async (req, res) => {
  if (isDatabaseConnected()) {
    const deleted = await Goal.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!deleted) return res.status(404).json({ success: false, message: 'Goal not found.' });
    return res.status(200).json({ success: true, message: 'Goal deleted.' });
  }
  const index = demoState.goals.findIndex((goal) => goal.id === req.params.id && (goal.userId === req.user?.id || !goal.userId));

  if (index === -1) {
    return res.status(404).json({ success: false, message: 'Goal not found.' });
  }

  demoState.goals.splice(index, 1);
  return res.status(200).json({ success: true, message: 'Goal deleted.' });
};
