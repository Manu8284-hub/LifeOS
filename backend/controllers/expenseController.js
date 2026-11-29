import Expense from '../models/Expense.js';
import DailyLog from '../models/DailyLog.js';
import User from '../models/User.js';
import { isDatabaseConnected } from '../config/db.js';
import { demoState } from '../utils/demoData.js';
import { broadcastEvent } from '../services/sseService.js';
import { recordActivity } from '../services/activityService.js';

export const getExpenses = async (req, res) => {
  const userId = req.user?.id || 'user-demo-1';
  const { startDate, endDate, category } = req.query;

  if (isDatabaseConnected()) {
    const query = { userId };
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = startDate;
      if (endDate) query.date.$lte = endDate;
    }
    if (category) query.category = category;
    const expenses = await Expense.find(query).sort({ date: -1, createdAt: -1 });
    return res.status(200).json({ success: true, expenses });
  }

  let expenses = (demoState.expenses || []).filter((e) => e.userId === userId || (!req.user?.id && e.userId === 'user-demo-1'));
  if (startDate) expenses = expenses.filter((e) => e.date >= startDate);
  if (endDate) expenses = expenses.filter((e) => e.date <= endDate);
  if (category) expenses = expenses.filter((e) => e.category === category);
  expenses.sort((a, b) => b.date.localeCompare(a.date));

  return res.status(200).json({ success: true, expenses });
};

export const createExpense = async (req, res) => {
  const userId = req.user?.id || 'user-demo-1';
  const { date, amount, category, description, isEssential = true, paymentMethod = 'UPI' } = req.body;

  let expense;
  if (isDatabaseConnected()) {
    expense = await Expense.create({
      userId,
      date,
      amount,
      category,
      description,
      isEssential,
      paymentMethod,
    });
  } else {
    expense = {
      id: `exp-${Date.now()}`,
      userId,
      date,
      amount,
      category,
      description,
      isEssential,
      paymentMethod,
      createdAt: new Date().toISOString(),
    };
    if (!demoState.expenses) demoState.expenses = [];
    demoState.expenses.unshift(expense);
  }

  // Update DailyLog spending rollup
  const categoryField = category === 'Food' ? 'foodSpending' : category === 'Shopping' ? 'shoppingSpending' : 'otherSpending';
  if (isDatabaseConnected()) {
    await DailyLog.findOneAndUpdate(
      { userId, date },
      { $inc: { totalSpending: amount, [categoryField]: amount } },
      { upsert: true, setDefaultsOnInsert: true }
    );
  } else {
    const log = demoState.logs.find((l) => l.userId === userId && l.date === date);
    if (log) {
      log.totalSpending = (log.totalSpending || 0) + amount;
      log[categoryField] = (log[categoryField] || 0) + amount;
    }
  }

  // Award activity log
  await recordActivity(userId, {
    type: 'expense',
    title: `Logged Expense ₹${amount}`,
    details: `${description} (${category}) via ${paymentMethod}`,
    xpAwarded: 10,
    date,
  });

  broadcastEvent('expense_updated', { expense, userId });
  return res.status(201).json({ success: true, expense });
};

export const deleteExpense = async (req, res) => {
  const userId = req.user?.id || 'user-demo-1';
  const { id } = req.params;

  if (isDatabaseConnected()) {
    const expense = await Expense.findOneAndDelete({ _id: id, userId });
    if (!expense) return res.status(404).json({ success: false, message: 'Expense not found.' });
  } else {
    const idx = (demoState.expenses || []).findIndex((e) => (e.id === id || e._id === id) && e.userId === userId);
    if (idx === -1) return res.status(404).json({ success: false, message: 'Expense not found.' });
    demoState.expenses.splice(idx, 1);
  }

  broadcastEvent('expense_updated', { deletedId: id, userId });
  return res.status(200).json({ success: true, message: 'Expense removed.' });
};

export const getExpenseStats = async (req, res) => {
  const userId = req.user?.id || 'user-demo-1';
  let expenses = [];

  if (isDatabaseConnected()) {
    expenses = await Expense.find({ userId }).sort({ date: -1 });
  } else {
    expenses = (demoState.expenses || []).filter((s) => s.userId === userId);
  }

  const totalSpent = Number(expenses.reduce((acc, e) => acc + (e.amount || 0), 0).toFixed(2));

  // Category breakdown
  const catMap = {};
  let essentialTotal = 0;
  let nonEssentialTotal = 0;

  expenses.forEach((e) => {
    const cat = e.category || 'Other';
    catMap[cat] = (catMap[cat] || 0) + e.amount;
    if (e.isEssential) {
      essentialTotal += e.amount;
    } else {
      nonEssentialTotal += e.amount;
    }
  });

  const categoryBreakdown = Object.entries(catMap).map(([category, amount]) => ({
    category,
    amount: Number(amount.toFixed(2)),
  })).sort((a, b) => b.amount - a.amount);

  const user = isDatabaseConnected()
    ? await User.findById(userId)
    : demoState.users.find((u) => u.id === userId);
  const monthlySavingTarget = user?.financialSavingTarget || 2000;

  return res.status(200).json({
    success: true,
    stats: {
      totalSpent,
      essentialTotal: Number(essentialTotal.toFixed(2)),
      nonEssentialTotal: Number(nonEssentialTotal.toFixed(2)),
      essentialRatio: totalSpent > 0 ? Math.round((essentialTotal / totalSpent) * 100) : 100,
      monthlySavingTarget,
      categoryBreakdown,
      recentExpenses: expenses.slice(0, 8),
    },
  });
};

