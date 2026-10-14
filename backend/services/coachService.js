const number = (value) => Number.isFinite(Number(value)) ? Number(value) : null;

const average = (logs, key) => {
  const values = logs.map((log) => number(log[key])).filter((value) => value !== null);
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;
};

const completedRate = (logs) => {
  const values = logs
    .map((log) => {
      const planned = number(log.tasksPlanned);
      const completed = number(log.tasksCompleted);
      return planned && completed !== null ? (completed / planned) * 100 : null;
    })
    .filter((value) => value !== null);
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;
};

const format = (value, suffix = '') => `${Math.round(value * 10) / 10}${suffix}`;

export const buildCoachContext = ({ logs = [], goals = [], recommendations = [], user = {} }) => ({
  targets: {
    studyHours: number(user.dailyStudyTarget),
    codingHours: number(user.codingTarget),
    sleepHours: number(user.sleepTarget),
    workoutMinutes: number(user.workoutTarget),
  },
  recentLogs: logs.slice(0, 30).map((log) => ({
    date: log.date,
    studyHours: number(log.studyHours),
    codingHours: number(log.codingHours),
    sleepHours: number(log.sleepHours),
    workoutMinutes: number(log.workoutMinutes),
    gamingMinutes: number(log.gamingMinutes),
    tasksPlanned: number(log.tasksPlanned),
    tasksCompleted: number(log.tasksCompleted),
    lifeScore: number(log.lifeScore),
  })),
  goals: goals.map((goal) => ({
    title: goal.title,
    category: goal.category,
    priority: goal.priority,
    currentProgress: number(goal.currentProgress),
    target: number(goal.target),
    status: goal.status,
    deadline: goal.deadline,
  })),
  recommendations,
});

export const answerCoachQuestion = (question, context) => {
  const normalizedQuestion = question.trim().toLowerCase();
  const logs = context.recentLogs || [];

  if (logs.length === 0) {
    return 'I do not have enough history yet. Log a few daily entries and ask me again so I can use your actual patterns.';
  }

  if (normalizedQuestion.includes('goal') || normalizedQuestion.includes('focus')) {
    if (!context.goals?.length) return 'I do not have any saved goals to compare. Add a goal first, then I can help prioritize it.';
    const activeGoals = context.goals.filter((goal) => goal.status !== 'completed');
    if (!activeGoals.length) return 'Your saved goals are marked complete. Add or reactivate a goal to choose the next focus.';
    const nextGoal = [...activeGoals].sort((a, b) => {
      const priority = { high: 0, medium: 1, low: 2 };
      return (priority[a.priority] ?? 1) - (priority[b.priority] ?? 1)
        || ((a.currentProgress ?? 0) / Math.max(a.target ?? 1, 1)) - ((b.currentProgress ?? 0) / Math.max(b.target ?? 1, 1));
    })[0];
    return `Focus next on "${nextGoal.title}". It is an active ${nextGoal.priority || 'medium'}-priority goal at ${format((nextGoal.currentProgress / Math.max(nextGoal.target, 1)) * 100)}% progress.`;
  }

  if (normalizedQuestion.includes('coding')) {
    if (logs.length < 2) return 'I only have one coding entry, so I cannot assess consistency yet. Log more days to establish a reliable pattern.';
    const codingValues = logs.map((log) => log.codingHours).filter((value) => value !== null);
    const codingDays = codingValues.filter((value) => value > 0).length;
    const averageCoding = average(logs, 'codingHours');
    return `Across ${logs.length} recent logged days, you coded on ${codingDays} day${codingDays === 1 ? '' : 's'} and averaged ${format(averageCoding || 0, 'h')} per logged day.`;
  }

  if (normalizedQuestion.includes('productivity') || normalizedQuestion.includes('low')) {
    if (logs.length < 2) return 'I need at least two daily logs to compare productivity. Log more days and I can identify a supported pattern.';
    const rate = completedRate(logs);
    const study = average(logs, 'studyHours');
    const gaming = average(logs, 'gamingMinutes');
    const factors = [];
    if (rate !== null) factors.push(`tasks completed averaged ${format(rate, '%')}`);
    if (study !== null && context.targets.studyHours !== null && study < context.targets.studyHours) factors.push(`study averaged ${format(study, 'h')} against your ${format(context.targets.studyHours, 'h')} target`);
    if (gaming !== null) factors.push(`gaming averaged ${format(gaming, ' min')}`);
    return factors.length
      ? `Based on your ${logs.length} recent logs, ${factors.join('; ')}. These are the measured patterns I can point to; I cannot attribute productivity to anything else without more data.`
      : 'Your recent logs do not contain enough task, study, or gaming measurements to explain productivity reliably.';
  }

  if (normalizedQuestion.includes('sleep')) {
    const sleep = average(logs, 'sleepHours');
    return sleep === null
      ? 'Your recent logs do not contain sleep measurements, so I cannot assess a sleep trend yet.'
      : `Your recent logs average ${format(sleep, 'h')} of sleep${context.targets.sleepHours !== null ? ` against your ${format(context.targets.sleepHours, 'h')} target` : ''}.`;
  }

  return 'I can answer questions about your recent productivity, coding consistency, sleep measurements, and saved goals. Ask about one of those areas and I will use only your logged data.';
};
