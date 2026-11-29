import { demoState } from '../utils/demoData.js';
import { generateRecommendations } from '../services/recommendationService.js';
import User from '../models/User.js';
import DailyLog from '../models/DailyLog.js';
import Goal from '../models/Goal.js';
import AIConversation from '../models/AIConversation.js';
import StudySession from '../models/StudySession.js';
import CodingSession from '../models/CodingSession.js';
import SleepRecord from '../models/SleepRecord.js';
import Expense from '../models/Expense.js';
import ScreenTimeRecord from '../models/ScreenTimeRecord.js';
import WorkoutRecord from '../models/WorkoutRecord.js';
import { isDatabaseConnected } from '../config/db.js';
import { answerCoachQuestion, buildCoachContext } from '../services/coachService.js';
import { retrieveUserMemories } from '../services/ragService.js';
import { predictLifeScore, predictProductivity, predictGoalSuccess } from '../services/mlService.js';

// ── 30-Day Domain Aggregation for AI Context ────────────────────────────────
const getDomainStats = async (userId) => {
  const since = new Date();
  since.setDate(since.getDate() - 30);
  const sinceStr = since.toISOString().slice(0, 10);

  if (!isDatabaseConnected()) {
    return {};
  }

  try {
    const [studySessions, codingSessions, sleepRecords, expenses, screenRecords, workoutRecords] =
      await Promise.all([
        StudySession.find({ userId, date: { $gte: sinceStr } }).lean(),
        CodingSession.find({ userId, date: { $gte: sinceStr } }).lean(),
        SleepRecord.find({ userId, date: { $gte: sinceStr } }).lean(),
        Expense.find({ userId, date: { $gte: sinceStr } }).lean(),
        ScreenTimeRecord.find({ userId, date: { $gte: sinceStr } }).lean(),
        WorkoutRecord.find({ userId, date: { $gte: sinceStr } }).lean(),
      ]);

    const totalStudyHours = studySessions.reduce((s, r) => s + (r.duration || 0), 0) / 60;
    const totalCodingHours = codingSessions.reduce((s, r) => s + (r.duration || 0), 0) / 60;
    const totalProblems = codingSessions.reduce((s, r) => s + (r.problemsSolved || 0), 0);

    const totalSleepHours = sleepRecords.reduce((s, r) => s + (r.duration || 0), 0);
    const sleepTarget = 8;
    const sleepDebt = Math.max(0, sleepRecords.length * sleepTarget - totalSleepHours);

    const totalAmount = expenses.reduce((s, r) => s + (r.amount || 0), 0);
    const avgDaily = expenses.length > 0 ? totalAmount / 30 : 0;
    const categoryMap = {};
    expenses.forEach((e) => {
      categoryMap[e.category] = (categoryMap[e.category] || 0) + e.amount;
    });
    const topCategory = Object.keys(categoryMap).sort((a, b) => categoryMap[b] - categoryMap[a])[0] || null;

    const totalScreen = screenRecords.reduce((s, r) => s + (r.totalTime || 0), 0);
    const productiveScreen = screenRecords.reduce((s, r) => s + (r.productiveTime || 0), 0);
    const avgDaily_screen = screenRecords.length ? totalScreen / screenRecords.length : 0;
    const productiveRatio = totalScreen > 0 ? (productiveScreen / totalScreen) * 100 : 50;

    const totalWorkouts = workoutRecords.length;
    const totalFitnessMinutes = workoutRecords.reduce((s, r) => s + (r.duration || 0), 0);

    return {
      study: { totalHours: totalStudyHours, sessionCount: studySessions.length },
      coding: { totalHours: totalCodingHours, sessionCount: codingSessions.length, totalProblems },
      sleep: { totalHours: totalSleepHours, recordCount: sleepRecords.length, sleepDebt },
      expenses: { totalAmount, avgDaily, topCategory, transactionCount: expenses.length },
      screenTime: { avgDaily: avgDaily_screen, productiveRatio },
      fitness: { totalWorkouts, totalMinutes: totalFitnessMinutes },
    };
  } catch (_) {
    return {};
  }
};

