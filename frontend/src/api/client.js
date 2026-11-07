import axios from 'axios';
import * as mockData from '../data/mock';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 12000,
});

let isBackendDemoMode = false;
let isBackendUnreachable = false;

// Attach JWT token from localStorage
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('lifeos_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Check health of backend and detect demo mode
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

// Safe API helpers with mock fallback if offline
export const fetchSummary = async () => {
  try {
    const res = await api.get('/analytics/summary');
    return res.data;
  } catch (err) {
    if (isBackendUnreachable) return { success: true, summary: mockData.mockSummary, logs: mockData.mockTrends };
    throw err;
  }
};

export const fetchTrends = async () => {
  try {
    const res = await api.get('/analytics/trends');
    return res.data;
  } catch (err) {
    if (isBackendUnreachable) return { success: true, trends: mockData.mockTrends };
    throw err;
  }
};

export const fetchLifeScoreHistory = async () => {
  try {
    const res = await api.get('/analytics/life-score');
    return res.data;
  } catch (err) {
    if (isBackendUnreachable) return { success: true, history: mockData.mockLifeScoreHistory };
    throw err;
  }
};

export const fetchDailyInsight = async () => {
  try {
    const res = await api.get('/analytics/daily-insight');
    return res.data;
  } catch (err) {
    if (isBackendUnreachable) {
      return {
        success: true,
        insight: 'Your focus and sleep habits this week are positioning you well above average baseline efficiency. Keep consistency through tomorrow.',
      };
    }
    throw err;
  }
};

export const fetchLogs = async () => {
  try {
    const res = await api.get('/logs');
    return res.data;
  } catch (err) {
    if (isBackendUnreachable) return { success: true, logs: mockData.mockTrends };
    throw err;
  }
};

export const createLog = async (payload) => {
  try {
    const res = await api.post('/logs', payload);
    return res.data;
  } catch (err) {
    if (isBackendUnreachable) {
      return { success: true, log: { id: `log-${Date.now()}`, ...payload, lifeScore: 82 } };
    }
    throw err;
  }
};

export const fetchGoals = async () => {
  try {
    const res = await api.get('/goals');
    return res.data;
  } catch (err) {
    if (isBackendUnreachable) return { success: true, goals: mockData.mockGoals };
    throw err;
  }
};

export const createGoal = async (payload) => {
  try {
    const res = await api.post('/goals', payload);
    return res.data;
  } catch (err) {
    if (isBackendUnreachable) {
      const newGoal = { id: `goal-${Date.now()}`, ...payload, currentProgress: payload.currentProgress || 0 };
      return { success: true, goal: newGoal };
    }
    throw err;
  }
};

export const updateGoal = async (id, payload) => {
  try {
    const res = await api.put(`/goals/${id}`, payload);
    return res.data;
  } catch (err) {
    if (isBackendUnreachable) return { success: true, goal: { id, ...payload } };
    throw err;
  }
};

export const deleteGoal = async (id) => {
  try {
    const res = await api.delete(`/goals/${id}`);
    return res.data;
  } catch (err) {
    if (isBackendUnreachable) return { success: true, message: 'Goal deleted.' };
    throw err;
  }
};

export const fetchAchievements = async () => {
  try {
    const res = await api.get('/achievements');
    return res.data;
  } catch (err) {
    if (isBackendUnreachable) return { success: true, achievements: mockData.mockAchievements };
    throw err;
  }
};

export const fetchFutureSimulation = async () => {
  try {
    const res = await api.post('/future/simulate');
    return res.data;
  } catch (err) {
    if (isBackendUnreachable) return { success: true, simulation: mockData.mockFutureSimulation };
    throw err;
  }
};

export const fetchRecommendations = async () => {
  try {
    const res = await api.post('/ai/recommendations');
    return res.data;
  } catch (err) {
    if (isBackendUnreachable) return { success: true, recommendations: mockData.mockRecommendations };
    throw err;
  }
};

export const askCoach = async (question) => {
  try {
    const res = await api.post('/ai/chat', { question });
    return res.data;
  } catch (err) {
    if (isBackendUnreachable) {
      return {
        success: true,
        answer: `Coach Analysis: Based on your current 7-day pattern, you are logging an average of 2.5 hours of study and 2.2 hours of coding daily. Your highest productivity correlates with sleeping at least 7.5 hours. To advance your goal regarding "${question.slice(0, 30)}...", protect a 60-minute deep work block tomorrow morning before digital entertainment.`,
        mode: 'demo-fallback',
      };
    }
    throw err;
  }
};

export const generateDailyPlan = async () => {
  try {
    const res = await api.post('/ai/daily-plan');
    return res.data;
  } catch (err) {
    if (isBackendUnreachable) {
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
    throw err;
  }
};

export const updateProfile = async (profile) => {
  const res = await api.put('/auth/profile', profile);
  return res.data;
};

export default api;
