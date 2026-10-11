import mongoose from 'mongoose';

const achievementSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    icon: { type: String },
    description: { type: String },
    unlocked: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.models.Achievement || mongoose.model('Achievement', achievementSchema);
