import React, { useState } from 'react';
import { Info, RotateCcw, Sparkles, TrendingDown, TrendingUp } from 'lucide-react';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Chip from '../components/ui/Chip';
import PageHeader from '../components/ui/PageHeader';
import SliderField from '../components/ui/SliderField';
import TimeTunnel from '../components/hud/TimeTunnel';
import { fetchFutureSimulation } from '../api/client';
import { usePerformance } from '../context/PerformanceContext';

const horizons = [
  { label: '30 days', key: 'in30Days' },
  { label: '90 days', key: 'in90Days' },
  { label: '365 days', key: 'in365Days' },
];

const defaults = {
  sleep: 8,
  study: 3.5,
  coding: 2,
  gaming: 45,
  exercise: 45,
};

const hasNumber = (value) => typeof value === 'number' && Number.isFinite(value);

function formatHours(value) {
  if (!hasNumber(value)) return '—';
  return `${value > 0 ? '+' : ''}${value.toFixed(1)}h`;
}

function formatPercent(value) {
  if (!hasNumber(value)) return typeof value === 'string' ? value : 'Not provided';
  return `${Math.round(value <= 1 ? value * 100 : value)}%`;
}

function getBaseline(value, fallback, unit) {
  return hasNumber(value) ? `Baseline ${value}${unit}` : `Baseline ~${fallback}${unit}`;
}

function OutcomeCard({ label, value, note, icon: Icon }) {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted">{label}</p>
        <Icon className="h-4 w-4 shrink-0 text-primary" />
      </div>
      <p className="mt-2 font-heading text-2xl font-semibold tabular-nums text-text">{value}</p>
      <p className="mt-1 text-xs text-muted">{note}</p>
    </Card>
  );
}

