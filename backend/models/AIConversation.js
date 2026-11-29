import mongoose from 'mongoose';

const chatMessageSchema = new mongoose.Schema({
  role: {
    type: String,
    enum: ['user', 'assistant', 'system'],
    required: true,
  },
  content: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
});

const aiConversationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.Mixed, required: true, index: true },
    title: { type: String, default: 'New Conversation', trim: true },
    messages: [chatMessageSchema],
    actionItems: { type: [String], default: [] },
    contextSummary: { type: String, default: '' },
    pinned: { type: Boolean, default: false },
  },
  { timestamps: true }
);

aiConversationSchema.index({ userId: 1, updatedAt: -1 });

export default mongoose.models.AIConversation || mongoose.model('AIConversation', aiConversationSchema);

