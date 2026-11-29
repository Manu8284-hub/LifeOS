import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    password: { type: String, required: true },
    googleId: { type: String, unique: true, sparse: true },
    age: { type: Number },
    occupation: { type: String, default: 'Professional' },
    dailyStudyTarget: { type: Number, default: 2 },
    codingTarget: { type: Number, default: 2 },
    sleepTarget: { type: Number, default: 8 },
    workoutTarget: { type: Number, default: 45 },
    screenTimeLimit: { type: Number, default: 180 }, // in minutes
    financialSavingTarget: { type: Number, default: 2000 },
    xp: { type: Number, default: 0 },
    level: { type: Number, default: 1 },
    streak: { type: Number, default: 0 },
    weights: {
      study: { type: Number, default: 0.20 },
      coding: { type: Number, default: 0.20 },
      sleep: { type: Number, default: 0.15 },
      fitness: { type: Number, default: 0.15 },
      expenses: { type: Number, default: 0.10 },
      screenTime: { type: Number, default: 0.10 },
      habits: { type: Number, default: 0.10 },
    },
    preferences: {
      theme: { type: String, default: 'dark' },
      notifications: { type: Boolean, default: true },
      currency: { type: String, default: 'INR' },
    },
    goals: [{ type: mongoose.Schema.Types.Mixed, ref: 'Goal' }],
  },
  { timestamps: true }
);

export default mongoose.models.User || mongoose.model('User', userSchema);
