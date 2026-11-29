import mongoose from 'mongoose';

const expenseSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.Mixed, required: true, index: true },
    date: { type: String, required: true, index: true }, // YYYY-MM-DD
    amount: { type: Number, required: true, min: 0.01 },
    category: {
      type: String,
      required: true,
      enum: ['Food', 'Shopping', 'Transport', 'Bills', 'Entertainment', 'Health', 'Education', 'Other'],
      default: 'Other',
    },
    description: { type: String, required: true, trim: true },
    isEssential: { type: Boolean, default: true },
    paymentMethod: {
      type: String,
      enum: ['UPI', 'Card', 'Cash', 'NetBanking', 'Other'],
      default: 'UPI',
    },
  },
  { timestamps: true }
);

expenseSchema.index({ userId: 1, date: -1 });
expenseSchema.index({ userId: 1, category: 1 });

export default mongoose.models.Expense || mongoose.model('Expense', expenseSchema);

