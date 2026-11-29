const number = (value) => (Number.isFinite(Number(value)) ? Number(value) : null);

const average = (logs, key) => {
  const values = logs.map((log) => number(log[key])).filter((v) => v !== null);
  return values.length ? values.reduce((s, v) => s + v, 0) / values.length : null;
};

const completedRate = (logs) => {
  const values = logs
    .map((log) => {
      const planned = number(log.tasksPlanned);
      const completed = number(log.tasksCompleted);
      return planned && completed !== null ? (completed / planned) * 100 : null;
    })
    .filter((v) => v !== null);
  return values.length ? values.reduce((s, v) => s + v, 0) / values.length : null;
};

const format = (value, suffix = '') => `${Math.round(value * 10) / 10}${suffix}`;

const trendDirection = (logs, key) => {
  if (logs.length < 4) return null;
  const half = Math.floor(logs.length / 2);
  const recent = logs.slice(0, half);
  const older = logs.slice(half);
  const recentAvg = average(recent, key);
  const olderAvg = average(older, key);
  if (recentAvg === null || olderAvg === null || olderAvg === 0) return null;
  const pct = ((recentAvg - olderAvg) / olderAvg) * 100;
  return { direction: pct > 2 ? 'up' : pct < -2 ? 'down' : 'stable', pct: Math.abs(pct) };
};

export const buildCoachContext = ({
  logs = [],
  goals = [],
  recommendations = [],
  user = {},
  domainStats = {},
  ragMemories = [],
}) => ({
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
    notes: log.notes || '',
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
  domainStats,
  ragMemories,
  recommendations,
});

