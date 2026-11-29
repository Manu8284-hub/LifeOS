import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  BrainCircuit, Send, Copy, ThumbsUp, ThumbsDown, Sparkles,
  MessageSquare, Trash2, ChevronRight, Clock, Plus, Bookmark
} from 'lucide-react';
import Button from '../components/ui/Button';
import Chip from '../components/ui/Chip';
import HudPanel from '../components/hud/HudPanel';
import PageHeader from '../components/ui/PageHeader';
import { askCoach, fetchConversations, deleteConversation, fetchConversationById } from '../api/client';
import { useLifeOS } from '../context/LifeOSContext';

const SUGGESTED_PROMPTS = [
  'How was my productivity this week?',
  'What is my biggest behavioral bottleneck?',
  'How is my coding velocity & DSA progress?',
  'Am I getting enough sleep & circadian rest?',
  'Which goal should I prioritize next?',
  'Analyze my last 30 days of telemetry',
  'What are my average daily expenses?',
  'What notes or reflections did I write recently?',
];

function WaveformAvatar({ isThinking }) {
  return (
    <div className="flex items-center gap-1 h-6 px-2 py-1 rounded-md bg-primary/10 border border-primary/30">
      {[4, 12, 8, 16, 6, 14, 9, 5].map((h, i) => (
        <span
          key={i}
          className={`w-0.5 rounded-full bg-primary transition-all duration-150 ${
            isThinking ? 'animate-pulse' : 'opacity-70'
          }`}
          style={{
            height: isThinking ? `${Math.max(4, h * (i % 2 === 0 ? 1.4 : 0.8))}px` : `${h}px`,
            animationDelay: `${i * 80}ms`,
          }}
        />
      ))}
    </div>
  );
}

function TypewriterText({ text, speed = 14 }) {
  const [displayed, setDisplayed] = useState('');
  const [done, setDone] = useState(false);

  useEffect(() => {
    setDisplayed('');
    setDone(false);
    let i = 0;
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    if (reducedMotion) {
      setDisplayed(text);
      setDone(true);
      return;
    }
    const interval = setInterval(() => {
      setDisplayed(text.slice(0, i + 1));
      i++;
      if (i >= text.length) {
        setDone(true);
        clearInterval(interval);
      }
    }, speed);
    return () => clearInterval(interval);
  }, [text, speed]);

  return (
    <span>
      {displayed}
      {!done && <span className="animate-pulse text-primary font-bold">▍</span>}
    </span>
  );
}

function AIResponseRenderer({ text }) {
  if (!text) return null;
  const lines = text.split('\n');

  return (
    <div className="space-y-1.5 leading-relaxed">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={idx} className="h-1" />;

        if (trimmed.startsWith('- ') || trimmed.startsWith('• ') || trimmed.startsWith('* ')) {
          return (
            <div key={idx} className="flex gap-2 items-start pl-1">
              <span className="text-primary text-xs mt-0.5">▸</span>
              <span
                dangerouslySetInnerHTML={{
                  __html: trimmed.slice(2).replace(/\*\*(.*?)\*\*/g, '<strong class="text-text font-semibold">$1</strong>'),
                }}
              />
            </div>
          );
        }

        return (
          <p
            key={idx}
            dangerouslySetInnerHTML={{
              __html: line.replace(/\*\*(.*?)\*\*/g, '<strong class="text-text font-semibold">$1</strong>'),
            }}
          />
        );
      })}
    </div>
  );
}

