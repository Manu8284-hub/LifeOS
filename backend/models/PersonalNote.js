import mongoose from 'mongoose';

const personalNoteSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.Mixed, required: true, index: true },
    title: { type: String, required: true, trim: true },
    content: { type: String, required: true },
    tags: { type: [String], default: [] },
    date: { type: String, default: () => new Date().toISOString().split('T')[0], index: true },
  },
  { timestamps: true }
);

personalNoteSchema.index({ userId: 1, date: -1 });

export default mongoose.models.PersonalNote || mongoose.model('PersonalNote', personalNoteSchema);

