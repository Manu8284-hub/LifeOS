import mongoose from 'mongoose';

const aiRecommendationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String },
    message: { type: String, required: true },
    priority: { type: String, default: 'medium' },
  },
  { timestamps: true }
);

export default mongoose.models.AIRecommendation || mongoose.model('AIRecommendation', aiRecommendationSchema);
