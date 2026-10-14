const headers = [
  ['date', 'Date'],
  ['studyHours', 'Study Hours'],
  ['codingHours', 'Coding Hours'],
  ['sleepHours', 'Sleep Hours'],
  ['workoutMinutes', 'Workout Minutes'],
  ['gamingMinutes', 'Gaming Minutes'],
  ['socialMediaMinutes', 'Social Media Minutes'],
  ['youtubeMinutes', 'YouTube Minutes'],
  ['totalSpending', 'Total Spending'],
  ['foodSpending', 'Food Spending'],
  ['shoppingSpending', 'Shopping Spending'],
  ['otherSpending', 'Other Spending'],
  ['lifeScore', 'Life Score'],
];

const escapeCsvValue = (value) => {
  const text = value === null || value === undefined ? '' : String(value);
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

const isDate = (value) => /^\d{4}-\d{2}-\d{2}$/.test(value);

export const getExportableLogs = (logs, userId, fromDate = '', toDate = '') => {
  if ((fromDate && !isDate(fromDate)) || (toDate && !isDate(toDate))) {
    throw new Error('Use valid dates in YYYY-MM-DD format.');
  }
  if (fromDate && toDate && fromDate > toDate) {
    throw new Error('The start date must be on or before the end date.');
  }

  return (logs || [])
    .filter((log) => log.userId === userId)
    .filter((log) => !fromDate || log.date >= fromDate)
    .filter((log) => !toDate || log.date <= toDate)
    .sort((a, b) => a.date.localeCompare(b.date));
};

export const dailyLogsToCsv = (logs) => [
  headers.map(([, label]) => label).join(','),
  ...(logs || []).map((log) => headers.map(([key]) => escapeCsvValue(log[key])).join(',')),
].join('\r\n');

export const downloadCsv = (csv, filename) => {
  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
};
