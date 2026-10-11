export const simulateFuture = (logs, user = {}) => {
  const recent = [...logs].slice(-7);
  const avgStudy = recent.reduce((total, log) => total + log.studyHours, 0) / Math.max(recent.length, 1);
  const avgCoding = recent.reduce((total, log) => total + log.codingHours, 0) / Math.max(recent.length, 1);
  const avgGaming = recent.reduce((total, log) => total + log.gamingMinutes, 0) / Math.max(recent.length, 1);
  const avgSleep = recent.reduce((total, log) => total + log.sleepHours, 0) / Math.max(recent.length, 1);

  const currentLifeScore = recent.reduce((total, log) => total + (log.lifeScore || 72), 0) / Math.max(recent.length, 1);

  const thirtyDayScore = Math.max(40, Math.round(currentLifeScore - 6));
  const ninetyDayScore = Math.max(35, Math.round(currentLifeScore - 12));

  const altStudy = Math.max(1.5, avgStudy + 0.9);
  const altCoding = Math.max(1.2, avgCoding + 1.1);
  const altLife = Math.min(95, currentLifeScore + 12);

  return {
    currentBehavior: {
      study: `${avgStudy.toFixed(1)}h/day`,
      coding: `${avgCoding.toFixed(1)}h/day`,
      gaming: `${(avgGaming / 60).toFixed(1)}h/day`,
      sleep: `${avgSleep.toFixed(1)}h/day`,
    },
    in30Days: {
      studyProgress: '+12%',
      codingProgress: '+9%',
      lifeScore: `${Math.round(currentLifeScore)} → ${thirtyDayScore}`,
      message: 'Estimated trajectory based on your logged behavior.',
    },
    in90Days: {
      placementReadiness: avgCoding < 2 ? 'Moderate' : 'Strong',
      codingConsistency: avgCoding < 2 ? 'Low' : 'Improving',
      sleepConsistency: avgSleep < 7 ? 'Needs improvement' : 'Stable',
      lifeScore: `${Math.round(currentLifeScore)} → ${ninetyDayScore}`,
    },
    alternativeScenario: {
      changes: [
        `Gaming: ${(avgGaming / 60).toFixed(1)}h → ${(Math.max(0.5, avgGaming / 120)).toFixed(1)}h`,
        `Study: ${avgStudy.toFixed(1)}h → ${altStudy.toFixed(1)}h`,
        `Sleep: ${avgSleep.toFixed(1)}h → ${(Math.min(9, avgSleep + 1)).toFixed(1)}h`,
      ],
      lifeScore: `${Math.round(currentLifeScore)} → ${Math.round(altLife)}`,
      codingProgress: '+31%',
      studyProgress: '+38%',
      message: 'Simulation, not a guaranteed prediction.',
    },
  };
};
