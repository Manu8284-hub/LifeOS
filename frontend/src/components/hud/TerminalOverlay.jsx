import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Terminal as TerminalIcon, X, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useLifeOS } from '../../context/LifeOSContext';
import { useTheme } from '../../context/ThemeContext';
import { useSound } from '../../context/SoundContext';

export default function TerminalOverlay({ isOpen, onClose }) {
  const navigate = useNavigate();
  const { streak, level, xp, addXp, addToast } = useLifeOS();
  const { theme, toggleTheme } = useTheme();
  const { play } = useSound();

  const [input, setInput] = useState('');
  const [history, setHistory] = useState([
    { text: 'LifeOS Terminal Kernel v2.4 initialized. Type "help" for available commands.', type: 'system' },
  ]);
  const [cmdIndex, setCmdIndex] = useState(-1);
  const [cmdHistory, setCmdHistory] = useState([]);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  const handleCommand = (e) => {
    if (e.key === 'Enter') {
      const cmd = input.trim();
      if (!cmd) return;

      play('tick');
      const newHistory = [...history, { text: `> ${cmd}`, type: 'user' }];
      setCmdHistory((prev) => [...prev, cmd]);
      setCmdIndex(-1);
      setInput('');

      const lower = cmd.toLowerCase();

      if (lower === 'help') {
        newHistory.push({
          text: `AVAILABLE COMMANDS:\n  help        - Show this manual\n  score       - Output current Life Score & vector status\n  streak      - Inspect active streak momentum\n  goals       - List active goals and objectives\n  log         - Route to Daily Check-In Console\n  plan        - Route to Time-Blocked Radar Schedule\n  future      - Route to Future You Time Tunnel\n  theme       - Toggle Light / Dark hologram mode\n  sudo level up - [RESTRICTED] Executive authorization override\n  clear       - Wipe terminal output`,
          type: 'output',
        });
      } else if (lower === 'score') {
        newHistory.push({
          text: `TELEMETRY METRICS:\n  Aggregate Life Score: 78 / 100 [OPTIMAL]\n  Intellect Vector: 82 pts\n  Circadian Health: 75 pts\n  Deep Focus Velocity: 76 pts`,
          type: 'output',
        });
      } else if (lower === 'streak') {
        newHistory.push({
          text: `STREAK TELEMETRY:\n  Active Streak: ${streak} consecutive days\n  Flame Level: ${streak >= 30 ? 'ROARING_BLAZE' : 'SOLAR_EMBER'}\n  Next multiplier checkpoint: ${streak + 1} days`,
          type: 'output',
        });
      } else if (lower === 'goals') {
        newHistory.push({
          text: `ACTIVE CONSTELLATION NODES:\n  1. [CAREER] Master Distributed Systems (75%)\n  2. [STUDY] 50 LeetCode Hard Patterns (60%)\n  3. [HEALTH] 8h Circadian Rest Discipline (80%)`,
          type: 'output',
        });
      } else if (lower === 'log') {
        newHistory.push({ text: 'Navigating to Daily Check-In Console...', type: 'system' });
        navigate('/daily-log');
        onClose();
      } else if (lower === 'plan') {
        newHistory.push({ text: 'Navigating to Radar Timeline...', type: 'system' });
        navigate('/daily-plan');
        onClose();
      } else if (lower === 'future') {
        newHistory.push({ text: 'Navigating to Future You Time Tunnel...', type: 'system' });
        navigate('/future-you');
        onClose();
      } else if (lower === 'theme') {
        toggleTheme();
        newHistory.push({ text: `Theme inverted to: ${theme === 'dark' ? 'light' : 'dark'} mode`, type: 'output' });
      } else if (lower === 'clear') {
        setHistory([]);
        return;
      } else if (lower === 'sudo level up') {
        newHistory.push({
          text: `ACCESS GRANTED: ROOT OVERRIDE GRANTED!\nExecuting holographic level ascension...`,
          type: 'success',
        });
        addXp(500, 'Terminal Sudo Override');
        play('levelup');
        try {
          confetti({ particleCount: 120, spread: 90, origin: { y: 0.5 } });
        } catch (_) {}
        addToast('LEVEL ASCENSION OVERRIDE ENGAGED! +500 XP', 'success');
      } else {
        newHistory.push({
          text: `Unknown command: "${cmd}". Type "help" for valid commands.`,
          type: 'error',
        });
      }

      setHistory(newHistory);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (cmdHistory.length > 0) {
        const nextIdx = cmdIndex === -1 ? cmdHistory.length - 1 : Math.max(0, cmdIndex - 1);
        setCmdIndex(nextIdx);
        setInput(cmdHistory[nextIdx]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (cmdIndex !== -1) {
        const nextIdx = cmdIndex + 1;
        if (nextIdx >= cmdHistory.length) {
          setCmdIndex(-1);
          setInput('');
        } else {
          setCmdIndex(nextIdx);
          setInput(cmdHistory[nextIdx]);
        }
      }
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Embedded Cockpit Terminal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/85 backdrop-blur-xl animate-in fade-in duration-200"
    >
      <div className="relative w-full max-w-2xl h-[460px] rounded-2xl glass-panel border border-primary/50 shadow-[0_0_50px_rgba(0,229,255,0.25)] flex flex-col overflow-hidden font-mono text-xs select-none">
        {/* Terminal Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-border/80 bg-surface-elevated/60">
          <div className="flex items-center gap-2">
            <TerminalIcon className="h-4 w-4 text-primary" />
            <span className="font-hud text-xs font-bold uppercase text-primary tracking-wider">
              LifeOS Root Terminal
            </span>
            <span className="text-[10px] text-muted hidden sm:inline">
              [Press ` or ESC to close]
            </span>
          </div>

          <button
            onClick={onClose}
            className="p-1 rounded-lg text-muted hover:text-text hover:bg-white/10 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Output Stream */}
        <div className="flex-1 p-4 overflow-y-auto space-y-2 select-text">
          {history.map((h, i) => (
            <div
              key={i}
              className={`leading-relaxed whitespace-pre-wrap ${
                h.type === 'user'
                  ? 'text-primary font-bold'
                  : h.type === 'success'
                  ? 'text-good font-bold'
                  : h.type === 'error'
                  ? 'text-danger'
                  : 'text-text opacity-85'
              }`}
            >
              {h.text}
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        {/* Terminal Input Bar */}
        <div className="flex items-center gap-2 px-4 py-3 border-t border-border/80 bg-surface/50">
          <span className="text-primary font-bold">{'>'}</span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleCommand}
            placeholder="Type command ('help', 'score', 'sudo level up')..."
            className="flex-1 bg-transparent border-none outline-none text-text text-xs placeholder:text-muted/60"
          />
        </div>
      </div>
    </div>
  );
}
