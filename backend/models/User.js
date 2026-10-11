import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    password: { type: String, required: true },
    age: { type: Number },
    occupation: { type: String },
    dailyStudyTarget: { type: Number, default: 2 },
    codingTarget: { type: Number, default: 2 },
    sleepTarget: { type: Number, default: 8 },
    workoutTarget: { type: Number, default: 45 },
    financialSavingTarget: { type: Number, default: 2000 },
    goals: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Goal' }],
  },
  { timestamps: true }
);

export default mongoose.models.User || mongoose.model('User', userSchema);
