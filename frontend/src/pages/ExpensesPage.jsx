import React, { useState, useEffect, useCallback } from 'react';
import {
  Wallet,
  IndianRupee,
  ShoppingBag,
  TrendingDown,
  TrendingUp,
  AlertCircle,
  Plus,
  CheckCircle2,
  Trash2,
  PieChart,
  ArrowUpRight,
} from 'lucide-react';
import HudPanel from '../components/hud/HudPanel';
import Button from '../components/ui/Button';
import Chip from '../components/ui/Chip';
import PageHeader from '../components/ui/PageHeader';
import ProgressRing from '../components/ui/ProgressRing';
import StatTile from '../components/ui/StatTile';
import { useLifeOS } from '../context/LifeOSContext';
import { useAuth } from '../context/AuthContext';
import { expenseApi, getLocalLogs, getPastDateStr } from '../api/client';
import confetti from 'canvas-confetti';

const CATEGORIES = [
  'Food',
  'Shopping',
  'Transport',
  'Bills',
  'Entertainment',
  'Health',
  'Education',
  'Other',
];

const PAYMENT_METHODS = ['UPI', 'Card', 'Cash', 'NetBanking', 'Other'];

export default function ExpensesPage() {
  const { user } = useAuth();
  const { addToast, addXp } = useLifeOS();
  const [logs, setLogs] = useState(() => getLocalLogs());
  const [expenses, setExpenses] = useState([]);
  const [stats, setStats] = useState(null);
  const [monthlyBudget, setMonthlyBudget] = useState(user?.financialSavingTarget ? user.financialSavingTarget * 2 : 12000);

  // Form states
  const [amount, setAmount] = useState(250);
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [description, setDescription] = useState('');
  const [isEssential, setIsEssential] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS[0]);

  const todayStr = getPastDateStr(0);
  const todayLog = logs.find((l) => l.date === todayStr);
  const todaySpending = todayLog?.totalSpending || (stats?.totalSpent ? Number((stats.totalSpent).toFixed(2)) : 0);

  const loadData = useCallback(async () => {
    try {
      const [expensesRes, statsRes] = await Promise.all([
        expenseApi.getExpenses(),
        expenseApi.getStats(),
      ]);
      if (expensesRes?.expenses) setExpenses(expensesRes.expenses);
      if (statsRes?.stats) setStats(statsRes.stats);
    } catch (_) {}
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    const handleSync = () => {
      setLogs(getLocalLogs());
      loadData();
    };
    window.addEventListener('lifeos:telemetry_updated', handleSync);
    return () => window.removeEventListener('lifeos:telemetry_updated', handleSync);
  }, [loadData]);

  const handleAddExpense = async (e) => {
    e.preventDefault();
    if (!description.trim()) {
      addToast('Please enter an expense description', 'error');
      return;
    }

    const res = await expenseApi.createExpense({
      date: todayStr,
      amount: Number(amount),
      category,
      description,
      isEssential,
      paymentMethod,
    });

    if (res?.success) {
      addToast(`Recorded expense: ₹${amount} for ${description}! +60 XP`, 'success');
      addXp(60, 'Logged Financial Expense');
      setDescription('');
      setAmount(150);
      loadData();
      try {
        confetti({ particleCount: 50, spread: 50, origin: { y: 0.6 } });
      } catch (_) {}
    }
  };

  const handleDeleteExpense = async (id) => {
    await expenseApi.deleteExpense(id);
    addToast('Expense removed', 'info');
    loadData();
  };

  const totalSpent = stats?.totalSpent ?? 0;
  const essentialRatio = stats?.essentialRatio ?? 75;
  const projectedMonthly = Math.round((totalSpent / Math.max(expenses.length, 1)) * 30);
  const budgetUtilization = Math.min(100, Math.round((totalSpent / Math.max(monthlyBudget, 1)) * 100));

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Track"
        title="Expenses"
        subtitle="Track spending, budget usage, and monthly savings."
        actions={<Chip>Monthly budget: ₹{monthlyBudget.toLocaleString()}</Chip>}
      />

      {/* ─── Top Stats Grid ─── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatTile label="Total logged" value={`₹${totalSpent.toLocaleString()}`} icon={Wallet} description={`${expenses.length} transactions`} />
        <StatTile
          label="Essential ratio"
          value={essentialRatio}
          unit="%"
          icon={ShoppingBag}
          description="Needs vs wants"
          adornment={<ProgressRing progress={essentialRatio} size={44} strokeWidth={4} />}
        />
        <StatTile
          label="Monthly utilization"
          value={budgetUtilization}
          unit="%"
          icon={PieChart}
          description={`₹${(monthlyBudget - totalSpent).toLocaleString()} available`}
        />
        <StatTile
          label="Savings target"
          value={`₹${(user?.financialSavingTarget || 2000).toLocaleString()}`}
          icon={TrendingUp}
          description="Monthly allocation"
        />
      </div>

      {/* ─── Main Grid: Form (Left) & Breakdown / History (Right) ─── */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Expense Logger */}
        <div className="lg:col-span-2 space-y-6">
          <HudPanel title="Log Capital Expenditure" telemetryTag="// LOG_EXPENSE" glow="cyan">
            <form onSubmit={handleAddExpense} className="space-y-4">
              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-mono text-muted mb-1.5 uppercase">Amount (₹)</label>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-surface text-xs font-mono text-text outline-none focus:border-primary font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-muted mb-1.5 uppercase">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-surface text-xs font-mono text-text outline-none focus:border-primary"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c} className="bg-surface-elevated text-text">{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono text-muted mb-1.5 uppercase">Payment Method</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-surface text-xs font-mono text-text outline-none focus:border-primary"
                  >
                    {PAYMENT_METHODS.map((m) => (
                      <option key={m} value={m} className="bg-surface-elevated text-text">{m}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-muted mb-1.5 uppercase">Description</label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g. AWS Cloud hosting, Health grocery supply"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-surface text-xs font-mono text-text placeholder:text-muted outline-none focus:border-primary"
                />
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsEssential(!isEssential)}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-mono transition-colors ${
                    isEssential
                      ? 'border-good bg-good/10 text-good font-bold'
                      : 'border-accent bg-accent/10 text-accent font-bold'
                  }`}
                >
                  {isEssential ? '✓ Essential Expense' : '⚠️ Discretionary / Leisure'}
                </button>
              </div>

              <div className="flex justify-end">
                <Button type="submit" variant="primary" size="md" icon={CheckCircle2}>
                  Record Capital Outflow (+60 XP)
                </Button>
              </div>
            </form>
          </HudPanel>

          {/* Expense Transaction History */}
          <HudPanel title="Recent Transactions" telemetryTag="// FISCAL_AUDIT" glow="cyan">
            {expenses.length === 0 ? (
              <div className="p-8 text-center text-xs font-mono text-muted border border-dashed border-border/60 rounded-xl">
                No expense records logged yet. Log your first expense above!
              </div>
            ) : (
              <div className="space-y-3">
                {expenses.slice(0, 8).map((e) => (
                  <div key={e.id || e._id} className="flex items-center justify-between p-3.5 rounded-xl border border-border/60 bg-surface/60 font-mono text-xs hover:border-primary/50 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-primary/10 text-primary">
                        <ShoppingBag className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-text">{e.description}</span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-surface border border-border text-muted">
                            {e.category}
                          </span>
                          <span className={`text-[10px] px-1.5 py-0.5 rounded border ${e.isEssential ? 'border-good/40 text-good' : 'border-accent/40 text-accent'}`}>
                            {e.isEssential ? 'Essential' : 'Discretionary'}
                          </span>
                        </div>
                        <p className="text-[11px] text-muted mt-0.5">
                          {e.date} • via {e.paymentMethod || 'UPI'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-bold font-mono text-primary">₹{e.amount}</span>
                      <button
                        onClick={() => handleDeleteExpense(e.id || e._id)}
                        className="p-1.5 rounded-lg text-muted hover:text-bad hover:bg-bad/10 transition-colors"
                        title="Delete Expense"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </HudPanel>
        </div>

        {/* Right Col: Category Breakdown */}
        <div className="space-y-6">
          {stats?.categoryBreakdown && stats.categoryBreakdown.length > 0 && (
            <HudPanel title="Capital Allocation" telemetryTag="// CATEGORY_SPLIT" glow="violet">
              <div className="space-y-2.5">
                {stats.categoryBreakdown.map((item) => (
                  <div key={item.category} className="space-y-1">
                    <div className="flex justify-between text-xs font-mono">
                      <span className="text-text">{item.category}</span>
                      <span className="text-secondary font-bold">₹{item.amount.toLocaleString()}</span>
                    </div>
                    <div className="h-1.5 w-full bg-surface-elevated rounded-full overflow-hidden">
                      <div
                        className="h-full bg-secondary rounded-full"
                        style={{ width: `${Math.min(100, Math.round((item.amount / Math.max(stats.totalSpent || 1, 1)) * 100))}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </HudPanel>
          )}

          <HudPanel title="Financial Intelligence" telemetryTag="// FISCAL_COACH" glow="cyan">
            <div className="space-y-2 text-xs font-mono text-muted leading-relaxed">
              <p>
                Essential expenditure currently constitutes <span className="text-text font-bold">{essentialRatio}%</span> of your budget. Limiting discretionary spending to 20% can accelerate your savings goal by 3.2 months.
              </p>
            </div>
          </HudPanel>
        </div>
      </div>
    </div>
  );
}
