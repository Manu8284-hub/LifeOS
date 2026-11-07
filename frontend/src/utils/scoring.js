export const calculateLifeScoreBreakdown = (log = {}, user = {}) => {
  const studyTarget = user.dailyStudyTarget || 2;
  const codingTarget = user.codingTarget || 2;
  const sleepTarget = user.sleepTarget || 8;
  const workoutTarget = user.workoutTarget || 45;
  const savingsTarget = user.financialSavingTarget || 2000;

  const studyHours = Number(log.studyHours) || 0;
  const codingHours = Number(log.codingHours) || 0;
  const tasksPlanned = Number(log.tasksPlanned) || 0;
  const tasksCompleted = Number(log.tasksCompleted) || 0;
  const sleepHours = Number(log.sleepHours) || 0;
  const workoutMinutes = Number(log.workoutMinutes) || 0;
  const waterIntake = Number(log.waterIntake) || 0;
  const gamingMinutes = Number(log.gamingMinutes) || 0;
  const socialMediaMinutes = Number(log.socialMediaMinutes) || 0;
  const youtubeMinutes = Number(log.youtubeMinutes) || 0;
  const totalSpending = Number(log.totalSpending) || 0;

  const studyScore = Math.min(100, Math.max(0, Math.round((studyHours / studyTarget) * 100)));
  const codingScore = Math.min(
    100,
    Math.max(0, Math.round((codingHours / codingTarget) * 80 + (tasksCompleted / Math.max(tasksPlanned, 1)) * 20))
  );
  const healthScore = Math.min(
    100,
    Math.max(
      0,
      Math.round(
        (sleepHours / sleepTarget) * 45 +
        (workoutMinutes / workoutTarget) * 30 +
        (waterIntake / 3) * 25
      )
    )
  );
  const productivityScore = Math.min(
    100,
    Math.max(0, Math.round((tasksCompleted / Math.max(tasksPlanned, 1)) * 100))
  );
  const digitalScore = Math.min(
    100,
    Math.max(0, Math.round(100 - (gamingMinutes + socialMediaMinutes + youtubeMinutes) / 10))
  );
  const financialScore = Math.min(
    100,
    Math.max(0, Math.round(100 - (totalSpending / Math.max(savingsTarget, 1)) * 30))
  );

  const lifeScore = Math.round(
    studyScore * 0.2 +
    codingScore * 0.2 +
    healthScore * 0.2 +
    productivityScore * 0.15 +
    digitalScore * 0.15 +
    financialScore * 0.1
  );

  const finalLifeScore = Math.min(100, Math.max(0, lifeScore));

  const breakdown = {
    studyScore,
    codingScore,
    healthScore,
    productivityScore,
    digitalScore,
    financialScore,
    financeScore: financialScore,
    lifeScore: finalLifeScore,
    totalScore: finalLifeScore,
  };

  return {
    ...breakdown,
    totalScore: finalLifeScore,
    breakdown,
  };
};
