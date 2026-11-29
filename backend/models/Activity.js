import mongoose from 'mongoose';

const activitySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.Mixed, required: true, index: true },
    type: {
      type: String,
      required: true,
      enum: ['study', 'coding', 'workout', 'sleep', 'expense', 'screen_time', 'habit', 'goal', 'score'],
    },
    title: { type: String, required: true, trim: true },
    details: { type: String, trim: true, default: '' },
    xpAwarded: { type: Number, default: 0, min: 0 },
    date: { type: String, required: true, index: true }, // YYYY-MM-DD
    timestamp: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true }
);

activitySchema.index({ userId: 1, timestamp: -1 });

export default mongoose.models.Activity || mongoose.model('Activity', activitySchema);

