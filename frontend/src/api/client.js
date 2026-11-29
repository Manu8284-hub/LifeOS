import axios from 'axios';
import * as mockData from '../data/mock';
import { calculateLifeScoreBreakdown } from '../utils/scoring';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 10000,
});

let isBackendDemoMode = false;
let isBackendUnreachable = false;
let sseConnection = null;

export const getAccountCacheKey = (key) => {
  let user = null;
  try {
    user = JSON.parse(localStorage.getItem('lifeos_user') || 'null');
  } catch (_) {
    user = null;
  }
  const accountId = user?.id || user?.email || 'guest';
  return `${key}:${encodeURIComponent(String(accountId).toLowerCase())}`;
};

const isDemoAccount = () => {
  try {
    const user = JSON.parse(localStorage.getItem('lifeos_user') || 'null');
    return user?.id === 'user-demo-1' || user?.email?.toLowerCase() === 'demo@lifeos.ai';
  } catch (_) {
    return false;
  }
};

// Attach JWT token from localStorage
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('lifeos_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Helper for relative date formatting (YYYY-MM-DD)
export const getPastDateStr = (daysAgo = 0) => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// ─── Real-Time Broadcast & Event Sync ───────────────────────────────────────

export const broadcastTelemetryUpdate = (type = 'log_saved', data = {}) => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('lifeos:telemetry_updated', { detail: { type, data } }));
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        const bc = new BroadcastChannel('lifeos_telemetry_channel');
        bc.postMessage({ type, data, timestamp: Date.now() });
        bc.close();
      }
    } catch (_) {}
  }
};

// Initialize multi-tab BroadcastChannel listener
if (typeof window !== 'undefined' && typeof BroadcastChannel !== 'undefined') {
  try {
    const tabChannel = new BroadcastChannel('lifeos_telemetry_channel');
    tabChannel.onmessage = (event) => {
      if (event.data?.type) {
        window.dispatchEvent(new CustomEvent('lifeos:telemetry_updated', { detail: event.data }));
      }
    };
  } catch (_) {}
}

const handleRealtimeMessage = (data) => {
  try {
    const payload = JSON.parse(data);
    const eventUserId = payload.payload?.userId;
    const activeUser = JSON.parse(localStorage.getItem('lifeos_user') || 'null');
    if (!eventUserId || String(eventUserId) !== String(activeUser?.id)) return;

    if (payload.type === 'log_saved' && payload.payload?.log) {
      upsertLocalLog(payload.payload.log, false);
      broadcastTelemetryUpdate('log_saved', payload.payload.log);
    } else if (payload.type === 'log_deleted' && payload.payload?.id) {
      removeLocalLog(payload.payload.id);
      broadcastTelemetryUpdate('log_deleted', { id: payload.payload.id });
    }
  } catch (_) {}
};

// Fetch is used instead of EventSource so the stream can carry the JWT header.
export const initRealtimeSync = () => {
  if (typeof window === 'undefined' || typeof fetch === 'undefined' || sseConnection) return;
  const token = localStorage.getItem('lifeos_token');
  if (!token) return;

  const controller = new AbortController();
  sseConnection = controller;
  const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
  const eventsUrl = baseURL.endsWith('/api') ? `${baseURL}/events` : `${baseURL}/api/events`;

  const connect = async () => {
    let retryDelay = 1000;
    while (!controller.signal.aborted) {
      try {
        const response = await fetch(eventsUrl, {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        });
        if (!response.ok || !response.body) {
          throw new Error(`Realtime stream returned HTTP ${response.status}`);
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        while (!controller.signal.aborted) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          let boundary = buffer.indexOf('\n\n');
          while (boundary !== -1) {
            const message = buffer.slice(0, boundary);
            buffer = buffer.slice(boundary + 2);
            message.split(/\r?\n/).forEach((line) => {
              if (line.startsWith('data:')) handleRealtimeMessage(line.slice(5).trimStart());
            });
            boundary = buffer.indexOf('\n\n');
          }
        }

        retryDelay = 1000;
      } catch (error) {
        if (controller.signal.aborted) return;
        console.warn('Realtime stream disconnected; retrying.', error.message);
      }

      if (!controller.signal.aborted) {
        await new Promise((resolve) => setTimeout(resolve, retryDelay));
        retryDelay = Math.min(retryDelay * 2, 30000);
      }
    }
  };

  connect();
};

