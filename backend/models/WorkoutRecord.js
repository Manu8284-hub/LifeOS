import mongoose from 'mongoose';

const workoutRecordSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.Mixed, required: true, index: true },
    date: { type: String, required: true, index: true }, // YYYY-MM-DD
    type: {
      type: String,
      required: true,
      enum: ['Gym', 'Running', 'Walking', 'Yoga', 'HIIT', 'Cycling', 'Swimming', 'Sports', 'Other'],
      default: 'Gym',
    },
    durationMinutes: { type: Number, required: true, min: 1 },
    intensity: {
      type: String,
      enum: ['low', 'moderate', 'high'],
      default: 'moderate',
    },
    waterLiters: { type: Number, default: 0, min: 0 },
    steps: { type: Number, default: 0, min: 0 },
    notes: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

workoutRecordSchema.index({ userId: 1, date: -1 });

export default mongoose.models.WorkoutRecord || mongoose.model('WorkoutRecord', workoutRecordSchema);

