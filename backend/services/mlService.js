const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';

/**
 * Heuristic explainable baseline used when ML service is offline
 * or historical logs are insufficient (< 7 days).
 */
const computeHeuristicBaseline = (modelType, payload) => {
  const base =
    payload.study_hours * 16 +
    payload.coding_hours * 14 +
    payload.sleep_hours * 5 +
    payload.workout_minutes * 0.22 +
    payload.task_completion_rate * 0.6 -
    payload.gaming_minutes * 0.05 -
    payload.social_media_minutes * 0.04;

  if (modelType === 'life-score') {
    return Math.max(0, Math.min(100, Math.round(base)));
  }
  if (modelType === 'productivity') {
    return Math.max(0, Math.min(100, Math.round(base * 0.9)));
  }
  if (modelType === 'goal-success') {
    return Math.max(0, Math.min(100, Math.round(40 + payload.goal_progress * 0.45)));
  }
  return Math.max(0, Math.min(100, Math.round(50 + payload.mood * 4 + payload.sleep_hours * 3)));
};

/**
 * Predict Life Score using ML service or explainable baseline.
 */
export const predictLifeScore = async (features, logCount = 0) => {
  const payload = {
    study_hours: Number(features.study_hours) || 0,
    coding_hours: Number(features.coding_hours) || 0,
    sleep_hours: Number(features.sleep_hours) || 7,
    workout_minutes: Number(features.workout_minutes) || 0,
    gaming_minutes: Number(features.gaming_minutes) || 0,
    social_media_minutes: Number(features.social_media_minutes) || 0,
    spending: Number(features.spending) || 0,
    task_completion_rate: Math.min(100, Math.max(0, Number(features.task_completion_rate) || 50)),
    mood: Math.min(10, Math.max(1, Number(features.mood) || 7)),
    previous_life_score: Math.min(100, Math.max(0, Number(features.previous_life_score) || 70)),
    goal_progress: Math.min(100, Math.max(0, Number(features.goal_progress) || 50)),
  };

  if (logCount < 7) {
    const prediction = computeHeuristicBaseline('life-score', payload);
    return {
      prediction,
      confidence: 0.65,
      source: 'heuristic-baseline',
      message: `Baseline heuristic estimate (${logCount}/7 days needed for full ML model training).`,
    };
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000);
    const res = await fetch(`${ML_SERVICE_URL}/predict/life-score`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    if (!res.ok) throw new Error('Bad ML response');
    const data = await res.json();
    return { ...data, source: 'ml-service' };
  } catch (_) {
    const prediction = computeHeuristicBaseline('life-score', payload);
    return {
      prediction,
      confidence: 0.72,
      source: 'heuristic-fallback',
      message: 'Heuristic baseline applied (ML service offline).',
    };
  }
};

/**
 * Predict Productivity score using ML service or explainable baseline.
 */
export const predictProductivity = async (features, logCount = 0) => {
  const payload = {
    study_hours: Number(features.study_hours) || 0,
    coding_hours: Number(features.coding_hours) || 0,
    sleep_hours: Number(features.sleep_hours) || 7,
    workout_minutes: Number(features.workout_minutes) || 0,
    gaming_minutes: Number(features.gaming_minutes) || 0,
    social_media_minutes: Number(features.social_media_minutes) || 0,
    spending: Number(features.spending) || 0,
    task_completion_rate: Math.min(100, Math.max(0, Number(features.task_completion_rate) || 50)),
    mood: Math.min(10, Math.max(1, Number(features.mood) || 7)),
    previous_life_score: Math.min(100, Math.max(0, Number(features.previous_life_score) || 70)),
    goal_progress: Math.min(100, Math.max(0, Number(features.goal_progress) || 50)),
  };

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000);
    const res = await fetch(`${ML_SERVICE_URL}/predict/productivity`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    if (!res.ok) throw new Error('Bad ML response');
    const data = await res.json();
    return { ...data, source: 'ml-service' };
  } catch (_) {
    const prediction = computeHeuristicBaseline('productivity', payload);
    return {
      prediction,
      confidence: 0.7,
      source: 'heuristic-fallback',
      message: 'Heuristic productivity estimate applied.',
    };
  }
};

/**
 * Predict Goal Success probability using ML service or explainable baseline.
 */
export const predictGoalSuccess = async (features) => {
  const payload = {
    study_hours: Number(features.study_hours) || 0,
    coding_hours: Number(features.coding_hours) || 0,
    sleep_hours: Number(features.sleep_hours) || 7,
    workout_minutes: Number(features.workout_minutes) || 0,
    gaming_minutes: Number(features.gaming_minutes) || 0,
    social_media_minutes: Number(features.social_media_minutes) || 0,
    spending: Number(features.spending) || 0,
    task_completion_rate: Math.min(100, Math.max(0, Number(features.task_completion_rate) || 50)),
    mood: Math.min(10, Math.max(1, Number(features.mood) || 7)),
    previous_life_score: Math.min(100, Math.max(0, Number(features.previous_life_score) || 70)),
    goal_progress: Math.min(100, Math.max(0, Number(features.goal_progress) || 50)),
  };

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000);
    const res = await fetch(`${ML_SERVICE_URL}/predict/goal-success`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    if (!res.ok) throw new Error('Bad ML response');
    const data = await res.json();
    return { ...data, source: 'ml-service' };
  } catch (_) {
    const prediction = computeHeuristicBaseline('goal-success', payload);
    return {
      prediction,
      confidence: 0.68,
      source: 'heuristic-fallback',
      message: 'Heuristic goal probability estimate applied.',
    };
  }
};

export const checkMLServiceHealth = async () => {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000);
    const res = await fetch(`${ML_SERVICE_URL}/health`, { signal: controller.signal });
    clearTimeout(timeoutId);
    if (!res.ok) return { isHealthy: false, message: 'ML service error.' };
    const data = await res.json();
    return { isHealthy: true, ...data };
  } catch (_) {
    return { isHealthy: false, message: 'ML service unreachable.' };
  }
};
