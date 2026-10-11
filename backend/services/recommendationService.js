export const generateRecommendations = (logs, user = {}, goals = []) => {
  if (!logs || logs.length === 0) {
    return [
      'Log a few days of behavior to build a personalized recommendation profile.',
    ];
  }

  const recent = [...logs].slice(-7);
  const avgStudy = recent.reduce((total, log) => total + log.studyHours, 0) / recent.length;
  const avgGaming = recent.reduce((total, log) => total + log.gamingMinutes, 0) / recent.length;
  const avgSleep = recent.reduce((total, log) => total + log.sleepHours, 0) / recent.length;
  const avgCoding = recent.reduce((total, log) => total + log.codingHours, 0) / recent.length;

  const recommendations = [];

  if (avgStudy < (user.dailyStudyTarget || 2)) {
    recommendations.push('Your study time is below your target. Consider blocking 45 minutes for deep work before entertainment use.');
  }

  if (avgGaming > 90) {
    recommendations.push('Your entertainment time is reducing your available study and coding window. Moving just 60 minutes could raise your productivity score.');
  }

  if (avgSleep < (user.sleepTarget || 8)) {
    recommendations.push('Your sleep pattern has been inconsistent this week. Aim for a more consistent sleep window to improve recovery and focus.');
  }

  if (avgCoding > 1.5) {
    recommendations.push('Your coding consistency has improved. Keep this momentum by protecting one daily deep-work block.');
  }

  if (goals && goals.length > 0) {
    recommendations.push('One of your goals has a strong completion trend. Prioritize the top goal before adding more commitments.');
  }

  return recommendations.length ? recommendations : ['Everything is tracking in a healthy range. Keep the current momentum and maintain consistency.'];
};