export const closeRealtimeSync = () => {
  sseConnection?.abort();
  sseConnection = null;
};

// ─── Persistent Local Storage Telemetry Cache ────────────────────────────────

export const getLocalLogs = () => {
  try {
    const raw = localStorage.getItem(getAccountCacheKey('lifeos_daily_logs'));
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (_) {}

  if (!isDemoAccount()) return [];

  // Seed default recent logs in standard YYYY-MM-DD format
  const initial = [
    { id: 'log-seed-5', date: getPastDateStr(1), studyHours: 2.8, codingHours: 2.5, tasksPlanned: 8, tasksCompleted: 7, sleepHours: 7.5, workoutMinutes: 45, waterIntake: 2.5, gamingMinutes: 60, socialMediaMinutes: 40, youtubeMinutes: 30, totalSpending: 320, mood: 8, notes: 'Solid deep work focus.', lifeScore: 82 },
    { id: 'log-seed-4', date: getPastDateStr(2), studyHours: 3.0, codingHours: 2.2, tasksPlanned: 7, tasksCompleted: 6, sleepHours: 7.2, workoutMinutes: 40, waterIntake: 2.4, gamingMinutes: 75, socialMediaMinutes: 50, youtubeMinutes: 40, totalSpending: 280, mood: 8, notes: 'Good flow state.', lifeScore: 80 },
    { id: 'log-seed-3', date: getPastDateStr(3), studyHours: 2.2, codingHours: 1.8, tasksPlanned: 6, tasksCompleted: 4, sleepHours: 6.8, workoutMinutes: 30, waterIntake: 2.0, gamingMinutes: 110, socialMediaMinutes: 80, youtubeMinutes: 50, totalSpending: 450, mood: 6, notes: 'Slight fatigue after gaming.', lifeScore: 71 },
    { id: 'log-seed-2', date: getPastDateStr(4), studyHours: 2.5, codingHours: 2.0, tasksPlanned: 7, tasksCompleted: 6, sleepHours: 7.5, workoutMinutes: 45, waterIntake: 2.6, gamingMinutes: 90, socialMediaMinutes: 60, youtubeMinutes: 45, totalSpending: 360, mood: 8, notes: 'Consistent output.', lifeScore: 78 },
    { id: 'log-seed-1', date: getPastDateStr(5), studyHours: 2.0, codingHours: 1.5, tasksPlanned: 6, tasksCompleted: 5, sleepHours: 7.0, workoutMinutes: 35, waterIntake: 2.2, gamingMinutes: 120, socialMediaMinutes: 70, youtubeMinutes: 60, totalSpending: 400, mood: 7, notes: 'Base training week.', lifeScore: 74 },
  ];
  saveLocalLogs(initial);
  return initial;
};

export const saveLocalLogs = (logs) => {
  try {
    localStorage.setItem(getAccountCacheKey('lifeos_daily_logs'), JSON.stringify(logs));
  } catch (_) {}
};

export const upsertLocalLog = (log, shouldBroadcast = true) => {
  const current = getLocalLogs();
  const idx = current.findIndex((l) => l.date === log.date || (log.id && (l.id === log.id || l._id === log.id)));
  let updated;
  if (idx !== -1) {
    updated = [...current];
    updated[idx] = { ...updated[idx], ...log };
  } else {
    updated = [log, ...current];
  }
  updated.sort((a, b) => b.date.localeCompare(a.date));
  saveLocalLogs(updated);
  if (shouldBroadcast) {
    broadcastTelemetryUpdate('log_saved', log);
  }
  return updated;
};

export const removeLocalLog = (id) => {
  const current = getLocalLogs();
  const updated = current.filter((l) => l.id !== id && l._id !== id);
  saveLocalLogs(updated);
  return updated;
};

export const calculateLocalStreak = (logs) => {
  const dates = [...new Set(logs.map((l) => l.date).filter(Boolean))].sort();
  if (dates.length === 0) return 0;

  const today = getPastDateStr(0);
  const yesterday = getPastDateStr(1);
  const anchor = dates.includes(today) ? today : (dates.includes(yesterday) ? yesterday : null);
  if (!anchor) return 0;

  let count = 0;
  let check = anchor;
  while (dates.includes(check)) {
    count++;
    const [y, m, d] = check.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    dt.setUTCDate(dt.getUTCDate() - 1);
    check = dt.toISOString().slice(0, 10);
  }
  return count;
};

export const computeSummaryFromLogs = (logs = getLocalLogs(), user = {}) => {
  if (!logs || logs.length === 0) {
    return {
      lifeScore: 0,
      studyScore: 0,
      codingScore: 0,
      healthScore: 0,
      productivityScore: 0,
      digitalScore: 0,
      financeScore: 0,
      weeklyAverage: 0,
      monthlyAverage: 0,
      currentStreak: 0,
      longestStreak: 0,
      deltaVsYesterday: 0,
    };
  }

  const scoredLogs = logs.map((log) => ({
    log,
    scores: calculateLifeScoreBreakdown(log, user),
  }));
  const scoreOf = (entry) => entry.log.lifeScore ?? entry.scores.lifeScore;
  const average = (entries, pick) => entries.length
    ? Math.round(entries.reduce((total, entry) => total + pick(entry), 0) / entries.length)
    : 0;
  const orderedLogs = [...scoredLogs].sort((a, b) => b.log.date.localeCompare(a.log.date));
  const currentStreak = calculateLocalStreak(logs);

  return {
    lifeScore: average(scoredLogs, scoreOf),
    studyScore: average(scoredLogs, ({ scores }) => scores.studyScore),
    codingScore: average(scoredLogs, ({ scores }) => scores.codingScore),
    healthScore: average(scoredLogs, ({ scores }) => scores.healthScore),
    productivityScore: average(scoredLogs, ({ scores }) => scores.productivityScore),
    digitalScore: average(scoredLogs, ({ scores }) => scores.digitalScore),
    financeScore: average(scoredLogs, ({ scores }) => scores.financialScore),
    weeklyAverage: average(orderedLogs.slice(0, 7), scoreOf),
    monthlyAverage: average(orderedLogs.slice(0, 30), scoreOf),
    currentStreak,
    longestStreak: currentStreak,
    deltaVsYesterday: orderedLogs.length > 1 ? scoreOf(orderedLogs[0]) - scoreOf(orderedLogs[1]) : 0,
  };
};

// ─── Health Check & API Helpers ──────────────────────────────────────────────

export const checkBackendHealth = async () => {
  try {
    const { data } = await api.get('/health');
    isBackendDemoMode = Boolean(data.demoMode || data.database === 'demo');
    isBackendUnreachable = false;
    return { online: true, demoMode: isBackendDemoMode };
  } catch (error) {
    console.warn('Backend server unreachable, operating in local demo mock mode.', error.message);
    isBackendUnreachable = true;
    isBackendDemoMode = true;
    return { online: false, demoMode: true };
  }
};

export const getDemoStatus = () => ({
  demoMode: isBackendDemoMode || isBackendUnreachable,
  offline: isBackendUnreachable,
});

export const fetchSummary = async () => {
  try {
    const res = await api.get('/analytics/summary');
    if (res.data?.summary) return res.data;
  } catch (err) {
    // Fallback to locally computed summary
  }
  return { success: true, summary: computeSummaryFromLogs(), logs: getLocalLogs() };
};

export const fetchTrends = async () => {
  try {
    const res = await api.get('/analytics/trends');
    if (res.data?.trends) return res.data;
  } catch (err) {
    // Fallback
  }
  const logs = getLocalLogs().slice().reverse();
  const trends = logs.map((log) => ({
    date: log.date,
    lifeScore: log.lifeScore || 75,
    studyHours: log.studyHours || 0,
    codingHours: log.codingHours || 0,
    sleepHours: log.sleepHours || 0,
    workoutMinutes: log.workoutMinutes || 0,
    gamingMinutes: log.gamingMinutes || 0,
    socialMediaMinutes: log.socialMediaMinutes || 0,
    totalSpending: log.totalSpending || 0,
    completionRate: Math.round(((log.tasksCompleted || 0) / Math.max(log.tasksPlanned || 1, 1)) * 100),
  }));
  return { success: true, trends };
};

export const fetchDashboardData = async () => {
  try {
    const res = await api.get('/analytics/dashboard');
    if (res.data?.dashboard) return res.data;
  } catch (_) {}
  const logs = getLocalLogs();
  const user = (() => {
    try {
      return JSON.parse(localStorage.getItem('lifeos_user') || 'null') || {};
    } catch (_) {
      return {};
    }
  })();
  const summary = computeSummaryFromLogs(logs, user);
  const latestLog = logs[0] || {};
  return {
    success: true,
    dashboard: {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        xp: user.xp ?? 0,
        level: user.level ?? Math.floor((user.xp ?? 0) / 500) + 1,
        streak: summary.currentStreak,
      },
      lifeScore: {
        score: summary.lifeScore,
        weeklyAverage: summary.weeklyAverage,
        monthlyAverage: summary.monthlyAverage,
        deltaVsYesterday: summary.deltaVsYesterday,
        categoryScores: {
          study: summary.studyScore,
          coding: summary.codingScore,
          sleep: summary.sleepScore,
          fitness: summary.healthScore,
          expenses: summary.financeScore,
          screenTime: summary.digitalScore,
          habits: summary.productivityScore,
        },
        weights: { study: 0.2, coding: 0.2, sleep: 0.15, fitness: 0.15, expenses: 0.1, screenTime: 0.1, habits: 0.1 },
      },
      todaySummary: {
        date: latestLog.date || getPastDateStr(0),
        studyHours: latestLog.studyHours || 0,
        codingHours: latestLog.codingHours || 0,
        sleepHours: latestLog.sleepHours || 0,
        workoutMinutes: latestLog.workoutMinutes || 0,
        totalSpending: latestLog.totalSpending || 0,
        entertainmentMinutes: (latestLog.gamingMinutes || 0) + (latestLog.socialMediaMinutes || 0) + (latestLog.youtubeMinutes || 0),
        tasksCompleted: latestLog.tasksCompleted || 0,
        tasksPlanned: latestLog.tasksPlanned || 0,
      },
      weeklyProductivity: logs.slice(0, 7).reverse().map((l) => ({
        date: l.date,
        score: l.lifeScore ?? calculateLifeScoreBreakdown(l, user).lifeScore,
        study: l.studyHours || 0,
        coding: l.codingHours || 0,
        sleep: l.sleepHours || 0,
      })),
      recentActivities: [],
      insight: logs.length ? 'Keep logging your daily activity to track your progress.' : 'Log your first activity to see your progress here.',
      streaks: { currentStreak: summary.currentStreak, longestStreak: summary.longestStreak },
    },
  };
};

