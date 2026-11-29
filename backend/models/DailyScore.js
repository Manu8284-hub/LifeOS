import mongoose from 'mongoose';

const dailyScoreSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.Mixed, required: true, index: true },
    date: { type: String, required: true, index: true }, // YYYY-MM-DD
    lifeScore: { type: Number, required: true, min: 0, max: 100 },
    subScores: {
      study: { type: Number, default: 0, min: 0, max: 100 },
      coding: { type: Number, default: 0, min: 0, max: 100 },
      sleep: { type: Number, default: 0, min: 0, max: 100 },
      fitness: { type: Number, default: 0, min: 0, max: 100 },
      expenses: { type: Number, default: 0, min: 0, max: 100 },
      screenTime: { type: Number, default: 0, min: 0, max: 100 },
      habits: { type: Number, default: 0, min: 0, max: 100 },
    },
    weights: {
      study: { type: Number, default: 0.20 },
      coding: { type: Number, default: 0.20 },
      sleep: { type: Number, default: 0.15 },
      fitness: { type: Number, default: 0.15 },
      expenses: { type: Number, default: 0.10 },
      screenTime: { type: Number, default: 0.10 },
      habits: { type: Number, default: 0.10 },
    },
    insights: { type: [String], default: [] },
  },
  { timestamps: true }
);

dailyScoreSchema.index({ userId: 1, date: 1 }, { unique: true });

export default mongoose.models.DailyScore || mongoose.model('DailyScore', dailyScoreSchema);

