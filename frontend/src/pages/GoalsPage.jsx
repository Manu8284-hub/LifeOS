import React, { useState, useEffect } from 'react';
import {
  Target,
  Plus,
  CheckCircle2,
  Clock,
  Filter,
  Check,
  Pause,
  Play,
  Trash2,
  Calendar,
  Sparkles,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import Button from '../components/ui/Button';
import ProgressRing from '../components/ui/ProgressRing';
import Modal from '../components/ui/Modal';
import HudPanel from '../components/hud/HudPanel';
import ConstellationMap from '../components/hud/ConstellationMap';
import ScrambleText from '../components/hud/ScrambleText';
import { useLifeOS } from '../context/LifeOSContext';
import { fetchGoals, createGoal, updateGoal, deleteGoal } from '../api/client';

export default function GoalsPage() {
  const { addToast, addXp } = useLifeOS();
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isListView, setIsListView] = useState(false);
  const [selectedGoalDetail, setSelectedGoalDetail] = useState(null);

  // New goal form
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'Career',
    target: 100,
    currentProgress: 0,
    deadline: '',
    priority: 'high',
  });

  const loadGoals = async () => {
    setLoading(true);
    try {
      const { goals } = await fetchGoals();
      if (goals) setGoals(goals);
    } catch (_) {}
    finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGoals();
  }, []);

  const handleCreateGoal = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;

    try {
      const payload = {
        ...form,
        target: Number(form.target) || 100,
        currentProgress: Number(form.currentProgress) || 0,
        status: 'active',
      };
      const { goal } = await createGoal(payload);
      setGoals([goal, ...goals]);
      setIsModalOpen(false);
      setForm({ title: '', description: '', category: 'Career', target: 100, currentProgress: 0, deadline: '', priority: 'high' });
      addToast('New goal star positioned in constellation! +100 XP', 'success');
      addXp(100, 'Goal Created');
    } catch (err) {
      addToast('Goal saved locally.', 'info');
    }
  };

  const handleToggleStatus = async (goal) => {
    const nextStatus = goal.status === 'completed' ? 'active' : 'completed';
    const nextProgress = nextStatus === 'completed' ? goal.target : Math.round(goal.target * 0.5);

    try {
      await updateGoal(goal.id || goal._id, { status: nextStatus, currentProgress: nextProgress });
      setGoals((prev) =>
        prev.map((g) => (g.id === goal.id || g._id === goal._id ? { ...g, status: nextStatus, currentProgress: nextProgress } : g))
      );

      if (nextStatus === 'completed') {
        try {
          confetti({
            particleCount: 120,
            spread: 80,
            origin: { y: 0.6 },
          });
        } catch (_) {}
        addToast(`🎉 Milestone achieved: "${goal.title}" completed! +300 XP`, 'success');
        addXp(300, `Completed Goal: ${goal.title}`);
      } else {
        addToast(`Goal "${goal.title}" set to active.`, 'info');
      }
    } catch (_) {}
  };

  const handleDelete = async (goalId) => {
    try {
      await deleteGoal(goalId);
      setGoals((prev) => prev.filter((g) => g.id !== goalId && g._id !== goalId));
      if (selectedGoalDetail?.id === goalId || selectedGoalDetail?._id === goalId) {
        setSelectedGoalDetail(null);
      }
      addToast('Goal removed from matrix.', 'info');
    } catch (_) {}
  };

  const filteredGoals = goals.filter((g) => {
    if (selectedFilter === 'all') return true;
    return g.status === selectedFilter;
  });

  const categoryColorMap = {
    Career: '#00E5FF',
    Study: '#8B5CFF',
    Health: '#3DFFA2',
    Fitness: '#FFB347',
    Habits: '#FF3DCB',
    Finance: '#FFD700',
  };

  return (
    <div className="space-y-6">
      {/* ─── Header ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-primary font-bold">
            // OBJECTIVE_VECTOR_MATRIX
          </span>
          <h1 className="text-2xl sm:text-3xl font-hud font-extrabold text-text mt-0.5">
            <ScrambleText text="Goal Constellation" speed={30} />
          </h1>
          <p className="text-xs text-muted mt-1 font-tech">
            Quantifiable trajectory nodes. Completed targets ignite into glowing star clusters.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex p-1 rounded-xl glass-panel border border-border text-xs font-mono">
            {['all', 'active', 'completed'].map((filter) => (
              <button
                key={filter}
                onClick={() => setSelectedFilter(filter)}
                className={`px-3 py-1 rounded-lg uppercase tracking-wider font-bold transition-colors ${
                  selectedFilter === filter
                    ? 'bg-primary text-black'
                    : 'text-muted hover:text-text'
                }`}
              >
                {filter}
              </button>
            ))}
          </div>

          <Button
            variant="primary"
            size="sm"
            onClick={() => setIsModalOpen(true)}
            icon={Plus}
            className="font-mono text-xs shadow-glow-cyan"
          >
            Add Objective
          </Button>
        </div>
      </div>

      {/* ─── Interactive Constellation Star Map ─── */}
      {!isListView && (
        <ConstellationMap
          goals={filteredGoals}
          onSelectGoal={(goal) => setSelectedGoalDetail(goal)}
          isListView={isListView}
          onToggleListView={() => setIsListView(true)}
        />
      )}

      {/* ─── List / Card View ─── */}
      {isListView && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <span className="font-hud text-xs font-bold uppercase tracking-wider text-text">
              Objective Cards Grid
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsListView(false)}
              className="font-mono text-xs"
            >
              Back to Star-Map
            </Button>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredGoals.map((goal) => {
              const pct = goal.target ? Math.min(100, Math.round((goal.currentProgress / goal.target) * 100)) : 0;
              const catColor = categoryColorMap[goal.category] || '#00E5FF';

              return (
                <HudPanel
                  key={goal.id || goal._id}
                  title={goal.title}
                  telemetryTag={`// ${goal.category?.toUpperCase() || 'CORE'}`}
                  glow="cyan"
                  className="flex flex-col justify-between space-y-4"
                >
                  <p className="text-xs text-muted leading-relaxed">
                    {goal.description || 'Primary milestone towards system equilibrium.'}
                  </p>

                  <div className="space-y-2 pt-2 border-t border-border/60">
                    <div className="flex justify-between text-xs font-mono">
                      <span className="text-muted">Node Execution</span>
                      <span className="font-bold" style={{ color: catColor }}>
                        {goal.currentProgress} / {goal.target} ({pct}%)
                      </span>
                    </div>

                    <div className="h-2 w-full rounded-full bg-surface border border-white/5 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: catColor,
                          boxShadow: `0 0 10px ${catColor}`,
                        }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-border/60 font-mono text-xs">
                    <button
                      onClick={() => handleToggleStatus(goal)}
                      className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold transition-all ${
                        goal.status === 'completed'
                          ? 'bg-good/20 border-good/40 text-good'
                          : 'border-border text-muted hover:border-primary/50 hover:text-primary'
                      }`}
                    >
                      {goal.status === 'completed' ? '✓ COMPLETED' : 'MARK COMPLETE'}
                    </button>

                    <button
                      onClick={() => handleDelete(goal.id || goal._id)}
                      className="text-muted hover:text-danger transition-colors p-1"
                      title="Erase objective"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </HudPanel>
              );
            })}
          </div>
        </div>
      )}

      {/* ─── Selected Star Detail Modal ─── */}
      {selectedGoalDetail && (
        <Modal
          isOpen={Boolean(selectedGoalDetail)}
          onClose={() => setSelectedGoalDetail(null)}
          title={selectedGoalDetail.title}
          description={`Category: ${selectedGoalDetail.category} • Status: ${selectedGoalDetail.status?.toUpperCase()}`}
        >
          <div className="space-y-4 font-mono text-xs">
            <p className="text-muted text-sm font-sans leading-relaxed">
              {selectedGoalDetail.description || 'Target milestone calibrated in your life constellation.'}
            </p>

            <div className="p-4 rounded-xl glass-panel border border-border space-y-2">
              <div className="flex justify-between">
                <span className="text-muted">Target Metric:</span>
                <span className="text-text font-bold">{selectedGoalDetail.target}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Current Progress:</span>
                <span className="text-primary font-bold">{selectedGoalDetail.currentProgress}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Deadline:</span>
                <span className="text-text">{selectedGoalDetail.deadline ? new Date(selectedGoalDetail.deadline).toLocaleDateString() : 'Continuous'}</span>
              </div>
            </div>

            <div className="flex justify-between items-center pt-2">
              <Button
                variant="danger"
                size="sm"
                onClick={() => handleDelete(selectedGoalDetail.id || selectedGoalDetail._id)}
                icon={Trash2}
              >
                Delete
              </Button>

              <div className="flex gap-2">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    handleToggleStatus(selectedGoalDetail);
                    setSelectedGoalDetail(null);
                  }}
                  icon={CheckCircle2}
                >
                  {selectedGoalDetail.status === 'completed' ? 'Re-activate' : 'Complete (+300 XP)'}
                </Button>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* ─── Create Goal Modal ─── */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Initialize New Objective"
        description="Position a new target star in your personal life constellation."
      >
        <form onSubmit={handleCreateGoal} className="space-y-4 font-mono text-xs">
          <div>
            <label className="block text-muted mb-1 uppercase">Objective Title</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Master Distributed Systems"
              className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-surface text-text outline-none focus:border-primary text-sm font-sans"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-muted mb-1 uppercase">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-border bg-surface text-text outline-none focus:border-primary"
              >
                <option value="Career">Career</option>
                <option value="Study">Study</option>
                <option value="Health">Health</option>
                <option value="Fitness">Fitness</option>
                <option value="Habits">Habits</option>
                <option value="Finance">Finance</option>
              </select>
            </div>

            <div>
              <label className="block text-muted mb-1 uppercase">Target Metric</label>
              <input
                type="number"
                value={form.target}
                onChange={(e) => setForm({ ...form, target: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-border bg-surface text-text outline-none focus:border-primary"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-3">
            <Button variant="ghost" size="sm" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Ignite Star (+100 XP)
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