export const answerCoachQuestion = (question, context) => {
  const q = question.trim().toLowerCase();
  const logs = context.recentLogs || [];
  const ds = context.domainStats || {};
  const memories = context.ragMemories || [];

  if (logs.length === 0 && Object.keys(ds).length === 0 && memories.length === 0) {
    return 'I do not have enough history yet. Log a few daily entries and ask me again so I can use your actual patterns.';
  }

  // 1. Goal / Focus Priority (exact backwards-compatible signature)
  if (q.includes('goal') || q.includes('focus')) {
    if (!context.goals?.length) {
      return 'I do not have any saved goals to compare. Add a goal first, then I can help prioritize it.';
    }
    const activeGoals = context.goals.filter((goal) => goal.status !== 'completed');
    if (!activeGoals.length) {
      return 'Your saved goals are marked complete. Add or reactivate a goal to choose the next focus.';
    }
    const nextGoal = [...activeGoals].sort((a, b) => {
      const priority = { high: 0, medium: 1, low: 2 };
      return (
        (priority[a.priority] ?? 1) - (priority[b.priority] ?? 1) ||
        (a.currentProgress ?? 0) / Math.max(a.target ?? 1, 1) -
          (b.currentProgress ?? 0) / Math.max(b.target ?? 1, 1)
      );
    })[0];
    return `Focus next on "${nextGoal.title}". It is an active ${nextGoal.priority || 'medium'}-priority goal at ${format(
      (nextGoal.currentProgress / Math.max(nextGoal.target, 1)) * 100
    )}% progress.`;
  }

  // 2. Coding & DSA velocity
  if (q.includes('coding') || q.includes('dsa') || q.includes('programming')) {
    if (logs.length < 2) {
      return 'I only have one coding entry, so I cannot assess consistency yet. Log more days to establish a reliable pattern.';
    }
    const codingValues = logs.map((log) => log.codingHours).filter((value) => value !== null);
    const codingDays = codingValues.filter((value) => value > 0).length;
    const averageCoding = average(logs, 'codingHours');
    let response = `Across ${logs.length} recent logged days, you coded on ${codingDays} day${
      codingDays === 1 ? '' : 's'
    } and averaged ${format(averageCoding || 0, 'h')} per logged day.`;
    if (ds.coding?.totalProblems) {
      response += ` Domain tracker shows ${ds.coding.totalProblems} DSA problems solved.`;
    }
    return response;
  }

  // 3. Productivity & Bottlenecks
  if (q.includes('productivity') || q.includes('low') || q.includes('wasting') || q.includes('bottleneck')) {
    if (logs.length < 2) {
      return 'I need at least two daily logs to compare productivity. Log more days and I can identify a supported pattern.';
    }
    const rate = completedRate(logs);
    const study = average(logs, 'studyHours');
    const gaming = average(logs, 'gamingMinutes');
    const factors = [];
    if (rate !== null) factors.push(`tasks completed averaged ${format(rate, '%')}`);
    if (study !== null && context.targets.studyHours !== null && study < context.targets.studyHours) {
      factors.push(`study averaged ${format(study, 'h')} against your ${format(context.targets.studyHours, 'h')} target`);
    }
    if (gaming !== null) factors.push(`gaming averaged ${format(gaming, ' min')}`);
    return factors.length
      ? `Based on your ${logs.length} recent logs, ${factors.join('; ')}. These are the measured patterns I can point to; I cannot attribute productivity to anything else without more data.`
      : 'Your recent logs do not contain enough task, study, or gaming measurements to explain productivity reliably.';
  }

  // 4. Sleep & Circadian rest
  if (q.includes('sleep') || q.includes('rest') || q.includes('circadian') || q.includes('wake')) {
    const sleep = average(logs, 'sleepHours');
    if (sleep === null) {
      return 'Your recent logs do not contain sleep measurements, so I cannot assess a sleep trend yet.';
    }
    let response = `Your recent logs average ${format(sleep, 'h')} of sleep${
      context.targets.sleepHours !== null ? ` against your ${format(context.targets.sleepHours, 'h')} target` : ''
    }.`;
    if (ds.sleep?.sleepDebt !== undefined) {
      response += ` Accumulated sleep debt: ${format(ds.sleep.sleepDebt, 'h')}.`;
    }
    return response;
  }

  // 5. Memory / Note retrieval (RAG)
  if (q.includes('note') || q.includes('remember') || q.includes('journal') || q.includes('wrote') || q.includes('memory')) {
    if (memories.length > 0) {
      const topMemory = memories[0];
      return `From your personal memory index (${topMemory.source}): "${topMemory.title ? topMemory.title + ' - ' : ''}${topMemory.content}". Logged on ${topMemory.date || 'recent record'}.`;
    }
  }

  // 6. Weekly review
  if (q.includes('week') || q.includes('review') || q.includes('summary')) {
    const weekLogs = logs.slice(0, 7);
    if (weekLogs.length === 0) {
      return 'No data logged in the last 7 days. Start logging your activities to see a weekly review.';
    }
    const study = average(weekLogs, 'studyHours');
    const coding = average(weekLogs, 'codingHours');
    const sleep = average(weekLogs, 'sleepHours');
    const score = average(weekLogs, 'lifeScore');
    const rate = completedRate(weekLogs);
    const parts = [`Last ${weekLogs.length} logged day(s):`];
    if (study !== null) parts.push(`study averaged ${format(study, 'h')}/day`);
    if (coding !== null) parts.push(`coding averaged ${format(coding, 'h')}/day`);
    if (sleep !== null) parts.push(`sleep averaged ${format(sleep, 'h')}/day`);
    if (rate !== null) parts.push(`task completion rate ${format(rate, '%')}`);
    if (score !== null) parts.push(`average Life Score ${format(score)}`);
    return parts.join('; ') + '. These are measurements from your logged data only.';
  }

  // 7. Month comparison
  if (q.includes('month') || q.includes('compare') || q.includes('progress')) {
    if (logs.length < 10) {
      return `I only have ${logs.length} day(s) of data. I need at least 10 days to compare periods meaningfully.`;
    }
    const recent7 = logs.slice(0, 7);
    const older = logs.slice(7, 30);
    const fields = ['studyHours', 'codingHours', 'sleepHours', 'lifeScore'];
    const labels = { studyHours: 'study', codingHours: 'coding', sleepHours: 'sleep', lifeScore: 'Life Score' };
    const lines = [];
    for (const f of fields) {
      const r = average(recent7, f);
      const o = average(older, f);
      if (r !== null && o !== null && o > 0) {
        const pct = ((r - o) / o) * 100;
        const dir = pct > 1 ? '▲' : pct < -1 ? '▼' : '≈';
        lines.push(`${labels[f]}: ${dir} ${Math.abs(pct).toFixed(1)}% vs prior period`);
      }
    }
    return lines.length
      ? `Recent 7 days vs previous ${older.length} days — ${lines.join(', ')}. All figures from your logs.`
      : 'Insufficient matching data in both periods to compare. Keep logging daily.';
  }

  // 8. Screen time & distraction
  if (q.includes('screen') || q.includes('distract') || q.includes('social') || q.includes('gaming')) {
    const gaming = average(logs, 'gamingMinutes');
    const dsScreen = ds.screenTime;
    let response = '';
    if (gaming !== null) response += `Gaming averaged ${format(gaming, 'min')}/day across your ${logs.length} logged day(s).`;
    if (dsScreen?.avgDaily) response += ` Total screen time averaged ${format(dsScreen.avgDaily, 'min')}/day.`;
    if (dsScreen?.productiveRatio !== undefined) response += ` Productive ratio: ${format(dsScreen.productiveRatio, '%')}.`;
    return response || 'No screen time measurements in your logs.';
  }

  // 9. Expenses & financial discipline
  if (q.includes('expense') || q.includes('spend') || q.includes('money') || q.includes('budget') || q.includes('financ')) {
    const dsExpense = ds.expenses;
    if (!dsExpense?.totalAmount && !dsExpense?.avgDaily) {
      return 'No expense data found. Log your expenses in the Expenses module to get financial insights.';
    }
    let response = '';
    if (dsExpense.totalAmount) response += `Total logged spending: ₹${dsExpense.totalAmount.toFixed(0)}.`;
    if (dsExpense.avgDaily) response += ` Average: ₹${dsExpense.avgDaily.toFixed(0)}/day.`;
    if (dsExpense.topCategory) response += ` Highest category: ${dsExpense.topCategory}.`;
    return response + ' All figures from your logged expense records.';
  }

  // 10. Habits & streaks
  if (q.includes('streak') || q.includes('habit') || q.includes('consistent')) {
    const studyDays = logs.filter((l) => (l.studyHours || 0) > 0).length;
    const codingDays = logs.filter((l) => (l.codingHours || 0) > 0).length;
    const workoutDays = logs.filter((l) => (l.workoutMinutes || 0) > 0).length;
    const total = logs.length || 1;
    return `Across your ${logs.length} logged day(s): study on ${studyDays} day(s) (${Math.round(
      (studyDays / total) * 100
    )}%), coding on ${codingDays} day(s) (${Math.round((codingDays / total) * 100)}%), workouts on ${workoutDays} day(s) (${Math.round(
      (workoutDays / total) * 100
    )}%). These are measured consistency rates from your data.`;
  }

  // 11. Fitness & workouts
  if (q.includes('workout') || q.includes('exercise') || q.includes('fitness') || q.includes('health')) {
    const avg = average(logs, 'workoutMinutes');
    const dsFitness = ds.fitness;
    let response =
      avg === null
        ? 'No workout data in your daily logs.'
        : `Average workout duration: ${format(avg, 'min')}/day across ${logs.length} day(s).`;
    if (dsFitness?.totalWorkouts) response += ` Domain tracker: ${dsFitness.totalWorkouts} total sessions logged.`;
    if (context.targets.workoutMinutes && avg !== null) {
      response += ` Target: ${format(context.targets.workoutMinutes, 'min')}/day — ${
        avg >= context.targets.workoutMinutes ? 'hitting' : 'below'
      } target.`;
    }
    return response;
  }

  // 12. Life Score
  if (q.includes('score') || q.includes('life score') || q.includes('overall')) {
    const avg = average(logs, 'lifeScore');
    const trend = trendDirection(logs, 'lifeScore');
    if (avg === null) {
      return 'No Life Score data in your logs yet. Log activities across multiple categories for the score to calculate.';
    }
    return `Your average Life Score across ${logs.length} logged day(s): ${format(avg)}/100.${
      trend ? ` Trend: ${trend.direction} ${format(trend.pct, '%')} vs earlier in the period.` : ''
    }`;
  }

  // 13. Recommendations
  if (q.includes('improv') || q.includes('better') || q.includes('tip') || q.includes('recommend') || q.includes('suggest')) {
    if (!context.recommendations?.length) {
      return 'Log more activities first. Once I have your data, I will generate specific recommendations grounded in your actual patterns.';
    }
    return `Based on your logged data, top recommendations: ${context.recommendations
      .slice(0, 3)
      .map((r, i) => `${i + 1}. ${r.message || r}`)
      .join(' ')}`;
  }

  if (memories.length > 0) {
    const m = memories[0];
    return `Referencing your ${m.source} ("${m.title || 'Note'}"): ${m.content}. Ask me specifically about your weekly review, coding progress, sleep patterns, or goals for full telemetry analysis.`;
  }

  return 'I can answer questions about your recent productivity, coding consistency, sleep measurements, and saved goals. Ask about one of those areas and I will use only your logged data.';
};