export const fetchRecentActivities = async (limit = 10) => {
  try {
    const res = await api.get('/analytics/activities', { params: { limit } });
    if (res.data?.activities) return res.data;
  } catch (_) {}
  return { success: true, activities: [] };
};

export const fetchLifeScoreHistory = async () => {
  try {
    const res = await api.get('/analytics/life-score');
    if (res.data?.history) return res.data;
  } catch (err) {
    // Fallback
  }
  const logs = getLocalLogs().slice(0, 7).reverse();
  const history = logs.map((log) => ({
    date: log.date.slice(5),
    score: log.lifeScore || 75,
  }));
  return { success: true, history };
};

export const fetchDailyInsight = async () => {
  try {
    const res = await api.get('/analytics/daily-insight');
    return res.data;
  } catch (err) {
    return {
      success: true,
      insight: 'Your focus and sleep habits this week are positioning you well above average baseline efficiency. Keep consistency through tomorrow.',
    };
  }
};

export const fetchLogs = async () => {
  try {
    const res = await api.get('/logs');
    if (res.data?.logs && Array.isArray(res.data.logs)) {
      res.data.logs.forEach((log) => upsertLocalLog(log, false));
      return res.data;
    }
  } catch (err) {
    // Fallback
  }
  return { success: true, logs: getLocalLogs() };
};

