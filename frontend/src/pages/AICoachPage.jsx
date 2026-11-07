import React, { useState, useRef, useEffect } from 'react';
import { BrainCircuit, Send, Copy, ThumbsUp, ThumbsDown, RefreshCw, Sparkles, CheckCircle2, Radio, Activity } from 'lucide-react';
import Button from '../components/ui/Button';
import Skeleton from '../components/ui/Skeleton';
import HudPanel from '../components/hud/HudPanel';
import ScrambleText from '../components/hud/ScrambleText';
import { askCoach } from '../api/client';
import { useLifeOS } from '../context/LifeOSContext';

const SUGGESTED_PROMPTS = [
  "Why was my productivity low this week?",
  "How can I improve my coding velocity?",
  "Am I spending too much time on gaming?",
  "Create an optimal study plan for tomorrow",
  "What is my biggest behavioral bottleneck?",
  "How do I stabilize my circadian sleep rhythm?",
];

/**
 * Holographic Waveform Avatar
 */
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
            height: isThinking ? `${Math.max(4, (h * (i % 2 === 0 ? 1.4 : 0.8)))}px` : `${h}px`,
            animationDelay: `${i * 80}ms`,
          }}
        />
      ))}
    </div>
  );
}

function TypewriterText({ text, speed = 16 }) {
  const [displayed, setDisplayed] = useState('');
  const [done, setDone] = useState(false);

  useEffect(() => {
    setDisplayed('');
    setDone(false);
    let i = 0;
    const reducedMotion = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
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

export default function AICoachPage() {
  const { addToast } = useLifeOS();
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState({});
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = async (q) => {
    const query = (q || question).trim();
    if (!query) return;

    const userMsg = { id: Date.now(), role: 'user', text: query };
    setMessages((prev) => [...prev, userMsg]);
    setQuestion('');
    setLoading(true);

    try {
      const { answer, mode } = await askCoach(query);
      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, role: 'coach', text: answer, mode, isNew: true },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          role: 'coach',
          text: 'Local behavioral heuristics indicate: prioritize stabilizing your sleep baseline before increasing study intensity.',
          mode: 'fallback',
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
      {/* ─── Header ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Radio className="h-4 w-4 text-primary animate-pulse" />
            <span className="text-xs font-mono uppercase tracking-widest text-primary font-bold">
              // COGNITIVE_INTELLIGENCE_TERMINAL
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-hud font-extrabold text-text mt-0.5">
            <ScrambleText text="AI Hologram Coach" speed={28} />
          </h1>
          <p className="text-xs text-muted mt-1 font-tech">
            Real-time behavioral guidance and strategic habit interventions based on your logged telemetry.
          </p>
        </div>

        <WaveformAvatar isThinking={loading} />
      </div>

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

      {/* ─── Hologram Terminal Dialogue Box ─── */}
      <HudPanel
        title="Dialogue Stream"
        telemetryTag="// SECURE_AI_CHANNEL"
        glow="cyan"
        className="flex-1 flex flex-col min-h-[460px] p-0 overflow-hidden"
      >
        <div className="flex-1 p-5 overflow-y-auto space-y-4 max-h-[500px]">
          {messages.length === 0 && (
            <div className="py-20 text-center flex flex-col items-center gap-3">
              <div className="h-14 w-14 rounded-2xl bg-primary/10 border border-primary/30 flex items-center justify-center text-primary shadow-glow">
                <BrainCircuit className="h-7 w-7" />
              </div>
              <p className="font-hud text-base font-bold text-text">Holographic Cognitive Channel Open</p>
              <p className="text-xs font-tech text-muted max-w-sm">
                Inquire about your sleep patterns, deep work blocks, habit friction, or future trajectories.
              </p>
            </div>
          )}

          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                {!isUser && (
                  <div className="h-8 w-8 rounded-lg bg-primary/20 border border-primary/40 text-primary flex items-center justify-center shrink-0 mt-1 shadow-[0_0_8px_#00E5FF]">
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
                    msg.text
                  )}

                  {!isUser && (
                    <div className="mt-3 pt-2 border-t border-border/50 flex items-center justify-between text-[10px] text-muted">
                      <span className="uppercase text-primary/70">// VERIFIED_BEHAVIORAL_MODEL</span>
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
                          className={`p-1 transition-colors ${feedback[msg.id] === 'up' ? 'text-good' : 'hover:text-text'}`}
                        >
                          <ThumbsUp className="h-3 w-3" />
                        </button>
                        <button
                          onClick={() => handleFeedback(msg.id, 'down')}
                          className={`p-1 transition-colors ${feedback[msg.id] === 'down' ? 'text-danger' : 'hover:text-text'}`}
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
              <div className="px-4 py-3 rounded-2xl glass-panel border border-border text-xs font-mono text-primary animate-pulse">
                DECODING TELEMETRY VECTORS...
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* ─── Bottom Prompt Input Bar ─── */}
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
            className="shadow-glow-cyan shrink-0"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </HudPanel>

      {/* ─── Mandatory Non-Medical Disclaimer ─── */}
      <p className="text-center text-[11px] font-tech text-muted px-4">
        ⚠️ AI Coach responses are informational behavioral guidance only and do not constitute medical, psychological, financial, or certified career advice.
      </p>
    </div>
  );
}
