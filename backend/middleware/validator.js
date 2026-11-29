/**
 * LifeOS AI Input Validation & Sanitization Middleware
 */

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Higher-order middleware runner that accumulates field validation errors
 */
const validateWith = (validatorFn) => (req, res, next) => {
  const errors = [];
  validatorFn(req, errors);

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
    });
  }
  next();
};

export const validateRegister = validateWith((req, errors) => {
  const { name, email, password } = req.body || {};

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    errors.push({ field: 'name', message: 'Name must be at least 2 characters long.' });
  }

  if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    errors.push({ field: 'email', message: 'A valid email address is required.' });
  }

  if (!password || typeof password !== 'string' || password.length < 6) {
    errors.push({ field: 'password', message: 'Password must be at least 6 characters long.' });
  }
});

export const validateLogin = validateWith((req, errors) => {
  const { email, password } = req.body || {};

  if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    errors.push({ field: 'email', message: 'A valid email address is required.' });
  }

  if (!password || typeof password !== 'string' || !password) {
    errors.push({ field: 'password', message: 'Password is required.' });
  }
});

export const validateStudySession = validateWith((req, errors) => {
  const { date, subject, durationMinutes } = req.body || {};

  if (!date || !DATE_REGEX.test(String(date).trim())) {
    errors.push({ field: 'date', message: 'Date must be in YYYY-MM-DD format.' });
  }

  if (!subject || typeof subject !== 'string' || subject.trim().length === 0) {
    errors.push({ field: 'subject', message: 'Subject is required.' });
  }

  if (durationMinutes === undefined || typeof durationMinutes !== 'number' || durationMinutes < 1) {
    errors.push({ field: 'durationMinutes', message: 'Duration must be at least 1 minute.' });
  }
});

export const validateCodingSession = validateWith((req, errors) => {
  const { date, language, durationMinutes, difficulty } = req.body || {};

  if (!date || !DATE_REGEX.test(String(date).trim())) {
    errors.push({ field: 'date', message: 'Date must be in YYYY-MM-DD format.' });
  }

  if (!language || typeof language !== 'string' || language.trim().length === 0) {
    errors.push({ field: 'language', message: 'Programming language is required.' });
  }

  if (durationMinutes === undefined || typeof durationMinutes !== 'number' || durationMinutes < 1) {
    errors.push({ field: 'durationMinutes', message: 'Duration must be at least 1 minute.' });
  }

  if (difficulty && !['Easy', 'Medium', 'Hard', 'Mixed'].includes(difficulty)) {
    errors.push({ field: 'difficulty', message: 'Difficulty must be Easy, Medium, Hard, or Mixed.' });
  }
});

export const validateSleepRecord = validateWith((req, errors) => {
  const { date, bedTime, wakeTime, durationHours, quality } = req.body || {};

  if (!date || !DATE_REGEX.test(String(date).trim())) {
    errors.push({ field: 'date', message: 'Date must be in YYYY-MM-DD format.' });
  }

  if (!bedTime || typeof bedTime !== 'string') {
    errors.push({ field: 'bedTime', message: 'Bed time is required.' });
  }

  if (!wakeTime || typeof wakeTime !== 'string') {
    errors.push({ field: 'wakeTime', message: 'Wake time is required.' });
  }

  if (durationHours === undefined || typeof durationHours !== 'number' || durationHours < 0 || durationHours > 24) {
    errors.push({ field: 'durationHours', message: 'Duration must be between 0 and 24 hours.' });
  }

  if (quality !== undefined && (typeof quality !== 'number' || quality < 1 || quality > 10)) {
    errors.push({ field: 'quality', message: 'Quality must be between 1 and 10.' });
  }
});