export const createLog = async (payload) => {
  const calculated = calculateLifeScoreBreakdown(payload);
  const logCandidate = {
    id: payload.id || `log-${Date.now()}`,
    ...payload,
    lifeScore: calculated.lifeScore,
  };

  // Immediate optimistic local update + real-time broadcast
  upsertLocalLog(logCandidate, true);

  try {
    const res = await api.post('/logs', payload);
    if (res.data?.log) {
      upsertLocalLog(res.data.log, false);
      return res.data;
    }
    return { success: true, log: logCandidate };
  } catch (err) {
    console.warn('Backend log sync failed, stored in real-time local telemetry cache:', err.message);
    return { success: true, log: logCandidate };
  }
};

export const fetchGoals = async () => {
  try {
    const res = await api.get('/goals');
    return res.data;
  } catch (err) {
    return { success: true, goals: mockData.mockGoals };
  }
};

export const createGoal = async (payload) => {
  try {
    const res = await api.post('/goals', payload);
    return res.data;
  } catch (err) {
    const newGoal = { id: `goal-${Date.now()}`, ...payload, currentProgress: payload.currentProgress || 0 };
    return { success: true, goal: newGoal };
  }
};

export const updateGoal = async (id, payload) => {
  try {
    const res = await api.put(`/goals/${id}`, payload);
    return res.data;
  } catch (err) {
    return { success: true, goal: { id, ...payload } };
  }
};

