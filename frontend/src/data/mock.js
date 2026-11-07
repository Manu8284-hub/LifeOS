export const mockUser = {
  id: 'user-demo-1',
  name: 'Aarav Mehta',
  email: 'demo@lifeos.ai',
  age: 22,
  occupation: 'Software Engineer & Student',
  dailyStudyTarget: 2.5,
  codingTarget: 3,
  sleepTarget: 8,
  workoutTarget: 45,
  financialSavingTarget: 2500,
  xp: 1420,
  level: 4,
  streak: 7,
};

export const mockSummary = {
  lifeScore: 78,
  studyScore: 82,
  codingScore: 76,
  productivityScore: 80,
  healthScore: 74,
  financeScore: 69,
  digitalScore: 71,
  currentStreak: 7,
  longestStreak: 14,
  deltaWeek: 8,
  deltaYesterday: 2,
};

export const mockLifeScoreHistory = [
  { date: '10/11', score: 68 },
  { date: '10/12', score: 72 },
  { date: '10/13', score: 70 },
  { date: '10/14', score: 75 },
  { date: '10/15', score: 74 },
  { date: '10/16', score: 76 },
  { date: '10/17', score: 78 },
];

export const mockTrends = [
  { date: '10/01', lifeScore: 65, studyHours: 2.0, codingHours: 1.5, sleepHours: 6.5, workoutMinutes: 30, gamingMinutes: 120, socialMediaMinutes: 90, totalSpending: 340, completionRate: 70 },
  { date: '10/03', lifeScore: 70, studyHours: 2.5, codingHours: 2.0, sleepHours: 7.0, workoutMinutes: 40, gamingMinutes: 100, socialMediaMinutes: 80, totalSpending: 290, completionRate: 75 },
  { date: '10/05', lifeScore: 72, studyHours: 3.0, codingHours: 2.5, sleepHours: 7.5, workoutMinutes: 45, gamingMinutes: 90, socialMediaMinutes: 70, totalSpending: 420, completionRate: 80 },
  { date: '10/08', lifeScore: 74, studyHours: 2.8, codingHours: 2.7, sleepHours: 7.2, workoutMinutes: 35, gamingMinutes: 95, socialMediaMinutes: 65, totalSpending: 310, completionRate: 85 },
  { date: '10/11', lifeScore: 71, studyHours: 2.2, codingHours: 2.0, sleepHours: 6.8, workoutMinutes: 30, gamingMinutes: 130, socialMediaMinutes: 85, totalSpending: 480, completionRate: 70 },
  { date: '10/14', lifeScore: 76, studyHours: 3.2, codingHours: 3.0, sleepHours: 7.8, workoutMinutes: 50, gamingMinutes: 80, socialMediaMinutes: 50, totalSpending: 260, completionRate: 90 },
  { date: '10/17', lifeScore: 78, studyHours: 3.0, codingHours: 3.2, sleepHours: 8.0, workoutMinutes: 45, gamingMinutes: 70, socialMediaMinutes: 45, totalSpending: 220, completionRate: 92 },
];

export const mockRecommendations = [
  {
    id: 'rec-1',
    title: 'Protect Your Deep Work Block',
    message: 'Your coding output surges on days you start before 11:00 AM. Shift your 90-minute project session ahead of entertainment.',
    priority: 'high',
    category: 'Productivity',
    action: 'Schedule in Daily Plan',
    linkedGoal: 'Build Full-Stack LifeOS',
  },
  {
    id: 'rec-2',
    title: 'Cap Late Evening Screen Time',
    message: 'Gaming past 10:30 PM correlates with 45 minutes less REM sleep. Try a 30-minute wind-down buffer.',
    priority: 'medium',
    category: 'Health',
    action: 'View Sleep Analysis',
    linkedGoal: 'Consistent Sleep Routine',
  },
  {
    id: 'rec-3',
    title: 'Milestone Momentum in DSA',
    message: 'You have logged 5 consecutive days of problem solving. You are only 3 practice sets away from unlocking the "Algorithm Maestro" badge.',
    priority: 'medium',
    category: 'Study',
    action: 'Practice Now',
    linkedGoal: 'Master Data Structures',
  },
];

export const mockGoals = [
  {
    id: 'goal-1',
    title: 'Crack Software Placement',
    category: 'Career',
    target: 100,
    currentProgress: 76,
    deadline: '2026-12-15',
    priority: 'high',
    status: 'active',
    milestones: [
      { id: 'm1', text: 'Complete System Design fundamentals', completed: true },
      { id: 'm2', text: 'Solve 150 LeetCode problems', completed: true },
      { id: 'm3', text: 'Build production fullstack capstone', completed: false },
      { id: 'm4', text: 'Conduct 5 mock technical interviews', completed: false },
    ],
  },
  {
    id: 'goal-2',
    title: 'Learn Advanced DSA',
    category: 'Study',
    target: 100,
    currentProgress: 68,
    deadline: '2026-11-30',
    priority: 'high',
    status: 'active',
    milestones: [
      { id: 'm5', text: 'Arrays & Two Pointers mastery', completed: true },
      { id: 'm6', text: 'Trees & Graph algorithms', completed: true },
      { id: 'm7', text: 'Dynamic Programming patterns', completed: false },
    ],
  },
  {
    id: 'goal-3',
    title: 'Physical Vitality & Strength',
    category: 'Health',
    target: 100,
    currentProgress: 54,
    deadline: '2026-10-31',
    priority: 'medium',
    status: 'active',
    milestones: [
      { id: 'm8', text: 'Workout 4x per week for 1 month', completed: true },
      { id: 'm9', text: 'Average 2.5L water daily', completed: false },
      { id: 'm10', text: 'Hit 8h sleep 5 nights a week', completed: false },
    ],
  },
  {
    id: 'goal-4',
    title: 'Emergency Fund Savings',
    category: 'Finance',
    target: 100,
    currentProgress: 85,
    deadline: '2026-12-01',
    priority: 'high',
    status: 'active',
    milestones: [
      { id: 'm11', text: 'Cap weekly dining spending', completed: true },
      { id: 'm12', text: 'Automate weekly deposit', completed: true },
    ],
  },
];

