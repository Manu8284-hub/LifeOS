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

// Initialize SSE Realtime Stream from backend
export const initRealtimeSync = () => {
  if (typeof window === 'undefined' || typeof EventSource === 'undefined') return;
  if (sseConnection) return;

  const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
  const eventsUrl = baseURL.endsWith('/api') ? `${baseURL}/events` : `${baseURL}/api/events`;

  try {
    sseConnection = new EventSource(eventsUrl);

    sseConnection.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);
        if (payload.type === 'log_saved' && payload.payload?.log) {
          upsertLocalLog(payload.payload.log, false);
          broadcastTelemetryUpdate('log_saved', payload.payload.log);
        } else if (payload.type === 'log_deleted' && payload.payload?.id) {
          removeLocalLog(payload.payload.id);
          broadcastTelemetryUpdate('log_deleted', { id: payload.payload.id });
        }
      } catch (_) {}
    };

    sseConnection.onerror = () => {
      // Automatic reconnection handled by browser EventSource
    };
  } catch (_) {}
};

// ─── Persistent Local Storage Telemetry Cache ────────────────────────────────

export const getLocalLogs = () => {
  try {
    const raw = localStorage.getItem('lifeos_daily_logs');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (_) {}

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
    localStorage.setItem('lifeos_daily_logs', JSON.stringify(logs));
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
  if (!logs || logs.length === 0) return mockData.mockSummary;

  let totalStudy = 0;
  let totalCoding = 0;
  let totalHealth = 0;
  let totalProd = 0;
  let totalDigital = 0;
  let totalFinance = 0;
  let totalScore = 0;

  logs.forEach((log) => {
    const b = calculateLifeScoreBreakdown(log, user);
    totalStudy += b.studyScore;
    totalCoding += b.codingScore;
    totalHealth += b.healthScore;
    totalProd += b.productivityScore;
    totalDigital += b.digitalScore;
    totalFinance += b.financialScore;
    totalScore += b.lifeScore;
  });

  const count = logs.length;
  const currentStreak = calculateLocalStreak(logs);

  return {
    lifeScore: Math.round(totalScore / count),
    studyScore: Math.round(totalStudy / count),
    codingScore: Math.round(totalCoding / count),
    healthScore: Math.round(totalHealth / count),
    productivityScore: Math.round(totalProd / count),
    digitalScore: Math.round(totalDigital / count),
    financeScore: Math.round(totalFinance / count),
    currentStreak: Math.max(currentStreak, 1),
    longestStreak: Math.max(currentStreak, 14),
    deltaWeek: 5,
    deltaYesterday: 1,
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

export const fetchFutureSimulation = async () => {
  try {
    const res = await api.post('/future/simulate');
    return res.data;
  } catch (err) {
    return { success: true, simulation: mockData.mockFutureSimulation };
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

export const askCoach = async (question) => {
  try {
    const res = await api.post('/ai/chat', { question });
    return res.data;
  } catch (err) {
    return {
      success: true,
      answer: `Coach Analysis: Based on your current 7-day pattern, you are logging an average of 2.5 hours of study and 2.2 hours of coding daily. Your highest productivity correlates with sleeping at least 7.5 hours. To advance your goal regarding "${question.slice(0, 30)}...", protect a 60-minute deep work block tomorrow morning before digital entertainment.`,
      mode: 'demo-fallback',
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

export default api;
