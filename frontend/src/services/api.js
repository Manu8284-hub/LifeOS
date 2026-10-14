import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 10000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('lifeos_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const fetchSummary = () => api.get('/analytics/summary');
export const fetchTrends = () => api.get('/analytics/trends');
export const fetchLifeScoreHistory = () => api.get('/analytics/life-score');
export const fetchDailyInsight = () => api.get('/analytics/daily-insight');
export const fetchLogs = () => api.get('/logs');
export const createLog = (payload) => api.post('/logs', payload);
export const fetchGoals = () => api.get('/goals');
export const createGoal = (payload) => api.post('/goals', payload);
export const fetchAchievements = () => api.get('/achievements');
export const fetchFutureSimulation = () => api.post('/future/simulate');
export const fetchRecommendations = () => api.post('/ai/recommendations');
export const askCoach = (question) => api.post('/ai/chat', { question });
export const generateDailyPlan = () => api.post('/ai/daily-plan');

export const getDashboardData = async () => ({
  summary: {
    lifeScore: 78,
    study: 82,
    coding: 76,
    health: 74,
    productivity: 80,
    finance: 69,
    digital: 71,
  },
  recommendations: [
    'Your study time is below your target. Consider protecting a 45-minute deep work block before entertainment time.',
    'Your entertainment time is reducing your available study and coding window. Moving just 60 minutes could boost productivity.',
  ],
});

export default api;
