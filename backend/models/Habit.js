import mongoose from 'mongoose';

const habitSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.Mixed, required: true, index: true },
    name: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['study', 'coding', 'health', 'finance', 'mindfulness', 'other'],
      default: 'other',
    },
    frequency: {
      type: String,
      enum: ['daily', 'weekly'],
      default: 'daily',
    },
    targetDaysPerWeek: { type: Number, default: 7, min: 1, max: 7 },
    currentStreak: { type: Number, default: 0, min: 0 },
    longestStreak: { type: Number, default: 0, min: 0 },
    completedDates: { type: [String], default: [] }, // array of YYYY-MM-DD strings
    status: {
      type: String,
      enum: ['active', 'archived'],
      default: 'active',
    },
  },
  { timestamps: true }
);

habitSchema.index({ userId: 1, status: 1 });

export default mongoose.models.Habit || mongoose.model('Habit', habitSchema);

