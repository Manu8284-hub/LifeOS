export const demoProfile = {
  name: 'Aarav Mehta',
  email: 'demo@lifeos.ai',
  age: 22,
  occupation: 'Student',
  dailyStudyTarget: 2,
  codingTarget: 2,
  sleepTarget: 8,
  workoutTarget: 45,
  financialSavingTarget: 2000,
};

export const demoLogs = [
  { date: 'Sep 26', lifeScore: 72, studyHours: 2.2, codingHours: 1.8, sleepHours: 6.8, workoutMinutes: 35, gamingMinutes: 120, socialMediaMinutes: 95, totalSpending: 420 },
  { date: 'Sep 27', lifeScore: 78, studyHours: 2.6, codingHours: 2.1, sleepHours: 7.3, workoutMinutes: 45, gamingMinutes: 100, socialMediaMinutes: 80, totalSpending: 390 },
  { date: 'Sep 28', lifeScore: 67, studyHours: 1.8, codingHours: 1.5, sleepHours: 6.4, workoutMinutes: 20, gamingMinutes: 155, socialMediaMinutes: 110, totalSpending: 510 },
  { date: 'Sep 29', lifeScore: 84, studyHours: 3.1, codingHours: 2.9, sleepHours: 7.8, workoutMinutes: 50, gamingMinutes: 90, socialMediaMinutes: 70, totalSpending: 470 },
  { date: 'Sep 30', lifeScore: 76, studyHours: 2.4, codingHours: 2.2, sleepHours: 7.0, workoutMinutes: 38, gamingMinutes: 105, socialMediaMinutes: 85, totalSpending: 430 },
  { date: 'Oct 1', lifeScore: 81, studyHours: 2.7, codingHours: 2.4, sleepHours: 7.4, workoutMinutes: 42, gamingMinutes: 95, socialMediaMinutes: 76, totalSpending: 410 },
  { date: 'Oct 2', lifeScore: 79, studyHours: 2.5, codingHours: 2.2, sleepHours: 7.1, workoutMinutes: 40, gamingMinutes: 100, socialMediaMinutes: 78, totalSpending: 450 },
];

export const demoGoals = [
  { title: 'Crack placement', progress: 72, target: 100, deadline: 'Dec 15', category: 'Career', priority: 'High' },
  { title: 'Learn DSA', progress: 64, target: 100, deadline: 'Nov 30', category: 'Study', priority: 'High' },
  { title: 'Build projects', progress: 58, target: 100, deadline: 'Dec 20', category: 'Coding', priority: 'Medium' },
  { title: 'Save money', progress: 80, target: 100, deadline: 'Dec 01', category: 'Finance', priority: 'High' },
];

export const demoAchievements = [
  { title: '7 Day Study Streak', icon: '🔥', unlocked: true },
  { title: '30 Coding Sessions', icon: '💻', unlocked: true },
  { title: '7 Days Without Missing Daily Log', icon: '📅', unlocked: true },
  { title: 'First 90+ Life Score', icon: '🏆', unlocked: false },
  { title: '10 Goals Completed', icon: '🎯', unlocked: false },
];

export const demoRecommendations = [
  'Your study time is below your target. Consider protecting a 45-minute deep work block before entertainment time.',
  'Your entertainment time is reducing your available study and coding window. Moving just 60 minutes could boost productivity.',
  'Your sleep pattern has been inconsistent this week. Improving sleep would improve both energy and recovery.',
];

export const demoFuture = {
  currentBehavior: { study: '2.4h/day', coding: '2.1h/day', gaming: '1.6h/day', sleep: '7.1h/day' },
  in30Days: { study: '+12%', coding: '+9%', lifeScore: '79 → 73', note: 'Estimated trajectory based on your logged behavior.' },
  in90Days: { placement: 'Moderate', coding: 'Low', sleep: 'Needs improvement', lifeScore: '79 → 67' },
  alternative: { study: '2.4h → 3.1h', gaming: '1.6h → 0.9h', sleep: '7.1h → 8.0h', lifeScore: '79 → 87', coding: '+31%', studyGain: '+38%', note: 'Simulation, not a guaranteed prediction.' },
};