export const mockDailyPlan = [
  { id: 'dp-1', time: '07:30 - 08:30', title: 'Morning Hydration & Calisthenics', category: 'Health', completed: true },
  { id: 'dp-2', time: '09:00 - 11:30', title: 'Deep Work: Core Engineering & Architecture', category: 'Coding', completed: true },
  { id: 'dp-3', time: '12:00 - 13:00', title: 'Clean Lunch & 20-min Walk in Sun', category: 'Health', completed: true },
  { id: 'dp-4', time: '14:00 - 16:30', title: 'DSA Practice: Graphs & Shortest Path', category: 'Study', completed: false },
  { id: 'dp-5', time: '17:00 - 18:30', title: 'College Project Collaboration & Review', category: 'Career', completed: false },
  { id: 'dp-6', time: '19:30 - 20:30', title: 'Dinner & Leisure Break', category: 'Leisure', completed: false },
  { id: 'dp-7', time: '21:00 - 22:00', title: 'Day Log Review, Reading & Wind Down', category: 'Reflection', completed: false },
];

export const mockAchievements = [
  { id: 'ach-1', title: '7-Day Prime Streak', icon: '🔥', description: 'Logged daily metrics without interruption for a full week.', rarity: 'Gold', progress: 100, unlocked: true },
  { id: 'ach-2', title: 'Deep Work Centurion', icon: '⚡', description: 'Accumulated over 100 hours of focused coding sessions.', rarity: 'Diamond', progress: 100, unlocked: true },
  { id: 'ach-3', title: 'Score Maestro', icon: '🏆', description: 'Attained an overall Life Score rating above 85.', rarity: 'Diamond', progress: 78, unlocked: false },
  { id: 'ach-4', title: 'Iron Discipline', icon: '🛡️', description: 'Kept digital entertainment under 60 minutes for 5 straight days.', rarity: 'Silver', progress: 60, unlocked: false },
  { id: 'ach-5', title: 'Hydration Guardian', icon: '💧', description: 'Drank at least 2.5L water every day this week.', rarity: 'Bronze', progress: 100, unlocked: true },
  { id: 'ach-6', title: 'Goal Crusher', icon: '🎯', description: 'Fully completed 5 milestone objectives.', rarity: 'Silver', progress: 80, unlocked: false },
  { id: 'ach-7', title: 'Zenith Sleep Pattern', icon: '🌙', description: 'Maintained 8+ hours of sleep for 7 consecutive days.', rarity: 'Gold', progress: 71, unlocked: false },
  { id: 'ach-8', title: 'Architect of Reality', icon: '🌌', description: 'Secret Easter Egg: Discovered the hidden control sequence.', rarity: 'Legendary', progress: 0, unlocked: false },
];

export const mockFutureSimulation = {
  currentBehavior: {
    study: '2.5h / day',
    coding: '2.2h / day',
    gaming: '1.8h / day',
    sleep: '6.9h / day',
    spending: '₹420 / day',
  },
  in30Days: {
    studyProgress: '+14%',
    codingProgress: '+11%',
    lifeScore: '78 → 72',
    message: 'If current gaming and inconsistent sleep trends persist, energy reserves and placement velocity will plateau.',
    outcomes: [
      { text: 'Burnout risk elevates after consecutive 6h sleep nights', type: 'warning' },
      { text: 'DSA retention slows without protected revision slots', type: 'warning' },
    ],
  },
  in90Days: {
    placementReadiness: 'Moderate',
    codingConsistency: 'Improving',
    sleepConsistency: 'Needs Attention',
    lifeScore: '78 → 66',
    message: 'Gradual erosion of momentum due to screen fatigue.',
  },
  alternativeScenario: {
    changes: [
      'Gaming: 1.8h → 0.8h/day (-60m)',
      'Deep Work & Study: 2.5h → 3.5h/day (+60m)',
      'Sleep: 6.9h → 8.0h/day (+65m)',
    ],
    lifeScore: '78 → 89 (+11 pts)',
    codingProgress: '+38%',
    studyProgress: '+42%',
    message: 'Simulated trajectory with optimal habits reveals extraordinary compound returns on placement readiness and mental clarity.',
    outcomes: [
      { text: 'Top 5% placement readiness within 90 days', type: 'success' },
      { text: 'Consistent waking energy and peak cognitive focus', type: 'success' },
      { text: 'Saving ₹3,200/mo by cutting impulse late-night orders', type: 'success' },
    ],
  },
};