export const deleteGoal = async (id) => {
  try {
    const res = await api.delete(`/goals/${id}`);
    return res.data;
  } catch (err) {
    return { success: true, message: 'Goal deleted.' };
  }
};

export const fetchAchievements = async () => {
  try {
    const res = await api.get('/achievements');
    return res.data;
  } catch (err) {
    return { success: true, achievements: mockData.mockAchievements };
  }
};

export const fetchFutureSimulation = async (sliderValues = {}) => {
  try {
    const res = await api.post('/future/simulate', sliderValues);
    return res.data;
  } catch (err) {
    return {
      success: true,
      simulation: {
        isSimulation: true,
        disclaimer: 'SIMULATION — NOT A GUARANTEED PREDICTION. These projections are behavioral estimates calculated from heuristic lifestyle models.',
        currentBehavior: { studyHours: 2.5, codingHours: 1.5, gamingMinutes: 90, sleepHours: 7, exerciseMinutes: 30, lifeScore: 68, dataPoints: 0 },
        targetBehavior: {
          studyHours: sliderValues.studyTarget || 3.5,
          codingHours: sliderValues.codingTarget || 2.0,
          sleepHours: sliderValues.sleepTarget || 8.0,
          gamingMinutes: sliderValues.gamingTarget || 45,
          exerciseMinutes: sliderValues.exerciseTarget || 50,
          projectedLifeScore: 78,
        },
        changes: { studyChange: 40, codingChange: 33, sleepChange: 14, gamingChange: -50, exerciseChange: 66 },
        projections: {
          in30Days: { lifeScore: 72, note: '30-day projection assumes early habit formation and cognitive adaptation.' },
          in90Days: { lifeScore: 76, note: '90-day projection assumes habit consolidation and compound routine reinforcement.' },
          in365Days: { lifeScore: 82, note: '365-day trajectory assumes complete lifestyle transformation across all domains.' },
        },
      },
    };
  }
};

export const fetchRecommendations = async () => {
  try {
    const res = await api.post('/ai/recommendations');
    return res.data;
  } catch (err) {
    return { success: true, recommendations: mockData.mockRecommendations };
  }
};

export const askCoach = async (question, conversationId = null) => {
  try {
    const res = await api.post('/ai/chat', { question, conversationId });
    return res.data;
  } catch (err) {
    return {
      success: true,
      answer: `Coach Analysis: Based on your current 7-day pattern, you are logging an average of 2.5 hours of study and 2.2 hours of coding daily. Your highest productivity correlates with sleeping at least 7.5 hours. To advance your goal regarding "${question.slice(0, 30)}...", protect a 60-minute deep work block tomorrow morning before digital entertainment.`,
      conversationId: null,
      mode: 'demo-fallback',
    };
  }
};

export const fetchConversations = async () => {
  try {
    const res = await api.get('/ai/conversations');
    return res.data;
  } catch (err) {
    return { success: true, conversations: [] };
  }
};

export const fetchConversationById = async (id) => {
  try {
    const res = await api.get(`/ai/conversations/${id}`);
    return res.data;
  } catch (err) {
    return { success: false, message: 'Could not load conversation' };
  }
};

export const deleteConversation = async (id) => {
  try {
    const res = await api.delete(`/ai/conversations/${id}`);
    return res.data;
  } catch (err) {
    return { success: true };
  }
};

