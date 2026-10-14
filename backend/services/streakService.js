const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const parseDate = (date) => {
  if (!DATE_PATTERN.test(date)) return null;
  const parsed = new Date(`${date}T00:00:00.000Z`);
  return Number.isNaN(parsed.getTime()) || formatDate(parsed) !== date ? null : parsed;
};

const formatDate = (date) => date.toISOString().slice(0, 10);

const shiftDate = (date, days) => {
  const shifted = new Date(date);
  shifted.setUTCDate(shifted.getUTCDate() + days);
  return formatDate(shifted);
};

export const getCurrentDate = () => formatDate(new Date());

export const calculateStreaks = (logs, today = getCurrentDate()) => {
  const uniqueDates = [...new Set(
    (logs || [])
      .map((log) => (typeof log === 'string' ? log : log.date))
      .filter((date) => parseDate(date))
  )].sort();

  if (uniqueDates.length === 0) {
    return { currentStreak: 0, longestStreak: 0 };
  }

  let longestStreak = 1;
  let runLength = 1;
  for (let index = 1; index < uniqueDates.length; index += 1) {
    runLength = uniqueDates[index] === shiftDate(uniqueDates[index - 1], 1) ? runLength + 1 : 1;
    longestStreak = Math.max(longestStreak, runLength);
  }

  const todayDate = parseDate(today) ? today : getCurrentDate();
  const anchorDate = uniqueDates.includes(todayDate) ? todayDate : shiftDate(todayDate, -1);
  let currentStreak = 0;
  let expectedDate = anchorDate;

  while (uniqueDates.includes(expectedDate)) {
    currentStreak += 1;
    expectedDate = shiftDate(expectedDate, -1);
  }

  return { currentStreak, longestStreak };
};
