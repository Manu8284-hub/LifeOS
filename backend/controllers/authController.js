import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { demoState, createDemoUser, getDemoUserByEmail } from '../utils/demoData.js';
import User from '../models/User.js';
import { isDatabaseConnected } from '../config/db.js';

const createToken = (user) => jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET || 'demo-secret', { expiresIn: '7d' });

export const registerUser = async (req, res) => {
  const { name, email, password, age, occupation, dailyStudyTarget, codingTarget, sleepTarget, workoutTarget, financialSavingTarget, goals } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ success: false, message: 'Name, email, and password are required.' });
  }

  const existingUser = isDatabaseConnected()
    ? await User.findOne({ email: email.toLowerCase() })
    : getDemoUserByEmail(email);
  if (existingUser) {
    return res.status(409).json({ success: false, message: 'A user with that email already exists.' });
  }

  const profile = {
    name,
    email,
    password,
    age,
    occupation,
    dailyStudyTarget,
    codingTarget,
    sleepTarget,
    workoutTarget,
    financialSavingTarget,
    goals,
  };
  const newUser = isDatabaseConnected()
    ? await User.create({ ...profile, email: email.toLowerCase(), password: await bcrypt.hash(password, 10) })
    : await createDemoUser(profile);

  const token = createToken(newUser);
  return res.status(201).json({ success: true, token, user: serializeUser(newUser) });
};

export const loginUser = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required.' });
  }

  const user = isDatabaseConnected()
    ? await User.findOne({ email: email.toLowerCase() })
    : getDemoUserByEmail(email);
  if (!user) {
    return res.status(401).json({ success: false, message: 'Invalid credentials.' });
  }

  const isValid = await bcrypt.compare(password, user.password);
  if (!isValid) {
    return res.status(401).json({ success: false, message: 'Invalid credentials.' });
  }

  const token = createToken(user);
  return res.status(200).json({ success: true, token, user: serializeUser(user) });
};

export const getMe = async (req, res) => {
  const user = isDatabaseConnected()
    ? await User.findById(req.user?.id)
    : demoState.users.find((item) => item.id === req.user?.id || item.email === req.user?.email);

  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found.' });
  }

  return res.status(200).json({ success: true, user: serializeUser(user) });
};

export const updateProfile = async (req, res) => {
  const user = isDatabaseConnected()
    ? await User.findByIdAndUpdate(req.user?.id, { $set: req.body }, { new: true, runValidators: true })
    : demoState.users.find((item) => item.id === req.user?.id || item.email === req.user?.email);

  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found.' });
  }

  if (!isDatabaseConnected()) Object.assign(user, req.body);
  return res.status(200).json({ success: true, user: serializeUser(user) });
};

const serializeUser = (user) => {
  const plainUser = typeof user.toObject === 'function' ? user.toObject() : { ...user };
  delete plainUser.password;
  plainUser.id = plainUser.id || plainUser._id?.toString();
  delete plainUser._id;
  delete plainUser.__v;
  return plainUser;
};