export const fetchMLPredictions = async () => {
  try {
    const res = await api.get('/ai/predictions');
    return res.data;
  } catch (err) {
    return {
      success: true,
      predictions: {
        lifeScore: { prediction: 76, confidence: 0.72, source: 'heuristic-baseline', message: 'Estimated trajectory based on recent logs.' },
        productivity: { prediction: 74, confidence: 0.7, source: 'heuristic-baseline', message: 'Calculated from task execution velocity.' },
        goalSuccess: { prediction: 68, confidence: 0.65, source: 'heuristic-baseline', message: 'Probability estimation based on active goal trajectory.' },
      },
      historicalDays: 5,
    };
  }
};

export const generateDailyPlan = async () => {
  try {
    const res = await api.post('/ai/daily-plan');
    return res.data;
  } catch (err) {
    return {
      success: true,
      plan: [
        '07:30 - Morning Hydration & Mobility',
        '09:00 - Deep Work: Architecture & Code',
        '12:30 - Nutrition & Sun Walk',
        '14:30 - DSA Algorithms & Practice',
        '17:30 - Project Review & Sync',
        '20:00 - Leisure Buffer',
        '21:30 - Daily Log & Wind Down',
      ],
    };
  }
};

export const updateProfile = async (profile) => {
  const res = await api.put('/auth/profile', profile);
  return res.data;
};

// ─── Domain Module APIs (Phase 4) ──────────────────────────────────────────

export const studyApi = {
  getSessions: async (params = {}) => {
    try {
      const res = await api.get('/study', { params });
      return res.data;
    } catch (_) {
      const stored = JSON.parse(localStorage.getItem(getAccountCacheKey('lifeos_study_sessions')) || '[]');
      return { success: true, sessions: stored };
    }
  },
  createSession: async (payload) => {
    try {
      const res = await api.post('/study', payload);
      broadcastTelemetryUpdate('study_updated', res.data.session);
      return res.data;
    } catch (_) {
      const session = { id: `study-${Date.now()}`, ...payload, createdAt: new Date().toISOString() };
      const stored = JSON.parse(localStorage.getItem(getAccountCacheKey('lifeos_study_sessions')) || '[]');
      stored.unshift(session);
      localStorage.setItem(getAccountCacheKey('lifeos_study_sessions'), JSON.stringify(stored));
      broadcastTelemetryUpdate('study_updated', session);
      return { success: true, session };
    }
  },
  deleteSession: async (id) => {
    try {
      const res = await api.delete(`/study/${id}`);
      broadcastTelemetryUpdate('study_updated', { deletedId: id });
      return res.data;
    } catch (_) {
      let stored = JSON.parse(localStorage.getItem(getAccountCacheKey('lifeos_study_sessions')) || '[]');
      stored = stored.filter((s) => s.id !== id && s._id !== id);
      localStorage.setItem(getAccountCacheKey('lifeos_study_sessions'), JSON.stringify(stored));
      broadcastTelemetryUpdate('study_updated', { deletedId: id });
      return { success: true, message: 'Study session removed.' };
    }
  },
  getStats: async () => {
    try {
      const res = await api.get('/study/stats');
      return res.data;
    } catch (_) {
      return { success: true, stats: { totalHours: 0, totalMinutes: 0, totalSessions: 0, currentStreak: 0, subjectBreakdown: [] } };
    }
  },
};

export const codingApi = {
  getSessions: async (params = {}) => {
    try {
      const res = await api.get('/coding', { params });
      return res.data;
    } catch (_) {
      const stored = JSON.parse(localStorage.getItem(getAccountCacheKey('lifeos_coding_sessions')) || '[]');
      return { success: true, sessions: stored };
    }
  },
  createSession: async (payload) => {
    try {
      const res = await api.post('/coding', payload);
      broadcastTelemetryUpdate('coding_updated', res.data.session);
      return res.data;
    } catch (_) {
      const session = { id: `code-${Date.now()}`, ...payload, createdAt: new Date().toISOString() };
      const stored = JSON.parse(localStorage.getItem(getAccountCacheKey('lifeos_coding_sessions')) || '[]');
      stored.unshift(session);
      localStorage.setItem(getAccountCacheKey('lifeos_coding_sessions'), JSON.stringify(stored));
      broadcastTelemetryUpdate('coding_updated', session);
      return { success: true, session };
    }
  },
  deleteSession: async (id) => {
    try {
      const res = await api.delete(`/coding/${id}`);
      broadcastTelemetryUpdate('coding_updated', { deletedId: id });
      return res.data;
    } catch (_) {
      let stored = JSON.parse(localStorage.getItem(getAccountCacheKey('lifeos_coding_sessions')) || '[]');
      stored = stored.filter((s) => s.id !== id && s._id !== id);
      localStorage.setItem(getAccountCacheKey('lifeos_coding_sessions'), JSON.stringify(stored));
      broadcastTelemetryUpdate('coding_updated', { deletedId: id });
      return { success: true, message: 'Coding session removed.' };
    }
  },
  getStats: async () => {
    try {
      const res = await api.get('/coding/stats');
      return res.data;
    } catch (_) {
      return { success: true, stats: { totalHours: 0, totalMinutes: 0, totalDSAProblems: 0, currentStreak: 0, languageBreakdown: [] } };
    }
  },
};