export default function FutureYouPage() {
  const [simulation, setSimulation] = useState(null);
  const [selectedHorizon, setSelectedHorizon] = useState(horizons[1]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sleepTarget, setSleepTarget] = useState(defaults.sleep);
  const [studyTarget, setStudyTarget] = useState(defaults.study);
  const [codingTarget, setCodingTarget] = useState(defaults.coding);
  const [gamingTarget, setGamingTarget] = useState(defaults.gaming);
  const [exerciseTarget, setExerciseTarget] = useState(defaults.exercise);
  const { performanceMode } = usePerformance();

  const current = simulation?.currentBehavior;
  const target = simulation?.targetBehavior;
  const projection = simulation?.projections?.[selectedHorizon.key];
  const currentScore = current?.lifeScore;
  const projectedScore = projection?.lifeScore;
  const scoreChange =
    hasNumber(currentScore) && hasNumber(projectedScore) ? projectedScore - currentScore : null;
  const focusHoursGained =
    hasNumber(current?.studyHours) &&
    hasNumber(target?.studyHours) &&
    hasNumber(current?.codingHours) &&
    hasNumber(target?.codingHours)
      ? target.studyHours - current.studyHours + target.codingHours - current.codingHours
      : null;
  const confidence = projection?.confidence ?? simulation?.confidence;
  const sleepDebtChange = projection?.sleepDebtChange ?? simulation?.sleepDebtChange;
  const goalProbability = projection?.goalProbability ?? simulation?.goalProbability;

  const runSimulation = async () => {
    setError('');
    setLoading(true);
    try {
      const response = await fetchFutureSimulation({
        sleepTarget,
        studyTarget,
        codingTarget,
        gamingTarget,
        exerciseTarget,
      });
      if (!response?.simulation) {
        throw new Error('The simulation response did not include projection data.');
      }
      setSimulation(response.simulation);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Unable to run the simulation.');
    } finally {
      setLoading(false);
    }
  };

  const resetToBaseline = () => {
    setSleepTarget(hasNumber(current?.sleepHours) ? current.sleepHours : 6.5);
    setStudyTarget(hasNumber(current?.studyHours) ? current.studyHours : 1.5);
    setCodingTarget(hasNumber(current?.codingHours) ? current.codingHours : 0.8);
    setGamingTarget(hasNumber(current?.gamingMinutes) ? current.gamingMinutes : 90);
    setExerciseTarget(hasNumber(current?.exerciseMinutes) ? current.exerciseMinutes : 20);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Insights"
        title="Future You"
        subtitle="Explore how daily habit targets could shape your future Life Score."
        actions={(
          <>
            <Chip><Sparkles className="h-3.5 w-3.5 text-primary" />Simulation</Chip>
            <div aria-label="Projection horizon" className="flex flex-wrap gap-1">
              {horizons.map((horizon) => (
                <Chip
                  key={horizon.key}
                  active={selectedHorizon.key === horizon.key}
                  aria-pressed={selectedHorizon.key === horizon.key}
                  onClick={() => setSelectedHorizon(horizon)}
                >
                  {horizon.label}
                </Chip>
              ))}
            </div>
          </>
        )}
      />

      <p className="flex items-center gap-2 rounded-control border border-warning/30 bg-warning/5 px-3 py-2 text-xs text-muted">
        <Info className="h-4 w-4 shrink-0 text-warning" />
        Simulation. Projections are based on your logged habits and are not guarantees or medical advice.
      </p>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <Card as="section" className="p-5 sm:p-6">
          <div className="mb-5">
            <h2 className="font-heading text-lg font-semibold text-text">Adjust habits</h2>
            <p className="mt-1 text-sm text-muted">Set daily targets to explore a different trajectory.</p>
          </div>

          <div className="space-y-5">
            <SliderField
              label="Sleep"
              value={sleepTarget}
              min={5}
              max={10}
              step={0.5}
              unit="h"
              onChange={setSleepTarget}
              baseline={getBaseline(current?.sleepHours, '6.5', 'h')}
            />
            <SliderField
              label="Study"
              value={studyTarget}
              min={0.5}
              max={8}
              step={0.5}
              unit="h"
              onChange={setStudyTarget}
              baseline={getBaseline(current?.studyHours, '1.5', 'h')}
            />
            <SliderField
              label="Coding"
              value={codingTarget}
              min={0.5}
              max={6}
              step={0.5}
              unit="h"
              onChange={setCodingTarget}
              baseline={getBaseline(current?.codingHours, '0.8', 'h')}
            />
            <SliderField
              label="Gaming & social"
              value={gamingTarget}
              min={0}
              max={180}
              step={15}
              unit="min"
              onChange={setGamingTarget}
              baseline={getBaseline(current?.gamingMinutes, '90', 'm')}
            />
            <SliderField
              label="Exercise"
              value={exerciseTarget}
              min={0}
              max={90}
              step={5}
              unit="min"
              onChange={setExerciseTarget}
              baseline={getBaseline(current?.exerciseMinutes, '20', 'm')}
            />
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
            <Button variant="ghost" onClick={resetToBaseline} icon={RotateCcw}>
              Reset to baseline
            </Button>
            <Button variant="primary" onClick={runSimulation} loading={loading} icon={Sparkles}>
              Run simulation
            </Button>
          </div>
          {error && (
            <p role="alert" className="mt-4 rounded-control border border-danger/30 bg-danger/5 px-3 py-2 text-sm text-danger">
              {error}
            </p>
          )}
        </Card>

        <Card as="section" className="space-y-4 p-5 sm:p-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted">Projected Life Score</p>
              <p className="mt-1 font-heading text-4xl font-semibold tabular-nums text-primary">
                {hasNumber(projectedScore) ? projectedScore : '—'}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted">Change vs today</p>
              <p className="mt-2 inline-flex items-center gap-1 font-heading text-2xl font-semibold tabular-nums text-text">
                {scoreChange !== null && (scoreChange >= 0
                  ? <TrendingUp className="h-5 w-5 text-primary" />
                  : <TrendingDown className="h-5 w-5 text-muted" />)}
                {scoreChange === null ? '—' : `${scoreChange > 0 ? '+' : ''}${scoreChange}`}
              </p>
              <p className="text-xs text-muted">Confidence: {formatPercent(confidence)}</p>
            </div>
          </div>
          <TimeTunnel
            baseScore={hasNumber(currentScore) ? currentScore : undefined}
            projectedScore={hasNumber(projectedScore) ? projectedScore : undefined}
            horizonLabel={selectedHorizon.label}
            isWarping={loading && !performanceMode}
          />
          {projection?.note && <p className="text-xs leading-relaxed text-muted">{projection.note}</p>}
        </Card>
      </div>

      <section aria-label="Simulation outcomes" className="grid gap-4 sm:grid-cols-3">
        <OutcomeCard
          label="Focus hours gained / day"
          value={formatHours(focusHoursGained)}
          note="Based on study and coding target changes"
          icon={TrendingUp}
        />
        <OutcomeCard
          label="Sleep debt change"
          value={sleepDebtChange === undefined || sleepDebtChange === null ? 'Not provided' : String(sleepDebtChange)}
          note="Not included in this simulation response unless available"
          icon={TrendingDown}
        />
        <OutcomeCard
          label="Goal probability"
          value={formatPercent(goalProbability)}
          note="Not included in this simulation response unless available"
          icon={TrendingUp}
        />
      </section>
    </div>
  );
}
