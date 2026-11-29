import PersonalNote from '../models/PersonalNote.js';
import DailyLog from '../models/DailyLog.js';
import Goal from '../models/Goal.js';
import AIConversation from '../models/AIConversation.js';
import { isDatabaseConnected } from '../config/db.js';
import { demoState } from '../utils/demoData.js';

const STOPWORDS = new Set([
  'a', 'about', 'above', 'after', 'again', 'against', 'all', 'am', 'an', 'and', 'any', 'are', 'aren',
  'as', 'at', 'be', 'because', 'been', 'before', 'being', 'below', 'between', 'both', 'but', 'by',
  'can', 'did', 'do', 'does', 'doing', 'don', 'down', 'during', 'each', 'few', 'for', 'from', 'further',
  'had', 'has', 'have', 'having', 'he', 'her', 'here', 'hers', 'herself', 'him', 'himself', 'his',
  'how', 'i', 'if', 'in', 'into', 'is', 'it', 'its', 'itself', 'just', 'me', 'more', 'most', 'my',
  'myself', 'no', 'nor', 'not', 'now', 'of', 'off', 'on', 'once', 'only', 'or', 'other', 'our', 'ours',
  'ourselves', 'out', 'over', 'own', 's', 'same', 'she', 'should', 'so', 'some', 'such', 't', 'than',
  'that', 'the', 'their', 'theirs', 'them', 'themselves', 'then', 'there', 'these', 'they', 'this',
  'those', 'through', 'to', 'too', 'under', 'until', 'up', 'very', 'was', 'we', 'were', 'what', 'when',
  'where', 'which', 'while', 'who', 'whom', 'why', 'will', 'with', 'you', 'your', 'yours', 'yourself',
]);

const tokenize = (text) => {
  if (!text) return [];
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length > 2 && !STOPWORDS.has(word));
};

const computeRelevance = (queryTokens, documentTokens) => {
  if (!queryTokens.length || !documentTokens.length) return 0;
  const docFreq = {};
  documentTokens.forEach((t) => {
    docFreq[t] = (docFreq[t] || 0) + 1;
  });

  let score = 0;
  queryTokens.forEach((qToken) => {
    if (docFreq[qToken]) {
      score += 1 + Math.log(docFreq[qToken]);
    }
  });
  return score / (Math.sqrt(documentTokens.length) + 1);
};

export const retrieveUserMemories = async (userId, query, limit = 3) => {
  if (!query || !query.trim()) return [];
  const queryTokens = tokenize(query);
  if (!queryTokens.length) return [];

  const candidates = [];

  if (isDatabaseConnected()) {
    try {
      const [notes, logs, goals, convos] = await Promise.all([
        PersonalNote.find({ userId }).sort({ createdAt: -1 }).limit(20).lean(),
        DailyLog.find({ userId, notes: { $exists: true, $ne: '' } }).sort({ date: -1 }).limit(20).lean(),
        Goal.find({ userId }).sort({ createdAt: -1 }).limit(20).lean(),
        AIConversation.find({ userId }).sort({ updatedAt: -1 }).limit(10).lean(),
      ]);

      notes.forEach((n) => {
        candidates.push({
          source: 'Personal Note',
          title: n.title,
          content: n.content,
          date: n.date,
          tags: n.tags || [],
        });
      });

      logs.forEach((l) => {
        if (l.notes) {
          candidates.push({
            source: 'Daily Reflection',
            title: `Log ${l.date}`,
            content: l.notes,
            date: l.date,
            tags: ['daily-log'],
          });
        }
      });

      goals.forEach((g) => {
        candidates.push({
          source: 'Goal',
          title: g.title,
          content: `Category: ${g.category}, Target: ${g.target}, Current: ${g.currentProgress}, Status: ${g.status}`,
          date: g.createdAt ? new Date(g.createdAt).toISOString().slice(0, 10) : '',
          tags: [g.category, g.status],
        });
      });

      convos.forEach((c) => {
        if (c.messages?.length) {
          const summary = c.messages.slice(-2).map((m) => `${m.role}: ${m.content}`).join(' | ');
          candidates.push({
            source: 'Previous Conversation',
            title: c.title,
            content: summary,
            date: c.updatedAt ? new Date(c.updatedAt).toISOString().slice(0, 10) : '',
            tags: ['ai-chat'],
          });
        }
      });
    } catch (_) {
      // Fall through to empty if query fails
    }
  } else {
    // In-memory demo state lookup
    const demoGoals = (demoState.goals || []).filter((g) => g.userId === userId);
    demoGoals.forEach((g) => {
      candidates.push({
        source: 'Goal',
        title: g.title,
        content: `Target: ${g.target}, Status: ${g.status}`,
        date: '',
        tags: [g.category],
      });
    });

    const demoLogs = (demoState.logs || []).filter((l) => l.userId === userId && l.notes);
    demoLogs.forEach((l) => {
      candidates.push({
        source: 'Daily Reflection',
        title: `Log ${l.date}`,
        content: l.notes,
        date: l.date,
        tags: ['daily-log'],
      });
    });
  }

  const scored = candidates.map((cand) => {
    const text = `${cand.title || ''} ${cand.content || ''} ${(cand.tags || []).join(' ')}`;
    const docTokens = tokenize(text);
    const score = computeRelevance(queryTokens, docTokens);
    return { ...cand, score };
  });

  return scored
    .filter((c) => c.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
};