export const sleepApi = {
  getRecords: async (params = {}) => {
    try {
      const res = await api.get('/sleep', { params });
      return res.data;
    } catch (_) {
      const stored = JSON.parse(localStorage.getItem(getAccountCacheKey('lifeos_sleep_records')) || '[]');
      return { success: true, records: stored };
    }
  },
  createRecord: async (payload) => {
    try {
      const res = await api.post('/sleep', payload);
      broadcastTelemetryUpdate('sleep_updated', res.data.record);
      return res.data;
    } catch (_) {
      const record = { id: `sleep-${Date.now()}`, ...payload, createdAt: new Date().toISOString() };
      const stored = JSON.parse(localStorage.getItem(getAccountCacheKey('lifeos_sleep_records')) || '[]');
      stored.unshift(record);
      localStorage.setItem(getAccountCacheKey('lifeos_sleep_records'), JSON.stringify(stored));
      broadcastTelemetryUpdate('sleep_updated', record);
      return { success: true, record };
    }
  },
  deleteRecord: async (id) => {
    try {
      const res = await api.delete(`/sleep/${id}`);
      broadcastTelemetryUpdate('sleep_updated', { deletedId: id });
      return res.data;
    } catch (_) {
      let stored = JSON.parse(localStorage.getItem(getAccountCacheKey('lifeos_sleep_records')) || '[]');
      stored = stored.filter((s) => s.id !== id && s._id !== id);
      localStorage.setItem(getAccountCacheKey('lifeos_sleep_records'), JSON.stringify(stored));
      broadcastTelemetryUpdate('sleep_updated', { deletedId: id });
      return { success: true, message: 'Sleep record removed.' };
    }
  },
  getStats: async () => {
    try {
      const res = await api.get('/sleep/stats');
      return res.data;
    } catch (_) {
      return { success: true, stats: { avgDuration: 7.5, avgQuality: 7.5, consistencyScore: 85, sleepTarget: 8, sleepDebt: 0 } };
    }
  },
};

export const expenseApi = {
  getExpenses: async (params = {}) => {
    try {
      const res = await api.get('/expenses', { params });
      return res.data;
    } catch (_) {
      const stored = JSON.parse(localStorage.getItem(getAccountCacheKey('lifeos_expenses')) || '[]');
      return { success: true, expenses: stored };
    }
  },
  createExpense: async (payload) => {
    try {
      const res = await api.post('/expenses', payload);
      broadcastTelemetryUpdate('expense_updated', res.data.expense);
      return res.data;
    } catch (_) {
      const expense = { id: `exp-${Date.now()}`, ...payload, createdAt: new Date().toISOString() };
      const stored = JSON.parse(localStorage.getItem(getAccountCacheKey('lifeos_expenses')) || '[]');
      stored.unshift(expense);
      localStorage.setItem(getAccountCacheKey('lifeos_expenses'), JSON.stringify(stored));
      broadcastTelemetryUpdate('expense_updated', expense);
      return { success: true, expense };
    }
  },
  deleteExpense: async (id) => {
    try {
      const res = await api.delete(`/expenses/${id}`);
      broadcastTelemetryUpdate('expense_updated', { deletedId: id });
      return res.data;
    } catch (_) {
      let stored = JSON.parse(localStorage.getItem(getAccountCacheKey('lifeos_expenses')) || '[]');
      stored = stored.filter((s) => s.id !== id && s._id !== id);
      localStorage.setItem(getAccountCacheKey('lifeos_expenses'), JSON.stringify(stored));
      broadcastTelemetryUpdate('expense_updated', { deletedId: id });
      return { success: true, message: 'Expense removed.' };
    }
  },
  getStats: async () => {
    try {
      const res = await api.get('/expenses/stats');
      return res.data;
    } catch (_) {
      return { success: true, stats: { totalSpent: 0, essentialTotal: 0, nonEssentialTotal: 0, essentialRatio: 100, categoryBreakdown: [] } };
    }
  },
};

