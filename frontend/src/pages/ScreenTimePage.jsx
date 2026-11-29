import React, { useState, useEffect, useCallback } from 'react';
import {
  Smartphone,
  Gamepad2,
  Tv,
  Share2,
  AlertTriangle,
  Flame,
  CheckCircle2,
  ShieldAlert,
  Sparkles,
  Clock,
  Trash2,
} from 'lucide-react';
import HudPanel from '../components/hud/HudPanel';
import Button from '../components/ui/Button';
import Chip from '../components/ui/Chip';
import PageHeader from '../components/ui/PageHeader';
import ProgressRing from '../components/ui/ProgressRing';
import StatTile from '../components/ui/StatTile';
import { useLifeOS } from '../context/LifeOSContext';
import { useAuth } from '../context/AuthContext';
import { screenTimeApi, getLocalLogs, getPastDateStr } from '../api/client';
import confetti from 'canvas-confetti';

export default function ScreenTimePage() {
  const { user } = useAuth();
  const { addToast, addXp } = useLifeOS();
  const [logs, setLogs] = useState(() => getLocalLogs());
  const [records, setRecords] = useState([]);
  const [stats, setStats] = useState(null);

  // Input states
  const [gamingMinutes, setGamingMinutes] = useState(60);
  const [socialMinutes, setSocialMinutes] = useState(45);
  const [youtubeMinutes, setYoutubeMinutes] = useState(30);
  const [productiveMinutes, setProductiveMinutes] = useState(150);

  const todayStr = getPastDateStr(0);
  const screenTimeLimit = user?.screenTimeLimit || 180;

  const totalUnproductive = gamingMinutes + socialMinutes + youtubeMinutes;
  const totalScreenMinutes = productiveMinutes + totalUnproductive;
  const dopamineRatio = Math.round((productiveMinutes / Math.max(totalScreenMinutes, 1)) * 100);

  const loadData = useCallback(async () => {
    try {
      const [recordsRes, statsRes] = await Promise.all([
        screenTimeApi.getRecords(),
        screenTimeApi.getStats(),
      ]);
      if (recordsRes?.records) setRecords(recordsRes.records);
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

  const handleSaveScreenTime = async (e) => {
    e.preventDefault();

    const distractions = [];
    if (socialMinutes > 30) distractions.push('Social Media');
    if (gamingMinutes > 45) distractions.push('Gaming');
    if (youtubeMinutes > 40) distractions.push('Video Streaming');

    const res = await screenTimeApi.createRecord({
      date: todayStr,
      totalMinutes: totalScreenMinutes,
      productiveMinutes,
      unproductiveMinutes: totalUnproductive,
      socialMediaMinutes: socialMinutes,
      gamingMinutes,
      youtubeMinutes,
      topDistractions: distractions,
      limitMinutes: screenTimeLimit,
    });

    if (res?.success) {
      addToast(`Digital screen metrics logged! Ratio: ${dopamineRatio}% productive. +80 XP`, 'success');
      addXp(80, 'Logged Screen Time Telemetry');
      loadData();
    }
  };

  const handleDeleteRecord = async (id) => {
    await screenTimeApi.deleteRecord(id);
    addToast('Screen time record removed', 'info');
    loadData();
  };

  const isOverLimit = totalUnproductive > screenTimeLimit;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Track"
        title="Screen time"
        subtitle="Review screen use and balance focused work with leisure."
        actions={<Chip>Entertainment limit: {screenTimeLimit}m / day</Chip>}
      />

      {/* ─── Top Stats Grid ─── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatTile
          label="Productive ratio"
          value={dopamineRatio}
          unit="%"
          icon={Smartphone}
          description="Productive screen use"
          adornment={<ProgressRing progress={dopamineRatio} size={44} strokeWidth={4} />}
        />
        <StatTile
          label="Unproductive use"
          value={totalUnproductive}
          unit="min"
          icon={Gamepad2}
          description={`Limit: ${screenTimeLimit}m`}
        />
        <StatTile
          label="Productive window"
          value={productiveMinutes}
          unit="min"
          icon={Clock}
          description={`${Number((productiveMinutes / 60).toFixed(1))}h focused screen time`}
        />
        <StatTile
          label="Limit status"
          value={isOverLimit ? 'Exceeded' : 'Within limit'}
          icon={isOverLimit ? ShieldAlert : CheckCircle2}
          description={isOverLimit ? `${totalUnproductive - screenTimeLimit}m over limit` : 'Within daily limit'}
        />
      </div>

      {/* ─── Main Grid: Form (Left) & Distraction Radar (Right) ─── */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Screen Time Logger */}
        <div className="lg:col-span-2 space-y-6">
          <HudPanel title="Log Screen Time Breakdown" telemetryTag="// LOG_USAGE" glow="cyan">
            <form onSubmit={handleSaveScreenTime} className="space-y-4">
              <div>
                <div className="flex justify-between text-xs font-mono mb-1.5">
                  <span className="text-muted flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-primary" /> Productive Screen Time (Work / Code / Study)
                  </span>
                  <span className="text-primary font-bold">{productiveMinutes} mins ({Number((productiveMinutes / 60).toFixed(1))}h)</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="600"
                  step="15"
                  value={productiveMinutes}
                  onChange={(e) => setProductiveMinutes(Number(e.target.value))}
                  className="w-full accent-primary h-2 bg-surface rounded-lg cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-mono mb-1.5">
                  <span className="text-muted flex items-center gap-1.5">
                    <Share2 className="h-3.5 w-3.5 text-accent" /> Social Media & Feeds (Instagram / Twitter)
                  </span>
                  <span className="text-accent font-bold">{socialMinutes} mins</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="300"
                  step="5"
                  value={socialMinutes}
                  onChange={(e) => setSocialMinutes(Number(e.target.value))}
                  className="w-full accent-accent h-2 bg-surface rounded-lg cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-mono mb-1.5">
                  <span className="text-muted flex items-center gap-1.5">
                    <Gamepad2 className="h-3.5 w-3.5 text-secondary" /> Gaming Duration
                  </span>
                  <span className="text-secondary font-bold">{gamingMinutes} mins</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="300"
                  step="5"
                  value={gamingMinutes}
                  onChange={(e) => setGamingMinutes(Number(e.target.value))}
                  className="w-full accent-secondary h-2 bg-surface rounded-lg cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-mono mb-1.5">
                  <span className="text-muted flex items-center gap-1.5">
                    <Tv className="h-3.5 w-3.5 text-primary" /> YouTube & Entertainment Streaming
                  </span>
                  <span className="text-primary font-bold">{youtubeMinutes} mins</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="300"
                  step="5"
                  value={youtubeMinutes}
                  onChange={(e) => setYoutubeMinutes(Number(e.target.value))}
                  className="w-full accent-primary h-2 bg-surface rounded-lg cursor-pointer"
                />
              </div>

              <div className="flex justify-end pt-2">
                <Button type="submit" variant="primary" size="md" icon={CheckCircle2}>
                  Save Screen Time Telemetry (+80 XP)
                </Button>
              </div>
            </form>
          </HudPanel>

          {/* History */}
          <HudPanel title="Recent Screen Time Telemetry" telemetryTag="// RADAR_HISTORY" glow="cyan">
            {records.length === 0 ? (
              <div className="p-8 text-center text-xs font-mono text-muted border border-dashed border-border/60 rounded-xl">
                No screen time records logged yet. Log today's telemetry above!
              </div>
            ) : (
              <div className="space-y-3">
                {records.slice(0, 6).map((r) => (
                  <div key={r.id || r._id} className="flex items-center justify-between p-3.5 rounded-xl border border-border/60 bg-surface/60 font-mono text-xs hover:border-primary/50 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-accent/10 text-accent">
                        <Smartphone className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-text">{r.totalMinutes}m Total Screen Time</span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-surface border border-good/40 text-good">
                            {r.productiveMinutes}m Productive
                          </span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-surface border border-accent/40 text-accent">
                            {r.unproductiveMinutes}m Leisure
                          </span>
                        </div>
                        <p className="text-[11px] text-muted mt-0.5">
                          {r.date} {r.topDistractions?.length > 0 ? `• Distractions: [${r.topDistractions.join(', ')}]` : ''}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleDeleteRecord(r.id || r._id)}
                        className="p-1.5 rounded-lg text-muted hover:text-bad hover:bg-bad/10 transition-colors"
                        title="Delete Record"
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

        {/* Right Col: Distraction Insights */}
        <div className="space-y-6">
          <HudPanel title="Dopamine Drainage Analysis" telemetryTag="// AUDIT" glow="violet">
            <div className="space-y-3 text-xs font-mono text-muted leading-relaxed">
              <div className="p-3 rounded-xl border border-border/70 bg-surface/40 flex items-start gap-2.5">
                <Sparkles className="h-4 w-4 text-secondary shrink-0 mt-0.5" />
                <p>
                  High dopamine context switching between social feeds and coding reduces cognitive flow depth by <span className="text-text font-bold">40%</span>.
                </p>
              </div>

              <div className="p-3 rounded-xl border border-border/70 bg-surface/40 flex items-start gap-2.5">
                <Flame className="h-4 w-4 text-accent shrink-0 mt-0.5" />
                <p>
                  Setting an app block timer starting at <span className="text-text font-bold">10:00 PM</span> will protect your circadian melatonin trigger.
                </p>
              </div>
            </div>
          </HudPanel>
        </div>
      </div>
    </div>
  );
}