const getUserContext = async (userId, question = '') => {
  if (!isDatabaseConnected()) {
    const user = demoState.users.find((item) => item.id === userId) || demoState.users[0];
    const logs = user ? demoState.logs.filter((log) => log.userId === user.id) : [];
    const goals = demoState.goals.filter((goal) => goal.userId === userId);
    const ragMemories = await retrieveUserMemories(userId, question, 3);
    return {
      user,
      logs,
      goals,
      recommendations: generateRecommendations(logs, user || {}, goals),
      domainStats: {},
      ragMemories,
    };
  }

  const [user, logs, goals, domainStats, ragMemories] = await Promise.all([
    User.findById(userId).lean(),
    DailyLog.find({ userId }).sort({ date: -1 }).lean(),
    Goal.find({ userId }).sort({ createdAt: -1 }).lean(),
    getDomainStats(userId),
    retrieveUserMemories(userId, question, 3),
  ]);

  return {
    user,
    logs,
    goals,
    recommendations: generateRecommendations(logs, user || {}, goals),
    domainStats,
    ragMemories,
  };
};

// ── Interactive Chat with AI Life Coach ──────────────────────────────────────
export const chatWithAI = async (req, res) => {
  const { question, conversationId } = req.body;
  if (!question?.trim()) return res.status(400).json({ success: false, message: 'A question is required.' });

  const userId = req.user?.id;
  const { user, logs, goals, recommendations, domainStats, ragMemories } = await getUserContext(userId, question);
  const sortedLogs = [...logs].sort((a, b) => String(b.date).localeCompare(String(a.date)));

  const aiContext = buildCoachContext({
    user,
    logs: sortedLogs,
    goals,
    recommendations,
    domainStats,
    ragMemories,
  });

  const answer = answerCoachQuestion(question, aiContext);

  let activeConvoId = conversationId;

  // Persist conversation if database is connected
  if (isDatabaseConnected() && userId) {
    try {
      const userMessage = { role: 'user', content: question, timestamp: new Date() };
      const assistantMessage = { role: 'assistant', content: answer, timestamp: new Date() };

      if (conversationId) {
        const updated = await AIConversation.findOneAndUpdate(
          { _id: conversationId, userId },
          {
            $push: { messages: { $each: [userMessage, assistantMessage] } },
            $set: { updatedAt: new Date() },
          },
          { new: true }
        );
        if (updated) {
          activeConvoId = updated._id;
        }
      }

      if (!activeConvoId || !conversationId) {
        const created = await AIConversation.create({
          userId,
          title: question.slice(0, 50),
          messages: [userMessage, assistantMessage],
        });
        activeConvoId = created._id;
      }
    } catch (_) {
      // Fall through cleanly if conversation write fails
    }
  }

  return res.status(200).json({
    success: true,
    answer,
    conversationId: activeConvoId,
    mode: 'contextual-data',
    memoriesReferenced: ragMemories.length,
  });
};

