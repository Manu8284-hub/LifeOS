import mongoose from 'mongoose';

const dailyLogSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: String, required: true },
    studyHours: { type: Number, default: 0 },
    codingHours: { type: Number, default: 0 },
    tasksPlanned: { type: Number, default: 0 },
    tasksCompleted: { type: Number, default: 0 },
    sleepHours: { type: Number, default: 0 },
    workoutMinutes: { type: Number, default: 0 },
    waterIntake: { type: Number, default: 0 },
    gamingMinutes: { type: Number, default: 0 },
    socialMediaMinutes: { type: Number, default: 0 },
    youtubeMinutes: { type: Number, default: 0 },
    totalSpending: { type: Number, default: 0 },
    foodSpending: { type: Number, default: 0 },
    shoppingSpending: { type: Number, default: 0 },
    otherSpending: { type: Number, default: 0 },
    mood: { type: Number, min: 1, max: 10 },
    notes: { type: String },
    lifeScore: { type: Number },
  },
  { timestamps: true }
);

dailyLogSchema.index({ userId: 1, date: 1 }, { unique: true });

export default mongoose.models.DailyLog || mongoose.model('DailyLog', dailyLogSchema);