export const screenTimeApi = {
  getRecords: async (params = {}) => {
    try {
      const res = await api.get('/screen-time', { params });
      return res.data;
    } catch (_) {
      const stored = JSON.parse(localStorage.getItem(getAccountCacheKey('lifeos_screen_records')) || '[]');
      return { success: true, records: stored };
    }
  },
  createRecord: async (payload) => {
    try {
      const res = await api.post('/screen-time', payload);
      broadcastTelemetryUpdate('screentime_updated', res.data.record);
      return res.data;
    } catch (_) {
      const record = { id: `screen-${Date.now()}`, ...payload, createdAt: new Date().toISOString() };
      const stored = JSON.parse(localStorage.getItem(getAccountCacheKey('lifeos_screen_records')) || '[]');
      stored.unshift(record);
      localStorage.setItem(getAccountCacheKey('lifeos_screen_records'), JSON.stringify(stored));
      broadcastTelemetryUpdate('screentime_updated', record);
      return { success: true, record };
    }
  },
  deleteRecord: async (id) => {
    try {
      const res = await api.delete(`/screen-time/${id}`);
      broadcastTelemetryUpdate('screentime_updated', { deletedId: id });
      return res.data;
    } catch (_) {
      let stored = JSON.parse(localStorage.getItem(getAccountCacheKey('lifeos_screen_records')) || '[]');
      stored = stored.filter((s) => s.id !== id && s._id !== id);
      localStorage.setItem(getAccountCacheKey('lifeos_screen_records'), JSON.stringify(stored));
      broadcastTelemetryUpdate('screentime_updated', { deletedId: id });
      return { success: true, message: 'Screen time record removed.' };
    }
  },
  getStats: async () => {
    try {
      const res = await api.get('/screen-time/stats');
      return res.data;
    } catch (_) {
      return { success: true, stats: { avgDaily: 0, productiveRatio: 50, daysWithinLimit: 0, screenTimeLimit: 180 } };
    }
  },
};

export const fitnessApi = {
  getWorkouts: async (params = {}) => {
    try {
      const res = await api.get('/fitness', { params });
      return res.data;
    } catch (_) {
      const stored = JSON.parse(localStorage.getItem(getAccountCacheKey('lifeos_workouts')) || '[]');
      return { success: true, workouts: stored };
    }
  },
  createWorkout: async (payload) => {
    try {
      const res = await api.post('/fitness', payload);
      broadcastTelemetryUpdate('fitness_updated', res.data.workout);
      return res.data;
    } catch (_) {
      const workout = { id: `wo-${Date.now()}`, ...payload, createdAt: new Date().toISOString() };
      const stored = JSON.parse(localStorage.getItem(getAccountCacheKey('lifeos_workouts')) || '[]');
      stored.unshift(workout);
      localStorage.setItem(getAccountCacheKey('lifeos_workouts'), JSON.stringify(stored));
      broadcastTelemetryUpdate('fitness_updated', workout);
      return { success: true, workout };
    }
  },
  deleteWorkout: async (id) => {
    try {
      const res = await api.delete(`/fitness/${id}`);
      broadcastTelemetryUpdate('fitness_updated', { deletedId: id });
      return res.data;
    } catch (_) {
      let stored = JSON.parse(localStorage.getItem(getAccountCacheKey('lifeos_workouts')) || '[]');
      stored = stored.filter((s) => s.id !== id && s._id !== id);
      localStorage.setItem(getAccountCacheKey('lifeos_workouts'), JSON.stringify(stored));
      broadcastTelemetryUpdate('fitness_updated', { deletedId: id });
      return { success: true, message: 'Workout removed.' };
    }
  },
  getStats: async () => {
    try {
      const res = await api.get('/fitness/stats');
      return res.data;
    } catch (_) {
      return { success: true, stats: { totalMinutes: 0, totalWorkouts: 0, totalSteps: 0, avgWater: 2, currentStreak: 0, typeBreakdown: [] } };
    }
  },
};

export default api;