export const validateExpense = validateWith((req, errors) => {
  const { date, amount, category, description } = req.body || {};

  if (!date || !DATE_REGEX.test(String(date).trim())) {
    errors.push({ field: 'date', message: 'Date must be in YYYY-MM-DD format.' });
  }

  if (amount === undefined || typeof amount !== 'number' || amount <= 0) {
    errors.push({ field: 'amount', message: 'Amount must be greater than 0.' });
  }

  const validCategories = ['Food', 'Shopping', 'Transport', 'Bills', 'Entertainment', 'Health', 'Education', 'Other'];
  if (!category || !validCategories.includes(category)) {
    errors.push({ field: 'category', message: `Category must be one of: ${validCategories.join(', ')}.` });
  }

  if (!description || typeof description !== 'string' || description.trim().length === 0) {
    errors.push({ field: 'description', message: 'Description is required.' });
  }
});

export const validateScreenTime = validateWith((req, errors) => {
  const { date, totalMinutes, productiveMinutes, unproductiveMinutes } = req.body || {};

  if (!date || !DATE_REGEX.test(String(date).trim())) {
    errors.push({ field: 'date', message: 'Date must be in YYYY-MM-DD format.' });
  }

  if (totalMinutes !== undefined && (typeof totalMinutes !== 'number' || totalMinutes < 0)) {
    errors.push({ field: 'totalMinutes', message: 'Total minutes must be a non-negative number.' });
  }

  if (productiveMinutes !== undefined && (typeof productiveMinutes !== 'number' || productiveMinutes < 0)) {
    errors.push({ field: 'productiveMinutes', message: 'Productive minutes must be a non-negative number.' });
  }

  if (unproductiveMinutes !== undefined && (typeof unproductiveMinutes !== 'number' || unproductiveMinutes < 0)) {
    errors.push({ field: 'unproductiveMinutes', message: 'Unproductive minutes must be a non-negative number.' });
  }
});

export const validateWorkout = validateWith((req, errors) => {
  const { date, type, durationMinutes } = req.body || {};

  if (!date || !DATE_REGEX.test(String(date).trim())) {
    errors.push({ field: 'date', message: 'Date must be in YYYY-MM-DD format.' });
  }

  const validTypes = ['Gym', 'Running', 'Walking', 'Yoga', 'HIIT', 'Cycling', 'Swimming', 'Sports', 'Other'];
  if (!type || !validTypes.includes(type)) {
    errors.push({ field: 'type', message: `Type must be one of: ${validTypes.join(', ')}.` });
  }

  if (durationMinutes === undefined || typeof durationMinutes !== 'number' || durationMinutes < 1) {
    errors.push({ field: 'durationMinutes', message: 'Duration must be at least 1 minute.' });
  }
});

export const validateHabit = validateWith((req, errors) => {
  const { name, frequency, targetDaysPerWeek } = req.body || {};

  if (!name || typeof name !== 'string' || name.trim().length === 0) {
    errors.push({ field: 'name', message: 'Habit name is required.' });
  }

  if (frequency && !['daily', 'weekly'].includes(frequency)) {
    errors.push({ field: 'frequency', message: 'Frequency must be daily or weekly.' });
  }

  if (targetDaysPerWeek !== undefined && (typeof targetDaysPerWeek !== 'number' || targetDaysPerWeek < 1 || targetDaysPerWeek > 7)) {
    errors.push({ field: 'targetDaysPerWeek', message: 'Target days per week must be between 1 and 7.' });
  }
});

export const validateGoal = validateWith((req, errors) => {
  const { title, target, priority, status } = req.body || {};

  if (!title || typeof title !== 'string' || title.trim().length === 0) {
    errors.push({ field: 'title', message: 'Goal title is required.' });
  }

  if (target !== undefined && (typeof target !== 'number' || target <= 0)) {
    errors.push({ field: 'target', message: 'Target must be a positive number.' });
  }

  if (priority && !['low', 'medium', 'high'].includes(priority)) {
    errors.push({ field: 'priority', message: 'Priority must be low, medium, or high.' });
  }

  if (status && !['active', 'completed', 'paused'].includes(status)) {
    errors.push({ field: 'status', message: 'Status must be active, completed, or paused.' });
  }
});

