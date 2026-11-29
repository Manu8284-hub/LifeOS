/**
 * LifeOS AI — Transparent Life Score Engine
 * "Understand your past. Control your present. Engineer your future."
 */

export const DEFAULT_WEIGHTS = {
  study: 0.20,
  coding: 0.20,
  sleep: 0.15,
  fitness: 0.15,
  expenses: 0.10,
  screenTime: 0.10,
  habits: 0.10,
};

/**
 * Normalizes user weights to ensure they sum to exactly 1.0
 */
export const normalizeWeights = (userWeights = {}) => {
  const weights = { ...DEFAULT_WEIGHTS, ...userWeights };
  const total = Object.values(weights).reduce((acc, w) => acc + (Number(w) || 0), 0);
  if (total <= 0) return DEFAULT_WEIGHTS;

  const normalized = {};
  for (const [key, val] of Object.entries(weights)) {
    normalized[key] = Number(((Number(val) || 0) / total).toFixed(4));
  }
  return normalized;
};

/**
 * Calculates category sub-scores (0-100) and weighted composite Life Score (0-100)
 */
export const getLifeScoreBreakdown = (log = {}, user = {}) => {
  // Targets with realistic defaults
  const studyTarget = Number(user.dailyStudyTarget) || 2;
  const codingTarget = Number(user.codingTarget) || 2;
  const sleepTarget = Number(user.sleepTarget) || 8;
  const workoutTarget = Number(user.workoutTarget) || 45;
  const screenTimeLimit = Number(user.screenTimeLimit) || 180;
  const savingsTarget = Number(user.financialSavingTarget) || 2000;

  // Actual logged values
  const studyHours = Number(log.studyHours) || 0;
  const codingHours = Number(log.codingHours) || 0;
  const tasksPlanned = Number(log.tasksPlanned) || 0;
  const tasksCompleted = Number(log.tasksCompleted) || 0;
  const sleepHours = Number(log.sleepHours) || 0;
  const sleepQuality = Number(log.sleepQuality || log.quality) || 7;
  const workoutMinutes = Number(log.workoutMinutes) || 0;
  const waterIntake = Number(log.waterIntake) || 0;
  const gamingMinutes = Number(log.gamingMinutes) || 0;
  const socialMediaMinutes = Number(log.socialMediaMinutes) || 0;
  const youtubeMinutes = Number(log.youtubeMinutes) || 0;
  const totalSpending = Number(log.totalSpending) || 0;

  // 1. Study Score (0-100)
  const studyScore = Math.min(100, Math.max(0, Math.round((studyHours / studyTarget) * 100)));

  // 2. Coding Score (0-100)
  const codingScore = Math.min(100, Math.max(0, Math.round((codingHours / codingTarget) * 100)));

  // 3. Sleep Consistency Score (0-100)
  let sleepScore = 0;
  if (sleepHours > 0) {
    const sleepDiff = Math.abs(sleepHours - sleepTarget);
    if (sleepDiff <= 0.5) {
      sleepScore = 100;
    } else {
      sleepScore = Math.max(0, Math.round(100 - (sleepDiff * 18)));
    }
    // Quality adjustment (+5 or -5)
    if (sleepQuality >= 8) sleepScore = Math.min(100, sleepScore + 5);
    if (sleepQuality <= 4) sleepScore = Math.max(0, sleepScore - 10);
  }

  // 4. Fitness & Vitality Score (0-100)
  const workoutPart = Math.min(100, (workoutMinutes / workoutTarget) * 100);
  const waterPart = Math.min(100, (waterIntake / 3.0) * 100);
  const healthScore = Math.min(100, Math.max(0, Math.round(workoutPart * 0.65 + waterPart * 0.35)));

  // 5. Screen Time / Digital Discipline Score (0-100)
  const entertainmentMinutes = gamingMinutes + socialMediaMinutes + youtubeMinutes;
  let digitalScore = 100;
  if (entertainmentMinutes <= 60) {
    digitalScore = 100;
  } else if (entertainmentMinutes <= screenTimeLimit) {
    digitalScore = Math.round(100 - ((entertainmentMinutes - 60) / Math.max(screenTimeLimit - 60, 1)) * 25);
  } else {
    const excess = entertainmentMinutes - screenTimeLimit;
    digitalScore = Math.max(0, Math.round(75 - (excess / 60) * 20));
  }

  // 6. Expense / Financial Discipline Score (0-100)
  const dailyBuffer = Math.max(400, (savingsTarget / 30) * 1.5);
  let financialScore = 100;
  if (totalSpending > dailyBuffer) {
    const excessSpend = totalSpending - dailyBuffer;
    financialScore = Math.max(0, Math.round(100 - (excessSpend / 150) * 10));
  }

  // 7. Habits & Productivity Score (0-100)
  let productivityScore = 75;
  if (tasksPlanned > 0) {
    productivityScore = Math.min(100, Math.max(0, Math.round((tasksCompleted / tasksPlanned) * 100)));
  }

  // Normalized weights
  const weights = normalizeWeights(user.weights);

  // Composite Life Score
  const rawLifeScore =
    studyScore * weights.study +
    codingScore * weights.coding +
    sleepScore * weights.sleep +
    healthScore * weights.fitness +
    digitalScore * weights.screenTime +
    financialScore * weights.expenses +
    productivityScore * weights.habits;

  const lifeScore = Math.min(100, Math.max(0, Math.round(rawLifeScore)));

  const breakdown = {
    studyScore,
    codingScore,
    sleepScore,
    healthScore,
    fitnessScore: healthScore,
    productivityScore,
    digitalScore,
    screenTimeScore: digitalScore,
    financialScore,
    expensesScore: financialScore,
    lifeScore,
    weights,
  };

  return {
    ...breakdown,
    breakdown,
    totalScore: lifeScore,
  };
};

