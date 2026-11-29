import mongoose from 'mongoose';

const sleepRecordSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.Mixed, required: true, index: true },
    date: { type: String, required: true, index: true }, // YYYY-MM-DD
    bedTime: { type: String, required: true }, // "HH:MM" e.g. "23:00"
    wakeTime: { type: String, required: true }, // "HH:MM" e.g. "07:00"
    durationHours: { type: Number, required: true, min: 0, max: 24 },
    quality: { type: Number, min: 1, max: 10, default: 7 },
    factors: { type: [String], default: [] }, // ['late_screen', 'caffeine', 'workout', 'quiet']
    notes: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

sleepRecordSchema.index({ userId: 1, date: -1 });

export default mongoose.models.SleepRecord || mongoose.model('SleepRecord', sleepRecordSchema);

