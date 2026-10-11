export const getLifeScoreBreakdown = (log, user = {}) => {
  const studyTarget = user.dailyStudyTarget || 2;
  const codingTarget = user.codingTarget || 2;
  const sleepTarget = user.sleepTarget || 8;
  const workoutTarget = user.workoutTarget || 45;
  const savingsTarget = user.financialSavingTarget || 2000;

  const studyScore = Math.min(100, Math.round((log.studyHours / studyTarget) * 100));
  const codingScore = Math.min(100, Math.round(((log.codingHours / codingTarget) * 80) + ((log.tasksCompleted / Math.max(log.tasksPlanned, 1)) * 20)));
  const healthScore = Math.min(
    100,
    Math.round(
      ((log.sleepHours / sleepTarget) * 45) +
      ((log.workoutMinutes / workoutTarget) * 30) +
      ((log.waterIntake / 3) * 25)
    )
  );
  const productivityScore = Math.min(100, Math.round((log.tasksCompleted / Math.max(log.tasksPlanned, 1)) * 100));
  const digitalScore = Math.min(100, Math.round(100 - (log.gamingMinutes + log.socialMediaMinutes + log.youtubeMinutes) / 10));
  const financialScore = Math.min(100, Math.round(100 - (log.totalSpending / Math.max(savingsTarget, 1)) * 30));

  const lifeScore = Math.round(
    studyScore * 0.2 +
    codingScore * 0.2 +
    healthScore * 0.2 +
    productivityScore * 0.15 +
    digitalScore * 0.15 +
    financialScore * 0.1
  );

  return {
    studyScore,
    codingScore,
    healthScore,
    productivityScore,
    digitalScore,
    financialScore,
    lifeScore,
  };
};

export const getSummary = (logs, user = {}) => {
  if (!logs || logs.length === 0) {
    return {
      lifeScore: 0,
      studyScore: 0,
      codingScore: 0,
      productivityScore: 0,
      healthScore: 0,
      financeScore: 0,
      digitalScore: 0,
    };
  }

  const summary = logs.reduce(
    (acc, log) => {
      const score = getLifeScoreBreakdown(log, user);
      acc.studyScore += score.studyScore;
      acc.codingScore += score.codingScore;
      acc.productivityScore += score.productivityScore;
      acc.healthScore += score.healthScore;
      acc.financeScore += score.financialScore;
      acc.digitalScore += score.digitalScore;
      acc.lifeScore += score.lifeScore;
      acc.count += 1;
      return acc;
    },
    { studyScore: 0, codingScore: 0, productivityScore: 0, healthScore: 0, financeScore: 0, digitalScore: 0, lifeScore: 0, count: 0 }
  );

  const avg = (value) => (summary.count ? Math.round(value / summary.count) : 0);

  return {
    lifeScore: avg(summary.lifeScore),
    studyScore: avg(summary.studyScore),
    codingScore: avg(summary.codingScore),
    productivityScore: avg(summary.productivityScore),
    healthScore: avg(summary.healthScore),
    financeScore: avg(summary.financeScore),
    digitalScore: avg(summary.digitalScore),
  };
};
