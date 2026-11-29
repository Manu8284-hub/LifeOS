import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { randomBytes } from 'node:crypto';
import { OAuth2Client } from 'google-auth-library';
import { demoState, createDemoUser, getDemoUserByEmail } from '../utils/demoData.js';
import User from '../models/User.js';
import { isDatabaseConnected } from '../config/db.js';

const googleOAuthClient = new OAuth2Client();
const createToken = (user) => jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET || 'demo-secret', { expiresIn: '7d' });

export const verifyGoogleIdentityToken = async (credential, clientId, oauthClient = googleOAuthClient) => {
  if (!clientId) {
    const error = new Error('Google sign-in is not configured.');
    error.statusCode = 503;
    throw error;
  }

  let ticket;
  try {
    ticket = await oauthClient.verifyIdToken({ idToken: credential, audience: clientId });
  } catch (verificationError) {
    const error = new Error('Google credential could not be verified.');
    error.statusCode = verificationError.response ? 401 : 503;
    throw error;
  }

  const profile = ticket.getPayload();
  if (!profile?.sub || !profile.email || profile.email_verified !== true) {
    const error = new Error('Google account must have a verified email address.');
    error.statusCode = 401;
    throw error;
  }
  return profile;
};

const findOrCreateGoogleUser = async ({ googleId, email, name }) => {
  const generatedPassword = randomBytes(32).toString('hex');
  if (isDatabaseConnected()) {
    let user = await User.findOne({ googleId });
    if (user) return user;

    user = await User.findOne({ email });
    if (user) {
      user.googleId = googleId;
      await user.save();
      return user;
    }

    const password = await bcrypt.hash(generatedPassword, 10);
    return User.create({ googleId, email, name, password });
  }

  let user = demoState.users.find((item) => item.googleId === googleId);
  if (user) return user;

  user = demoState.users.find((item) => item.email?.toLowerCase() === email);
  if (!user) {
    user = await createDemoUser({
      googleId,
      email,
      name,
      password: generatedPassword,
    });
  }
  user.googleId = googleId;
  return user;
};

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
  if (!user?.password) {
    return res.status(401).json({ success: false, message: 'Invalid credentials.' });
  }

  const isValid = await bcrypt.compare(password, user.password);
  if (!isValid) {
    return res.status(401).json({ success: false, message: 'Invalid credentials.' });
  }

  const token = createToken(user);
  return res.status(200).json({ success: true, token, user: serializeUser(user) });
};

export const googleLogin = async (req, res) => {
  const credential = req.body?.credential;
  if (typeof credential !== 'string' || !credential.trim()) {
    return res.status(400).json({ success: false, message: 'Google credential is required.' });
  }

  let googleProfile;
  try {
    googleProfile = await verifyGoogleIdentityToken(credential, process.env.GOOGLE_CLIENT_ID);
  } catch (error) {
    return res.status(error.statusCode || 503).json({
      success: false,
      message: error.statusCode === 401
        ? error.message
        : 'Google sign-in verification is temporarily unavailable.',
    });
  }

  const email = googleProfile.email.trim().toLowerCase();
  const user = await findOrCreateGoogleUser({
    googleId: googleProfile.sub,
    email,
    name: googleProfile.name?.trim() || email.split('@')[0],
  });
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
  delete plainUser.googleId;
  plainUser.id = plainUser.id || plainUser._id?.toString();
  delete plainUser._id;
  delete plainUser.__v;
  return plainUser;
};
