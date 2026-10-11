import bcrypt from 'bcryptjs';

const hash = (value) => bcrypt.hashSync(value, 10);

const buildDemoGoal = (title, category, target, currentProgress, deadline, priority = 'medium') => ({
  id: `${title.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}`,
  title,
  description: `Progress on ${title.toLowerCase()}`,
  category,
  target,
  currentProgress,
  deadline,
  priority,
  status: currentProgress >= target ? 'completed' : 'active',
});

export const demoState = {
  users: [
    {
      id: 'user-demo-1',
      name: 'Aarav Mehta',
      email: 'demo@lifeos.ai',
      password: hash('demo123'),
      age: 22,
      occupation: 'Student',
      dailyStudyTarget: 2,
      codingTarget: 2,
      sleepTarget: 8,
      workoutTarget: 45,
      financialSavingTarget: 2000,
      goals: [],
      createdAt: new Date().toISOString(),
    },
  ],
  goals: [
    buildDemoGoal('Crack placement', 'career', 100, 72, '2026-12-15', 'high'),
    buildDemoGoal('Learn DSA', 'study', 100, 64, '2026-11-30', 'high'),
    buildDemoGoal('Build projects', 'coding', 100, 58, '2026-12-20', 'medium'),
    buildDemoGoal('Lose weight', 'health', 100, 48, '2026-10-30', 'medium'),
    buildDemoGoal('Save money', 'finance', 100, 80, '2026-12-01', 'high'),
  ],
  logs: [
    { id: 'log-1', userId: 'user-demo-1', date: '2026-09-26', studyHours: 2.2, codingHours: 1.8, tasksPlanned: 7, tasksCompleted: 5, sleepHours: 6.8, workoutMinutes: 35, waterIntake: 2.1, gamingMinutes: 120, socialMediaMinutes: 95, youtubeMinutes: 60, totalSpending: 420, foodSpending: 160, shoppingSpending: 180, otherSpending: 80, mood: 7, notes: 'Solid but distracted by entertainment.', lifeScore: 72 },
    { id: 'log-2', userId: 'user-demo-1', date: '2026-09-27', studyHours: 2.6, codingHours: 2.1, tasksPlanned: 8, tasksCompleted: 6, sleepHours: 7.3, workoutMinutes: 45, waterIntake: 2.5, gamingMinutes: 100, socialMediaMinutes: 80, youtubeMinutes: 50, totalSpending: 390, foodSpending: 150, shoppingSpending: 110, otherSpending: 130, mood: 8, notes: 'Better session quality today.', lifeScore: 78 },
    { id: 'log-3', userId: 'user-demo-1', date: '2026-09-28', studyHours: 1.8, codingHours: 1.5, tasksPlanned: 6, tasksCompleted: 4, sleepHours: 6.4, workoutMinutes: 20, waterIntake: 1.9, gamingMinutes: 155, socialMediaMinutes: 110, youtubeMinutes: 70, totalSpending: 510, foodSpending: 190, shoppingSpending: 220, otherSpending: 100, mood: 6, notes: 'Energy dipped after long gaming sessions.', lifeScore: 67 },
    { id: 'log-4', userId: 'user-demo-1', date: '2026-09-29', studyHours: 3.1, codingHours: 2.9, tasksPlanned: 9, tasksCompleted: 8, sleepHours: 7.8, workoutMinutes: 50, waterIntake: 2.8, gamingMinutes: 90, socialMediaMinutes: 70, youtubeMinutes: 45, totalSpending: 470, foodSpending: 170, shoppingSpending: 160, otherSpending: 140, mood: 8, notes: 'Strong day focused on deep work.', lifeScore: 84 },
    { id: 'log-5', userId: 'user-demo-1', date: '2026-09-30', studyHours: 2.4, codingHours: 2.2, tasksPlanned: 7, tasksCompleted: 6, sleepHours: 7, workoutMinutes: 38, waterIntake: 2.4, gamingMinutes: 105, socialMediaMinutes: 85, youtubeMinutes: 55, totalSpending: 430, foodSpending: 180, shoppingSpending: 150, otherSpending: 100, mood: 7, notes: 'Good balance with minor procrastination.', lifeScore: 76 },
  ],
  achievements: [
    { id: 'ach-1', title: '7 Day Study Streak', icon: '🔥', description: 'Completed study target for 7 consecutive days', unlocked: true },
    { id: 'ach-2', title: '30 Coding Sessions', icon: '💻', description: 'Reached 30 focused coding sessions', unlocked: true },
    { id: 'ach-3', title: 'First 90+ Life Score', icon: '🏆', description: 'A life score above 90', unlocked: false },
    { id: 'ach-4', title: '10 Goals Completed', icon: '🎯', description: 'Completed 10 goal milestones', unlocked: false },
    { id: 'ach-5', title: '7 Days Without Missing Daily Log', icon: '📅', description: 'Stayed consistent with daily logging', unlocked: true },
  ],
  recommendations: [
    { id: 'rec-1', title: 'Study timing', message: 'Your study time is below your target, especially on low-energy days.', priority: 'high', createdAt: new Date().toISOString() },
    { id: 'rec-2', title: 'Gaming habit', message: 'Entertainment time is reducing your available study and coding window.', priority: 'high', createdAt: new Date().toISOString() },
    { id: 'rec-3', title: 'Sleep consistency', message: 'Your sleep pattern is slightly inconsistent this week.', priority: 'medium', createdAt: new Date().toISOString() },
    { id: 'rec-4', title: 'Coding streak', message: 'Your coding consistency has improved across the last 5 days.', priority: 'medium', createdAt: new Date().toISOString() },
  ],
  dailyPlans: [
    { id: 'plan-1', date: '2026-09-30', slots: [
      '08:00 - College',
      '12:30 - DSA practice',
      '15:00 - Lunch and reset',
      '18:30 - Project work',
      '20:30 - Revision',
      '22:00 - Wind down'
    ] }
  ],
};

export const createDemoUser = async (profile) => {
  const existingUser = demoState.users.find((user) => user.email === profile.email);
  if (existingUser) {
    return existingUser;
  }

  const newUser = {
    id: `user-${Date.now()}`,
    name: profile.name,
    email: profile.email,
    password: bcrypt.hashSync(profile.password, 10),
    age: profile.age,
    occupation: profile.occupation || 'Student',
    dailyStudyTarget: profile.dailyStudyTarget || 2,
    codingTarget: profile.codingTarget || 2,
    sleepTarget: profile.sleepTarget || 8,
    workoutTarget: profile.workoutTarget || 45,
    financialSavingTarget: profile.financialSavingTarget || 2000,
    goals: profile.goals || [],
    createdAt: new Date().toISOString(),
  };

  demoState.users.push(newUser);
  return newUser;
};

export const getDemoUserByEmail = (email) => demoState.users.find((user) => user.email === email);

export const getDemoUserById = (id) => demoState.users.find((user) => user.id === id);
