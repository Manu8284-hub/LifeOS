import mongoose from 'mongoose';

const studySessionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.Mixed, required: true, index: true },
    date: { type: String, required: true, index: true }, // YYYY-MM-DD
    subject: { type: String, required: true, trim: true },
    topic: { type: String, trim: true },
    durationMinutes: { type: Number, required: true, min: 1 },
    notes: { type: String, trim: true },
    completed: { type: Boolean, default: true },
  },
  { timestamps: true }
);

studySessionSchema.index({ userId: 1, date: -1 });

export default mongoose.models.StudySession || mongoose.model('StudySession', studySessionSchema);

