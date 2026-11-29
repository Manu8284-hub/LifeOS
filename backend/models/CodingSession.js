import mongoose from 'mongoose';

const codingSessionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.Mixed, required: true, index: true },
    date: { type: String, required: true, index: true }, // YYYY-MM-DD
    language: { type: String, required: true, trim: true },
    durationMinutes: { type: Number, required: true, min: 1 },
    dsaProblems: { type: Number, default: 0, min: 0 },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard', 'Mixed'],
      default: 'Medium',
    },
    projectName: { type: String, trim: true, default: '' },
    commitSummary: { type: String, trim: true, default: '' },
    notes: { type: String, trim: true, default: '' },
    completed: { type: Boolean, default: true },
  },
  { timestamps: true }
);

codingSessionSchema.index({ userId: 1, date: -1 });

export default mongoose.models.CodingSession || mongoose.model('CodingSession', codingSessionSchema);

