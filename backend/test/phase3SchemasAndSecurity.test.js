import test from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';

// Models
import User from '../models/User.js';
import StudySession from '../models/StudySession.js';
import CodingSession from '../models/CodingSession.js';
import SleepRecord from '../models/SleepRecord.js';
import Expense from '../models/Expense.js';
import ScreenTimeRecord from '../models/ScreenTimeRecord.js';
import WorkoutRecord from '../models/WorkoutRecord.js';
import Habit from '../models/Habit.js';
import Goal from '../models/Goal.js';
import Activity from '../models/Activity.js';
import AIConversation from '../models/AIConversation.js';
import PersonalNote from '../models/PersonalNote.js';
import DailyScore from '../models/DailyScore.js';

// Middlewares
import { protect } from '../middleware/auth.js';
import { errorHandler } from '../middleware/errorHandler.js';
import {
  validateRegister,
  validateLogin,
  validateStudySession,
  validateCodingSession,
  validateSleepRecord,
  validateExpense,
  validateScreenTime,
  validateWorkout,
  validateHabit,
  validateGoal,
} from '../middleware/validator.js';

// Demo State
import { demoState } from '../utils/demoData.js';

const mockRes = () => {
  const res = {
    statusCode: 200,
    body: null,
    status(code) {
      res.statusCode = code;
      return res;
    },
    json(payload) {
      res.body = payload;
      return res;
    },
  };
  return res;
};

test('Phase 3: All 13 Mongoose models export valid Mongoose model constructors', () => {
  const models = [
    User,
    StudySession,
    CodingSession,
    SleepRecord,
    Expense,
    ScreenTimeRecord,
    WorkoutRecord,
    Habit,
    Goal,
    Activity,
    AIConversation,
    PersonalNote,
    DailyScore,
  ];

  for (const model of models) {
    assert.ok(model, 'Model should exist');
    assert.ok(typeof model === 'function', 'Model constructor should be a function');
    assert.ok(model.schema, 'Model should have an attached schema');
  }
});

test('Phase 3: Schema validation rules on CodingSession, Expense, and SleepRecord', () => {
  const invalidCoding = new CodingSession({
    userId: 'user-demo-1',
    date: '2026-10-01',
    // missing language and durationMinutes
  });
  const codingError = invalidCoding.validateSync();
  assert.ok(codingError.errors.language, 'Should require language');
  assert.ok(codingError.errors.durationMinutes, 'Should require durationMinutes');

  const invalidExpense = new Expense({
    userId: 'user-demo-1',
    date: '2026-10-01',
    amount: -10,
    category: 'InvalidCategory',
  });
  const expenseError = invalidExpense.validateSync();
  assert.ok(expenseError.errors.amount, 'Should require positive amount');
  assert.ok(expenseError.errors.category, 'Should validate enum category');
  assert.ok(expenseError.errors.description, 'Should require description');

  const validSleep = new SleepRecord({
    userId: 'user-demo-1',
    date: '2026-10-01',
    bedTime: '23:00',
    wakeTime: '07:00',
    durationHours: 8,
    quality: 8,
  });
  assert.equal(validSleep.validateSync(), undefined, 'Valid sleep record passes validation');
});

test('Phase 3: Validator middleware catches missing or invalid payload fields', () => {
  // Test validateRegister
  const badRegisterReq = { body: { name: 'A', email: 'not-an-email', password: '123' } };
  const registerRes = mockRes();
  let nextCalled = false;
  validateRegister(badRegisterReq, registerRes, () => { nextCalled = true; });

  assert.equal(registerRes.statusCode, 400);
  assert.equal(registerRes.body.success, false);
  assert.equal(registerRes.body.errors.length, 3);
  assert.equal(nextCalled, false);

  // Test valid register
  const goodRegisterReq = { body: { name: 'Aarav Mehta', email: 'aarav@lifeos.ai', password: 'securepassword123' } };
  const goodRegisterRes = mockRes();
  let goodNextCalled = false;
  validateRegister(goodRegisterReq, goodRegisterRes, () => { goodNextCalled = true; });
  assert.equal(goodNextCalled, true);

  // Test validateLogin
  const badLoginReq = { body: { email: '', password: '' } };
  const loginRes = mockRes();
  validateLogin(badLoginReq, loginRes, () => {});
  assert.equal(loginRes.statusCode, 400);

  // Test validateStudySession
  const badStudyReq = { body: { date: 'invalid-date', subject: '', durationMinutes: 0 } };
  const studyRes = mockRes();
  validateStudySession(badStudyReq, studyRes, () => {});
  assert.equal(studyRes.statusCode, 400);
  assert.equal(studyRes.body.errors.length, 3);

  // Test validateExpense
  const badExpenseReq = { body: { date: '2026-10-01', amount: -5, category: 'Unknown', description: '' } };
  const expRes = mockRes();
  validateExpense(badExpenseReq, expRes, () => {});
  assert.equal(expRes.statusCode, 400);

  // Test validateHabit
  const badHabitReq = { body: { name: '', frequency: 'monthly' } };
  const habitRes = mockRes();
  validateHabit(badHabitReq, habitRes, () => {});
  assert.equal(habitRes.statusCode, 400);
});

