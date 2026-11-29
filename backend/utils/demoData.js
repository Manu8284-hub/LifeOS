import bcrypt from 'bcryptjs';

const hash = (value) => bcrypt.hashSync(value, 10);

const buildDemoGoal = (title, category, target, currentProgress, deadline, priority = 'medium') => ({
  id: `${title.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}`,
  userId: 'user-demo-1',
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
      occupation: 'Computer Science Student',
      dailyStudyTarget: 3,
      codingTarget: 2.5,
      sleepTarget: 8,
      workoutTarget: 45,
      screenTimeLimit: 180, // minutes
      financialSavingTarget: 2000,
      xp: 1450,
      level: 4,
      streak: 7,
      weights: {
        study: 0.20,
        coding: 0.20,
        sleep: 0.15,
        fitness: 0.15,
        expenses: 0.10,
        screenTime: 0.10,
        habits: 0.10,
      },
      preferences: {
        theme: 'dark',
        notifications: true,
        currency: 'INR',
      },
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
  studySessions: [
    { id: 'study-1', userId: 'user-demo-1', date: '2026-09-30', subject: 'Operating Systems', topic: 'Virtual Memory & Page Replacement', durationMinutes: 90, notes: 'Covered LRU and FIFO algorithms.', completed: true },
    { id: 'study-2', userId: 'user-demo-1', date: '2026-09-30', subject: 'Discrete Mathematics', topic: 'Graph Theory & Trees', durationMinutes: 54, notes: 'Solved 5 tree traversal problems.', completed: true },
  ],
  codingSessions: [
    { id: 'code-1', userId: 'user-demo-1', date: '2026-09-30', language: 'JavaScript', durationMinutes: 75, dsaProblems: 3, difficulty: 'Medium', projectName: 'LifeOS AI', commitSummary: 'Implemented telemetry broadcast', notes: 'Solved 2 Two-Pointer and 1 Binary Search problem.' },
    { id: 'code-2', userId: 'user-demo-1', date: '2026-09-29', language: 'Python', durationMinutes: 60, dsaProblems: 2, difficulty: 'Hard', projectName: 'LifeOS ML Service', commitSummary: 'Added habit prediction prototype', notes: 'Deep dive into feature engineering.' },
  ],
  sleepRecords: [
    { id: 'sleep-1', userId: 'user-demo-1', date: '2026-09-30', bedTime: '23:30', wakeTime: '07:00', durationHours: 7.5, quality: 8, factors: ['workout', 'quiet'], notes: 'Woke up feeling refreshed.' },
    { id: 'sleep-2', userId: 'user-demo-1', date: '2026-09-29', bedTime: '00:15', wakeTime: '07:15', durationHours: 7.0, quality: 7, factors: ['late_screen'], notes: 'Slight screen fatigue before sleep.' },
  ],
  expenses: [
    { id: 'exp-1', userId: 'user-demo-1', date: '2026-09-30', amount: 180, category: 'Food', description: 'Healthy lunch meal', isEssential: true, paymentMethod: 'UPI' },
    { id: 'exp-2', userId: 'user-demo-1', date: '2026-09-30', amount: 150, category: 'Shopping', description: 'Stationery & Notebooks', isEssential: true, paymentMethod: 'Card' },
    { id: 'exp-3', userId: 'user-demo-1', date: '2026-09-30', amount: 100, category: 'Transport', description: 'Metro commute', isEssential: true, paymentMethod: 'UPI' },
  ],
  screenTimeRecords: [
    { id: 'screen-1', userId: 'user-demo-1', date: '2026-09-30', totalMinutes: 245, productiveMinutes: 135, unproductiveMinutes: 110, socialMediaMinutes: 85, gamingMinutes: 0, youtubeMinutes: 25, topDistractions: ['Instagram', 'YouTube Shorts'], limitMinutes: 180 },
  ],
  workouts: [
    { id: 'wo-1', userId: 'user-demo-1', date: '2026-09-30', type: 'Gym', durationMinutes: 45, intensity: 'high', waterLiters: 2.4, steps: 8400, notes: 'Upper body hypertrophy focus.' },
  ],
  habits: [
    { id: 'habit-1', userId: 'user-demo-1', name: 'Morning Hydration (1L)', category: 'health', frequency: 'daily', targetDaysPerWeek: 7, currentStreak: 7, longestStreak: 14, completedDates: ['2026-09-26', '2026-09-27', '2026-09-28', '2026-09-29', '2026-09-30'], status: 'active' },
    { id: 'habit-2', userId: 'user-demo-1', name: 'Daily 45m Coding', category: 'coding', frequency: 'daily', targetDaysPerWeek: 7, currentStreak: 5, longestStreak: 12, completedDates: ['2026-09-26', '2026-09-27', '2026-09-28', '2026-09-29', '2026-09-30'], status: 'active' },
    { id: 'habit-3', userId: 'user-demo-1', name: 'Read 15 Pages', category: 'study', frequency: 'daily', targetDaysPerWeek: 5, currentStreak: 3, longestStreak: 9, completedDates: ['2026-09-28', '2026-09-29', '2026-09-30'], status: 'active' },
  ],
  activities: [
    { id: 'act-1', userId: 'user-demo-1', type: 'coding', title: 'Solved 3 DSA Problems', details: 'Completed Medium LeetCode problems in JavaScript', xpAwarded: 50, date: '2026-09-30', timestamp: new Date('2026-09-30T16:00:00Z') },
    { id: 'act-2', userId: 'user-demo-1', type: 'workout', title: 'Completed Gym Session', details: '45 mins upper body push workout', xpAwarded: 40, date: '2026-09-30', timestamp: new Date('2026-09-30T18:00:00Z') },
    { id: 'act-3', userId: 'user-demo-1', type: 'study', title: 'Studied Operating Systems', details: 'Virtual Memory & Page Replacement', xpAwarded: 35, date: '2026-09-30', timestamp: new Date('2026-09-30T20:30:00Z') },
  ],
  conversations: [
    {
      id: 'conv-1',
      userId: 'user-demo-1',
      title: 'Weekly Productivity Review',
      messages: [
        { role: 'user', content: 'How was my productivity this week?', timestamp: new Date('2026-09-30T10:00:00Z') },
        { role: 'assistant', content: 'You logged an average of 2.6 hours of study and 2.1 hours of coding per day with an average Life Score of 75.8. Your biggest growth area is cutting evening distraction time.', timestamp: new Date('2026-09-30T10:00:05Z') },
      ],
      actionItems: ['Cap evening screen time to 45 mins', 'Schedule DSA in the morning slot'],
      contextSummary: 'Weekly productivity assessment based on 5 logged days.',
      pinned: true,
    },
  ],
  notes: [
    { id: 'note-1', userId: 'user-demo-1', title: 'Semester Exam Prep Plan', content: 'Focus on OS page replacement algorithms, Computer Networks subnetting, and DBMS SQL triggers.', tags: ['academics', 'exam'], date: '2026-09-30' },
  ],
  dailyScores: [
    {
      id: 'score-1',
      userId: 'user-demo-1',
      date: '2026-09-30',
      lifeScore: 76,
      subScores: { study: 80, coding: 88, sleep: 87, fitness: 84, expenses: 75, screenTime: 65, habits: 85 },
      weights: { study: 0.20, coding: 0.20, sleep: 0.15, fitness: 0.15, expenses: 0.10, screenTime: 0.10, habits: 0.10 },
      insights: ['Coding targets met consistently', 'Screen time exceeded optimal threshold by 65 minutes'],
    },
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
    googleId: profile.googleId,
    age: profile.age,
    occupation: profile.occupation || 'Student',
    dailyStudyTarget: profile.dailyStudyTarget || 2,
    codingTarget: profile.codingTarget || 2,
    sleepTarget: profile.sleepTarget || 8,
    workoutTarget: profile.workoutTarget || 45,
    screenTimeLimit: profile.screenTimeLimit || 180,
    financialSavingTarget: profile.financialSavingTarget || 2000,
    xp: 0,
    level: 1,
    streak: 0,
    weights: profile.weights || {
      study: 0.20,
      coding: 0.20,
      sleep: 0.15,
      fitness: 0.15,
      expenses: 0.10,
      screenTime: 0.10,
      habits: 0.10,
    },
    preferences: profile.preferences || {
      theme: 'dark',
      notifications: true,
      currency: 'INR',
    },
    goals: profile.goals || [],
    createdAt: new Date().toISOString(),
  };

  demoState.users.push(newUser);
  return newUser;
};

export const getDemoUserByEmail = (email) => demoState.users.find((user) => user.email === email);

export const getDemoUserById = (id) => demoState.users.find((user) => user.id === id);