export default function AICoachPage() {
  const { addToast } = useLifeOS();
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState({});
  const [activeConvId, setActiveConvId] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadConversations = useCallback(async () => {
    const data = await fetchConversations();
    if (data?.conversations) setConversations(data.conversations);
  }, []);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  const handleSelectConversation = async (id) => {
    setActiveConvId(id);
    setShowHistory(false);
    setLoading(true);
    try {
      const res = await fetchConversationById(id);
      if (res?.conversation?.messages) {
        setMessages(
          res.conversation.messages.map((m, idx) => ({
            id: idx + 1,
            role: m.role === 'assistant' ? 'coach' : 'user',
            text: m.content,
            mode: 'contextual-data',
          }))
        );
      }
    } catch (_) {
      addToast('Failed to load conversation history.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleNewConversation = () => {
    setMessages([]);
    setActiveConvId(null);
    setQuestion('');
  };

  const handleDeleteConversation = async (id, e) => {
    e.stopPropagation();
    await deleteConversation(id);
    setConversations((prev) => prev.filter((c) => c._id !== id));
    if (activeConvId === id) handleNewConversation();
    addToast('Conversation archive removed.', 'info');
  };

  const handleSubmit = async (q) => {
    const query = (q || question).trim();
    if (!query) return;

    const userMsg = { id: Date.now(), role: 'user', text: query };
    setMessages((prev) => [...prev, userMsg]);
    setQuestion('');
    setLoading(true);

    try {
      const res = await askCoach(query, activeConvId);
      const answer = res.answer || 'Analysis complete.';
      const mode = res.mode || 'contextual-data';
      if (res.conversationId && !activeConvId) {
        setActiveConvId(res.conversationId);
      }
      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, role: 'coach', text: answer, mode, isNew: true },
      ]);
      setTimeout(() => loadConversations(), 600);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          role: 'coach',
          text: 'Telemetry heuristic fallback: Maintain consistent sleep habits and protect morning focus blocks.',
          mode: 'offline-fallback',
          isNew: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text).then(() => addToast('Response copied to clipboard.', 'success'));
  };

  const handleFeedback = (id, type) => {
    setFeedback((prev) => ({ ...prev, [id]: type }));
    addToast(type === 'up' ? 'Feedback acknowledged.' : 'Feedback recorded for calibration.', 'info');
  };

  return (
    <div className="space-y-6 h-full flex flex-col">
      <PageHeader
        eyebrow="Insights"
        title="AI Coach"
        subtitle="Get behavioral guidance grounded in your logged telemetry."
        actions={(
          <>
            <WaveformAvatar isThinking={loading} />
            <Chip
              active={showHistory}
              aria-pressed={showHistory}
              onClick={() => setShowHistory((value) => !value)}
            >
              <MessageSquare className="h-3.5 w-3.5" />
              History ({conversations.length})
            </Chip>
            <Button variant="outline" onClick={handleNewConversation} icon={Plus}>
              New session
            </Button>
          </>
        )}
      />

      {/* ─── Suggested Prompt Chips ─── */}
      <div className="flex flex-wrap gap-2">
        {SUGGESTED_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            onClick={() => handleSubmit(prompt)}
            className="px-3 py-1.5 rounded-xl text-xs font-mono font-medium glass-panel border border-border text-muted hover:text-primary hover:border-primary/50 transition-all active:scale-95"
          >
            {prompt}
          </button>
        ))}
      </div>

      <div className="flex gap-4 flex-1 min-h-0">
        {/* ─── History Drawer ─── */}
        {showHistory && (
          <div className="w-72 shrink-0 animate-in fade-in slide-in-from-left duration-200">
            <HudPanel title="Saved Archives" telemetryTag="// MEMORY_STORE" glow="violet" className="h-full">
              <div className="space-y-2 overflow-y-auto max-h-[520px] pr-1">
                {conversations.length === 0 && (
                  <p className="text-xs text-muted font-tech py-6 text-center">No conversation history yet.</p>
                )}
                {conversations.map((c) => (
                  <div
                    key={c._id}
                    onClick={() => handleSelectConversation(c._id)}
                    className={`p-3 rounded-xl cursor-pointer border transition-all group ${
                      activeConvId === c._id
                        ? 'border-primary/50 bg-primary/10 text-primary'
                        : 'border-border glass-panel text-muted hover:text-text hover:border-primary/30'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-mono font-medium leading-snug line-clamp-2 flex-1">
                        {c.title || 'Untitled Session'}
                      </p>
                      <button
                        onClick={(e) => handleDeleteConversation(c._id, e)}
                        className="text-muted hover:text-danger p-0.5 opacity-0 group-hover:opacity-100 transition-all"
                        title="Delete archive"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                    <div className="flex items-center gap-2 mt-2 text-[10px] text-muted/60">
                      <Clock className="h-2.5 w-2.5" />
                      <span>{c.updatedAt ? new Date(c.updatedAt).toLocaleDateString() : 'Recent'}</span>
                      <span>•</span>
                      <span>{c.messageCount} messages</span>
                    </div>
                  </div>
                ))}
              </div>
            </HudPanel>
          </div>
        )}

        {/* ─── Main Chat Dialogue Box ─── */}
        <HudPanel
          title={activeConvId ? 'Active Cognitive Session' : 'Dialogue Stream'}
          telemetryTag="// SECURE_AI_CHANNEL"
          glow="cyan"
          className="flex-1 flex flex-col min-h-[460px] p-0 overflow-hidden"
        >
          <div className="flex-1 p-5 overflow-y-auto space-y-4 max-h-[500px]">
            {messages.length === 0 && (
              <div className="py-20 text-center flex flex-col items-center gap-3">
                <div className="flex h-14 w-14 items-center justify-center rounded-card border border-border bg-surface-hover text-primary">
                  <BrainCircuit className="h-7 w-7" />
                </div>
                <p className="font-heading text-base font-semibold text-text">AI Coach is ready</p>
                <p className="text-xs font-tech text-muted max-w-sm">
                  Inquire about your sleep patterns, deep work blocks, coding velocity, expense trends, or future simulations.
                  Every answer references strictly your logged data and memory.
                </p>
              </div>
            )}

            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div key={msg.id} className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}>
                  {!isUser && (
                    <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-control border border-border bg-surface-hover text-primary">
                      <BrainCircuit className="h-4 w-4" />
                    </div>
                  )}

                  <div
                    className={`max-w-xl p-4 rounded-2xl text-xs font-mono leading-relaxed ${
                      isUser
                        ? 'bg-primary/15 border border-primary/40 text-text rounded-tr-sm'
                        : 'glass-panel border-border text-text rounded-tl-sm'
                    }`}
                  >
                    {isUser ? (
                      msg.text
                    ) : msg.isNew ? (
                      <TypewriterText text={msg.text} />
                    ) : (
                      <AIResponseRenderer text={msg.text} />
                    )}

                    {!isUser && (
                      <div className="mt-3 pt-2 border-t border-border/50 flex items-center justify-between text-[10px] text-muted">
                        <span className="text-muted">
                          {msg.mode === 'contextual-data' ? 'Data-grounded model' : 'Behavioral heuristic'}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleCopy(msg.text)}
                            className="hover:text-text p-1 transition-colors"
                            title="Copy text"
                          >
                            <Copy className="h-3 w-3" />
                          </button>
                          <button
                            onClick={() => handleFeedback(msg.id, 'up')}
                            className={`p-1 transition-colors ${
                              feedback[msg.id] === 'up' ? 'text-good' : 'hover:text-text'
                            }`}
                          >
                            <ThumbsUp className="h-3 w-3" />
                          </button>
                          <button
                            onClick={() => handleFeedback(msg.id, 'down')}
                            className={`p-1 transition-colors ${
                              feedback[msg.id] === 'down' ? 'text-danger' : 'hover:text-text'
                            }`}
                          >
                            <ThumbsDown className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {loading && (
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-lg bg-primary/20 border border-primary/40 text-primary flex items-center justify-center shrink-0 animate-pulse">
                  <BrainCircuit className="h-4 w-4" />
                </div>
                <div className="rounded-card border border-border bg-surface px-4 py-3 text-sm text-muted animate-pulse">
                  Analyzing telemetry and retrieving memory…
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* ─── Bottom Input Bar ─── */}
          <div className="p-4 border-t border-border/80 bg-surface/40 flex gap-3">
            <textarea
              rows={1}
              placeholder="Transmit query to AI Coach..."
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit();
                }
              }}
              className="flex-1 px-4 py-2.5 rounded-xl border border-border bg-surface text-xs font-mono text-text placeholder:text-muted outline-none focus:border-primary resize-none"
            />
            <Button
              variant="primary"
              size="icon"
              onClick={() => handleSubmit()}
              disabled={loading || !question.trim()}
              className="shrink-0"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </HudPanel>
      </div>

      {/* ─── Mandatory Non-Medical Disclaimer ─── */}
      <p className="text-center text-[11px] font-tech text-muted px-4">
        ⚠️ AI Coach responses are informational behavioral guidance only and do not constitute medical, psychological, financial, or certified career advice.
      </p>
    </div>
  );
}
