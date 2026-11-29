import mongoose from 'mongoose';

const screenTimeRecordSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.Mixed, required: true, index: true },
    date: { type: String, required: true, index: true }, // YYYY-MM-DD
    totalMinutes: { type: Number, default: 0, min: 0 },
    productiveMinutes: { type: Number, default: 0, min: 0 },
    unproductiveMinutes: { type: Number, default: 0, min: 0 },
    socialMediaMinutes: { type: Number, default: 0, min: 0 },
    gamingMinutes: { type: Number, default: 0, min: 0 },
    youtubeMinutes: { type: Number, default: 0, min: 0 },
    topDistractions: { type: [String], default: [] },
    limitMinutes: { type: Number, default: 180, min: 0 },
  },
  { timestamps: true }
);

screenTimeRecordSchema.index({ userId: 1, date: -1 });

export default mongoose.models.ScreenTimeRecord || mongoose.model('ScreenTimeRecord', screenTimeRecordSchema);