test('Phase 3: Error handler formats ValidationError, CastError, DuplicateKey, and JWT errors', () => {
  // 1. ValidationError
  const validationErr = {
    name: 'ValidationError',
    errors: {
      subject: { message: 'Subject is required.' },
      duration: { message: 'Duration must be positive.' },
    },
  };
  const valRes = mockRes();
  errorHandler(validationErr, {}, valRes, () => {});
  assert.equal(valRes.statusCode, 400);
  assert.equal(valRes.body.success, false);
  assert.equal(valRes.body.errors.length, 2);

  // 2. CastError
  const castErr = { name: 'CastError', path: '_id' };
  const castRes = mockRes();
  errorHandler(castErr, {}, castRes, () => {});
  assert.equal(castRes.statusCode, 400);
  assert.match(valRes.body.message, /Validation failed/);

  // 3. Duplicate Key (11000)
  const dupErr = { code: 11000, keyValue: { email: 'test@lifeos.ai' } };
  const dupRes = mockRes();
  errorHandler(dupErr, {}, dupRes, () => {});
  assert.equal(dupRes.statusCode, 409);
  assert.match(dupRes.body.message, /Duplicate field value entered/);

  // 4. JWT Error
  const jwtErr = { name: 'JsonWebTokenError' };
  const jwtRes = mockRes();
  errorHandler(jwtErr, {}, jwtRes, () => {});
  assert.equal(jwtRes.statusCode, 401);
  assert.equal(jwtRes.body.message, 'Invalid authorization token.');
});

test('Phase 3: Auth middleware enforces token verification and user isolation', () => {
  // Missing header
  const reqNoAuth = { headers: {} };
  const resNoAuth = mockRes();
  protect(reqNoAuth, resNoAuth, () => {});
  assert.equal(resNoAuth.statusCode, 401);

  // Demo token
  const reqDemo = { headers: { authorization: 'Bearer demo-jwt-token-active' } };
  const resDemo = mockRes();
  let demoCalled = false;
  protect(reqDemo, resDemo, () => { demoCalled = true; });
  assert.equal(demoCalled, true);
  assert.equal(reqDemo.user.id, 'user-demo-1');

  // Valid real JWT
  const token = jwt.sign({ id: 'user-real-999', email: 'real@lifeos.ai' }, process.env.JWT_SECRET || 'demo-secret');
  const reqReal = { headers: { authorization: `Bearer ${token}` } };
  const resReal = mockRes();
  let realCalled = false;
  protect(reqReal, resReal, () => { realCalled = true; });
  assert.equal(realCalled, true);
  assert.equal(reqReal.user.id, 'user-real-999');

  // Invalid JWT
  const reqBadToken = { headers: { authorization: 'Bearer fake-bad-token' } };
  const resBadToken = mockRes();
  protect(reqBadToken, resBadToken, () => {});
  assert.equal(resBadToken.statusCode, 401);
});

test('Phase 3: Demo state supports all domain collections for offline resilience', () => {
  const expectedCollections = [
    'users',
    'goals',
    'logs',
    'studySessions',
    'codingSessions',
    'sleepRecords',
    'expenses',
    'screenTimeRecords',
    'workouts',
    'habits',
    'activities',
    'conversations',
    'notes',
    'dailyScores',
  ];

  for (const collection of expectedCollections) {
    assert.ok(Array.isArray(demoState[collection]), `demoState.${collection} must be an array`);
    assert.ok(demoState[collection].length > 0, `demoState.${collection} should contain initial seed items`);
  }

  // Ensure user targets and weights are present in demo user
  const user = demoState.users[0];
  assert.equal(user.id, 'user-demo-1');
  assert.ok(user.weights, 'User weights should be defined');
  assert.ok(user.preferences, 'User preferences should be defined');
  assert.equal(typeof user.screenTimeLimit, 'number');
  assert.equal(typeof user.xp, 'number');
  assert.equal(typeof user.level, 'number');
});

