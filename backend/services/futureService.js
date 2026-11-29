const clamp = (val, min, max) => Math.min(max, Math.max(min, val));
const round1 = (val) => Math.round(val * 10) / 10;

/**
 * Category scoring functions mirroring the Life Score Engine.
 */
const scoreStudy = (hoursPerDay, target = 3) => {
  if (hoursPerDay <= 0) return 0;
  return clamp((hoursPerDay / target) * 100, 0, 100);
};

const scoreCoding = (hoursPerDay, target = 2) => {
  if (hoursPerDay <= 0) return 0;
  return clamp((hoursPerDay / target) * 100, 0, 100);
};

const scoreSleep = (hoursPerDay, target = 8) => {
  const diff = Math.abs(hoursPerDay - target);
  if (diff <= 0.5) return 100;
  return clamp(100 - diff * 18, 0, 100);
};

const scoreScreenTime = (minutesPerDay, limit = 120) => {
  if (minutesPerDay <= 60) return 100;
  if (minutesPerDay <= limit) return 100 - ((minutesPerDay - 60) / (limit - 60)) * 50;
  return clamp(50 - ((minutesPerDay - limit) / 60) * 25, 0, 100);
};

const scoreFitness = (minutesPerDay, target = 45) => {
  if (minutesPerDay <= 0) return 0;
  return clamp((minutesPerDay / target) * 100, 0, 100);
};

const computeLifeScore = (
  { studyHours, codingHours, sleepHours, screenMinutes, exerciseMinutes },
  user = {}
) => {
  const weights = user.weights || {};
  const w = {
    study: weights.study ?? 0.2,
    coding: weights.coding ?? 0.2,
    sleep: weights.sleep ?? 0.15,
    fitness: weights.fitness ?? 0.15,
    screenTime: weights.screenTime ?? 0.1,
    expenses: weights.expenses ?? 0.1,
    habits: weights.habits ?? 0.1,
  };

  const scores = {
    study: scoreStudy(studyHours, user.dailyStudyTarget || 3),
    coding: scoreCoding(codingHours, user.codingTarget || 2),
    sleep: scoreSleep(sleepHours, user.sleepTarget || 8),
    fitness: scoreFitness(exerciseMinutes, user.workoutTarget || 45),
    screenTime: scoreScreenTime(screenMinutes, user.screenTimeLimit || 120),
    expenses: 70, // neutral baseline
    habits: 70, // neutral baseline
  };

  return Math.round(
    scores.study * w.study +
      scores.coding * w.coding +
      scores.sleep * w.sleep +
      scores.fitness * w.fitness +
      scores.screenTime * w.screenTime +
      scores.expenses * w.expenses +
      scores.habits * w.habits
  );
};

export const simulateFuture = (logs = [], user = {}, sliderOverrides = {}) => {
  const recent = [...logs].slice(-14);

  const baseStudy = recent.length
    ? recent.reduce((t, l) => t + (l.studyHours || 0), 0) / recent.length
    : 1.5;
  const baseCoding = recent.length
    ? recent.reduce((t, l) => t + (l.codingHours || 0), 0) / recent.length
    : 0.8;
  const baseGaming = recent.length
    ? recent.reduce((t, l) => t + (l.gamingMinutes || 0), 0) / recent.length
    : 90;
  const baseSleep = recent.length
    ? recent.reduce((t, l) => t + (l.sleepHours || 0), 0) / recent.length
    : 6.5;
  const baseExercise = recent.length
    ? recent.reduce((t, l) => t + (l.workoutMinutes || 0), 0) / recent.length
    : 20;

  // Slider overrides with fallback to user targets or base
  const targetStudy = sliderOverrides.studyTarget ?? user.dailyStudyTarget ?? baseStudy;
  const targetCoding = sliderOverrides.codingTarget ?? user.codingTarget ?? baseCoding;
  const targetSleep = sliderOverrides.sleepTarget ?? user.sleepTarget ?? baseSleep;
  const targetGamingCap = sliderOverrides.gamingTarget ?? baseGaming;
  const targetExercise = sliderOverrides.exerciseTarget ?? user.workoutTarget ?? baseExercise;

  const currentLifeScore = computeLifeScore(
    {
      studyHours: baseStudy,
      codingHours: baseCoding,
      sleepHours: baseSleep,
      screenMinutes: baseGaming,
      exerciseMinutes: baseExercise,
    },
    user
  );

  const projectedLifeScore = computeLifeScore(
    {
      studyHours: targetStudy,
      codingHours: targetCoding,
      sleepHours: targetSleep,
      screenMinutes: targetGamingCap,
      exerciseMinutes: targetExercise,
    },
    user
  );

  const delta = projectedLifeScore - currentLifeScore;
  const score30d = Math.round(currentLifeScore + delta * 0.65);
  const score90d = Math.round(currentLifeScore + delta * 0.85);
  const score365d = Math.round(currentLifeScore + delta);

  const studyGainPct =
    baseStudy > 0 ? Math.round(((targetStudy - baseStudy) / baseStudy) * 100) : targetStudy > 0 ? 100 : 0;
  const codingGainPct =
    baseCoding > 0 ? Math.round(((targetCoding - baseCoding) / baseCoding) * 100) : targetCoding > 0 ? 100 : 0;
  const sleepGainPct = baseSleep > 0 ? Math.round(((targetSleep - baseSleep) / baseSleep) * 100) : 0;
  const gamingReductionPct =
    baseGaming > 0 ? Math.round(((baseGaming - targetGamingCap) / baseGaming) * 100) : 0;
  const exerciseGainPct =
    baseExercise > 0 ? Math.round(((targetExercise - baseExercise) / baseExercise) * 100) : targetExercise > 0 ? 100 : 0;

  return {
    isSimulation: true,
    disclaimer:
      'SIMULATION — NOT A GUARANTEED PREDICTION. These projections are behavioral estimates calculated from heuristic lifestyle models and your logged telemetry. Actual results depend on personal execution consistency and uncaptured variables.',
    currentBehavior: {
      studyHours: round1(baseStudy),
      codingHours: round1(baseCoding),
      gamingMinutes: Math.round(baseGaming),
      sleepHours: round1(baseSleep),
      exerciseMinutes: Math.round(baseExercise),
      lifeScore: currentLifeScore,
      dataPoints: recent.length,
    },
    targetBehavior: {
      studyHours: round1(targetStudy),
      codingHours: round1(targetCoding),
      sleepHours: round1(targetSleep),
      gamingMinutes: Math.round(targetGamingCap),
      exerciseMinutes: Math.round(targetExercise),
      projectedLifeScore,
    },
    changes: {
      studyChange: studyGainPct,
      codingChange: codingGainPct,
      sleepChange: sleepGainPct,
      gamingChange: -gamingReductionPct,
      exerciseChange: exerciseGainPct,
    },
    projections: {
      in30Days: {
        lifeScore: clamp(score30d, 0, 100),
        note: '30-day horizon assumes 65% habit adoption — routines begin establishing neural stability.',
      },
      in90Days: {
        lifeScore: clamp(score90d, 0, 100),
        note: '90-day horizon assumes 85% habit consolidation with compound behavioral velocity.',
      },
      in365Days: {
        lifeScore: clamp(score365d, 0, 100),
        note: '365-day trajectory assumes full lifestyle integration across all domains.',
      },
    },
  };
};
