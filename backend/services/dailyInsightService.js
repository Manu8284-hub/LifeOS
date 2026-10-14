const isPositiveNumber = (value) => Number.isFinite(Number(value)) && Number(value) > 0;

const formatHours = (value) => `${Number(value).toFixed(1).replace(/\.0$/, '')}h`;

export const generateDailyInsight = (log, user = {}) => {
  if (!log) {
    return 'Log today’s activity to receive a personalized insight.';
  }

  if (
    isPositiveNumber(user.sleepTarget) &&
    Number.isFinite(Number(log.sleepHours)) &&
    Number(log.sleepHours) < Number(user.sleepTarget)
  ) {
    return `You logged ${formatHours(log.sleepHours)} of sleep against your ${formatHours(user.sleepTarget)} target. Set a consistent wind-down time tonight.`;
  }

  if (
    isPositiveNumber(user.dailyStudyTarget) &&
    Number.isFinite(Number(log.studyHours)) &&
    Number(log.studyHours) < Number(user.dailyStudyTarget)
  ) {
    const additionalHours = Math.max(0.5, Math.ceil((Number(user.dailyStudyTarget) - Number(log.studyHours)) * 2) / 2);
    return `You are ${formatHours(Number(user.dailyStudyTarget) - Number(log.studyHours))} below your study target. Add one focused ${formatHours(additionalHours)} session today.`;
  }

  if (
    isPositiveNumber(user.codingTarget) &&
    Number.isFinite(Number(log.codingHours)) &&
    Number(log.codingHours) >= Number(user.codingTarget)
  ) {
    return `You reached your ${formatHours(user.codingTarget)} coding target. Use your next block to review or ship one small improvement.`;
  }

  if (isPositiveNumber(user.workoutTarget) && Number.isFinite(Number(log.workoutMinutes)) && Number(log.workoutMinutes) < Number(user.workoutTarget)) {
    return `You logged ${log.workoutMinutes} minutes of activity against your ${user.workoutTarget}-minute target. Add a short movement break if your schedule allows.`;
  }

  return 'Your latest log has no clear target gap. Keep recording consistently so your next insight stays personalized.';
};