/**
 * Calculates aggregate averages, trends, and deltas over logs
 */
export const getSummary = (logs = [], user = {}) => {
  if (!logs || logs.length === 0) {
    return {
      lifeScore: 0,
      studyScore: 0,
      codingScore: 0,
      sleepScore: 0,
      healthScore: 0,
      productivityScore: 0,
      digitalScore: 0,
      financialScore: 0,
      weeklyAverage: 0,
      monthlyAverage: 0,
      deltaVsYesterday: 0,
      count: 0,
    };
  }

  const breakdownList = logs.map((log) => getLifeScoreBreakdown(log, user));
  const count = breakdownList.length;

  const sum = breakdownList.reduce(
    (acc, b) => {
      acc.studyScore += b.studyScore;
      acc.codingScore += b.codingScore;
      acc.sleepScore += b.sleepScore;
      acc.healthScore += b.healthScore;
      acc.productivityScore += b.productivityScore;
      acc.digitalScore += b.digitalScore;
      acc.financialScore += b.financialScore;
      acc.lifeScore += b.lifeScore;
      return acc;
    },
    {
      studyScore: 0,
      codingScore: 0,
      sleepScore: 0,
      healthScore: 0,
      productivityScore: 0,
      digitalScore: 0,
      financialScore: 0,
      lifeScore: 0,
    }
  );

  const avg = (val, n = count) => (n > 0 ? Math.round(val / n) : 0);

  // Weekly average (last 7 days)
  const last7 = breakdownList.slice(0, 7);
  const weeklyAverage = avg(last7.reduce((acc, b) => acc + b.lifeScore, 0), last7.length);

  // Monthly average (last 30 days)
  const last30 = breakdownList.slice(0, 30);
  const monthlyAverage = avg(last30.reduce((acc, b) => acc + b.lifeScore, 0), last30.length);

  // Delta vs yesterday
  const latestScore = breakdownList[0]?.lifeScore || 0;
  const yesterdayScore = breakdownList[1]?.lifeScore || latestScore;
  const deltaVsYesterday = latestScore - yesterdayScore;

  return {
    lifeScore: latestScore || avg(sum.lifeScore),
    studyScore: avg(sum.studyScore),
    codingScore: avg(sum.codingScore),
    sleepScore: avg(sum.sleepScore),
    healthScore: avg(sum.healthScore),
    fitnessScore: avg(sum.healthScore),
    productivityScore: avg(sum.productivityScore),
    digitalScore: avg(sum.digitalScore),
    screenTimeScore: avg(sum.digitalScore),
    financialScore: avg(sum.financialScore),
    expensesScore: avg(sum.financialScore),
    weeklyAverage,
    monthlyAverage,
    deltaVsYesterday,
    count,
  };
};
