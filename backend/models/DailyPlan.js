import mongoose from 'mongoose';

const dailyPlanSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: String, required: true },
    slots: [{ type: String }],
  },
  { timestamps: true }
);

export default mongoose.models.DailyPlan || mongoose.model('DailyPlan', dailyPlanSchema);