// ── Conversation CRUD ────────────────────────────────────────────────────────
export const getConversations = async (req, res) => {
  const userId = req.user?.id;
  if (!isDatabaseConnected() || !userId) {
    return res.status(200).json({ success: true, conversations: [] });
  }

  try {
    const convos = await AIConversation.find({ userId })
      .sort({ updatedAt: -1 })
      .select('title messages createdAt updatedAt pinned')
      .lean();

    const formatted = convos.map((c) => ({
      _id: c._id,
      title: c.title,
      messageCount: c.messages?.length || 0,
      preview: c.messages?.[c.messages.length - 1]?.content?.slice(0, 80) || '',
      updatedAt: c.updatedAt,
      createdAt: c.createdAt,
    }));

    return res.status(200).json({ success: true, conversations: formatted });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const getConversationById = async (req, res) => {
  const userId = req.user?.id;
  if (!isDatabaseConnected() || !userId) {
    return res.status(200).json({ success: true, conversation: null });
  }

  try {
    const convo = await AIConversation.findOne({ _id: req.params.id, userId }).lean();
    if (!convo) return res.status(404).json({ success: false, message: 'Conversation not found.' });
    return res.status(200).json({ success: true, conversation: convo });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const deleteConversation = async (req, res) => {
  const userId = req.user?.id;
  if (!isDatabaseConnected() || !userId) {
    return res.status(200).json({ success: true, message: 'Deleted (demo).' });
  }

  try {
    const result = await AIConversation.findOneAndDelete({ _id: req.params.id, userId });
    if (!result) return res.status(404).json({ success: false, message: 'Conversation not found.' });
    return res.status(200).json({ success: true, message: 'Conversation deleted.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ── Recommendations ──────────────────────────────────────────────────────────
export const getRecommendations = async (req, res) => {
  const { user, logs, goals } = await getUserContext(req.user?.id);
  const recommendations = generateRecommendations(logs, user || {}, goals);

  return res.status(200).json({ success: true, recommendations });
};

// ── Context-Aware Daily Plan ─────────────────────────────────────────────────
export const generateDailyPlan = async (req, res) => {
  const { user, logs } = await getUserContext(req.user?.id);
  const sortedLogs = [...logs].sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const recentLog = sortedLogs[0] || {};

  const studyTarget = user?.dailyStudyTarget || 3;
  const codingTarget = user?.codingTarget || 2;
  const sleepTarget = user?.sleepTarget || 8;

  const defaultPlan = [
    '07:00 - Morning Hydration, Sunlight & Mobility',
    `08:30 - Deep Study Session (Target: ${studyTarget}h)`,
    '12:30 - Nutrition & Mental Reset',
    `14:00 - Dedicated Coding & DSA Block (Target: ${codingTarget}h)`,
    '17:00 - Physical Exercise & Outdoor Walk',
    '18:30 - Review, Notes & Knowledge Retention',
    recentLog.gamingMinutes > 60
      ? '20:30 - Screen Time Curfew (Restricted entertainment)'
      : '20:30 - Personal Creative Project or Reading',
    '22:00 - Screen-Off Digital Wind Down',
    `23:00 - Sleep (Target: ${sleepTarget}h rest)`,
  ];

  if (demoState?.dailyPlans) {
    demoState.dailyPlans.push({
      id: `plan-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      slots: defaultPlan,
    });
  }

  return res.status(200).json({
    success: true,
    plan: defaultPlan,
    user: { studyTarget, codingTarget, sleepTarget },
  });
};

// ── ML Prediction Endpoint (Phase 8) ─────────────────────────────────────────
export const getMLPredictions = async (req, res) => {
  const userId = req.user?.id;
  const { logs, goals } = await getUserContext(userId);

  const recent = logs.slice(0, 7);
  const avg = (k) =>
    recent.length ? recent.reduce((s, l) => s + (Number(l[k]) || 0), 0) / recent.length : 0;

  const latestLog = logs[0] || {};
  const activeGoal = goals.find((g) => g.status !== 'completed');

  const features = {
    study_hours: avg('studyHours') || 2.5,
    coding_hours: avg('codingHours') || 1.8,
    sleep_hours: avg('sleepHours') || 7.2,
    workout_minutes: avg('workoutMinutes') || 30,
    gaming_minutes: avg('gamingMinutes') || 60,
    social_media_minutes: 45,
    spending: 300,
    task_completion_rate: avg('tasksCompleted') > 0 ? 80 : 60,
    mood: latestLog.mood || 7,
    previous_life_score: latestLog.lifeScore || 70,
    goal_progress: activeGoal ? (activeGoal.currentProgress / (activeGoal.target || 1)) * 100 : 50,
  };

  const [lifeScorePred, productivityPred, goalSuccessPred] = await Promise.all([
    predictLifeScore(features, logs.length),
    predictProductivity(features, logs.length),
    predictGoalSuccess(features),
  ]);

  return res.status(200).json({
    success: true,
    predictions: {
      lifeScore: lifeScorePred,
      productivity: productivityPred,
      goalSuccess: goalSuccessPred,
    },
    features,
    historicalDays: logs.length,
  });
};
