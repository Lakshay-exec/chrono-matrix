import { useState } from 'react';
import { motion } from 'framer-motion';
import type { SleepRecord } from '../types';
import { 
  Moon, 
  TrendingUp, 
  Clock, 
  Calendar, 
  Activity, 
  Unlink, 
  Edit3
} from 'lucide-react';
import {
  getStoredFitTelemetry,
  saveStoredFitTelemetry,
  type GoogleFitTelemetry,
} from '../services/googleFit';
import { InteractiveTiltCard } from './InteractiveTiltCard';
import { playTactileClick, playCompletionChime } from '../services/audioHaptics';

interface NapRecord {
  date: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
}

interface SleepTrackerProps {
  records: SleepRecord[];
  onSaveRecord: (record: SleepRecord) => void;
}

export const SleepTracker: React.FC<SleepTrackerProps> = ({ records, onSaveRecord }) => {
  const todayStr = new Date().toISOString().split('T')[0];
  const [date, setDate] = useState(todayStr);
  const [bedTime, setBedTime] = useState('23:00');
  const [wakeTime, setWakeTime] = useState('07:00');
  const [duration, setDuration] = useState(8.0);
  const [quality, setQuality] = useState<SleepRecord['quality']>('Restful');
  const [notes, setNotes] = useState('');

  // Nap state
  const [showNapForm, setShowNapForm] = useState(false);
  const [naps, setNaps] = useState<NapRecord[]>([]);
  const [napStart, setNapStart] = useState('13:00');
  const [napEnd, setNapEnd] = useState('13:30');

  // Google Fit state & Community Vote
  const [fitData, setFitData] = useState<GoogleFitTelemetry | null>(() => getStoredFitTelemetry());
  const [showManualInput, setShowManualInput] = useState(false);
  const [customSteps, setCustomSteps] = useState('');

  // Google Fit feature vote state
  const [fitVote, setFitVote] = useState<'needed' | 'not-needed' | null>(() => {
    try {
      return (localStorage.getItem('chrono_fit_feature_vote') as 'needed' | 'not-needed') || null;
    } catch {
      return null;
    }
  });

  const [fitVoteCounts, setFitVoteCounts] = useState<{ needed: number; notNeeded: number }>(() => {
    try {
      const saved = localStorage.getItem('chrono_fit_vote_counts');
      if (saved) return JSON.parse(saved);
    } catch {}
    return { needed: 312, notNeeded: 28 };
  });

  const handleVote = (choice: 'needed' | 'not-needed') => {
    if (fitVote === choice) return;
    const newCounts = { ...fitVoteCounts };
    if (fitVote) {
      newCounts[fitVote === 'needed' ? 'needed' : 'notNeeded'] = Math.max(0, newCounts[fitVote === 'needed' ? 'needed' : 'notNeeded'] - 1);
    }
    newCounts[choice === 'needed' ? 'needed' : 'notNeeded'] += 1;
    setFitVote(choice);
    setFitVoteCounts(newCounts);
    try {
      localStorage.setItem('chrono_fit_feature_vote', choice);
      localStorage.setItem('chrono_fit_vote_counts', JSON.stringify(newCounts));
    } catch {}
  };

  const calcDuration = (bed: string, wake: string) => {
    const [bH, bM] = bed.split(':').map(Number);
    const [wH, wM] = wake.split(':').map(Number);
    let diff = (wH * 60 + wM) - (bH * 60 + bM);
    if (diff <= 0) diff += 1440;
    return Number((diff / 60).toFixed(1));
  };

  const handleTimeChange = (bed: string, wake: string) => {
    setBedTime(bed);
    setWakeTime(wake);
    setDuration(calcDuration(bed, wake));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    playCompletionChime();
    const napNote = naps.length > 0
      ? `Naps: ${naps.map(n => `${n.startTime}-${n.endTime} (${n.durationMinutes}min)`).join(', ')}`
      : '';
    const fullNotes = [notes.trim(), napNote].filter(Boolean).join(' | ');
    onSaveRecord({ date, bedTime, wakeTime, durationHours: duration, quality, notes: fullNotes || undefined });
    setNotes('');
    setNaps([]);
    setShowNapForm(false);
  };

  const addNap = () => {
    const mins = calcDuration(napStart, napEnd) * 60;
    setNaps([...naps, { date, startTime: napStart, endTime: napEnd, durationMinutes: Math.round(mins) }]);
    setShowNapForm(false);
  };

  const disconnectGoogleFit = () => {
    saveStoredFitTelemetry(null);
    setFitData(null);
  };

  const handleManualStepsSave = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const stepsNum = parseInt(customSteps.replace(/,/g, ''), 10);
    if (isNaN(stepsNum) || stepsNum < 0) return;

    const manualData: GoogleFitTelemetry = {
      steps: stepsNum,
      activeMinutes: Math.round(stepsNum / 110),
      calories: Math.round(stepsNum * 0.045),
      lastSyncedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      source: 'manual-sync',
    };
    saveStoredFitTelemetry(manualData);
    setFitData(manualData);
    setShowManualInput(false);
    setCustomSteps('');
  };

  // Stats
  const total = records.length;
  const avg = total > 0 ? (records.reduce((a, r) => a + r.durationHours, 0) / total).toFixed(1) : '0.0';
  const goodCount = records.filter(r => r.quality === 'Deep' || r.quality === 'Restful').length;
  const qualityPct = total > 0 ? Math.round((goodCount / total) * 100) : 0;

  // 14-day chart
  const chart = Array.from({ length: 14 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (13 - i));
    const ds = d.toISOString().split('T')[0];
    const match = records.find(r => r.date === ds);
    return {
      date: ds,
      label: `${d.getMonth() + 1}/${d.getDate()}`,
      wd: ['Su','Mo','Tu','We','Th','Fr','Sa'][d.getDay()],
      hrs: match ? match.durationHours : 0,
      rec: match,
    };
  });
  const maxH = Math.max(10, ...chart.map(c => c.hrs));
  const [hovered, setHovered] = useState<string | null>(null);

  return (
    <div className="w-full space-y-4 page-enter">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-4 rounded-2xl liquid-glass border border-white/10">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold font-serif-app tracking-tight text-white">
            Circadian Sleep & Recovery Engine
          </h2>
          <p className="text-[11px] font-mono opacity-50 mt-0.5 text-white">
            Correlative telemetry linking sleep latency to daily ritual execution velocity
          </p>
        </div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/25 text-indigo-300 font-mono text-xs font-bold self-start sm:self-auto">
          <Moon className="w-3.5 h-3.5 text-indigo-400" />
          <span>Optimal Circadian Window: 8.0h</span>
        </div>
      </div>

      {/* Minimal Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <InteractiveTiltCard glowColor="rgba(34, 211, 238, 0.15)">
          <div className="liquid-glass rounded-2xl p-4 sm:p-5 border border-white/10 space-y-1">
            <div className="flex items-center justify-between text-xs font-mono opacity-50 text-white">
              <span>Average Duration</span>
              <Clock className="w-3.5 h-3.5 text-cyan-400" />
            </div>
            <div className="flex items-baseline gap-1.5 pt-1">
              <span className="text-2xl sm:text-3xl font-bold font-mono text-white">{avg}</span>
              <span className="text-xs font-mono opacity-50 text-white">hrs</span>
            </div>
          </div>
        </InteractiveTiltCard>

        <InteractiveTiltCard glowColor="rgba(16, 185, 129, 0.15)">
          <div className="liquid-glass rounded-2xl p-4 sm:p-5 border border-white/10 space-y-1">
            <div className="flex items-center justify-between text-xs font-mono opacity-50 text-white">
              <span>Restful Efficiency</span>
              <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <div className="pt-1">
              <span className="text-2xl sm:text-3xl font-bold font-mono text-white">{qualityPct}%</span>
            </div>
          </div>
        </InteractiveTiltCard>

        <InteractiveTiltCard glowColor="rgba(168, 85, 247, 0.15)">
          <div className="liquid-glass rounded-2xl p-4 sm:p-5 border border-white/10 space-y-1">
            <div className="flex items-center justify-between text-xs font-mono opacity-50 text-white">
              <span>Logged Cycles</span>
              <Calendar className="w-3.5 h-3.5 text-purple-400" />
            </div>
            <div className="pt-1">
              <span className="text-2xl sm:text-3xl font-bold font-mono text-white">{total}</span>
            </div>
          </div>
        </InteractiveTiltCard>
      </div>

      {/* 14-Night Consistency Chart */}
      <div className="liquid-glass rounded-3xl p-5 sm:p-6 border border-white/12 shadow-[0_20px_60px_rgba(0,0,0,0.7)]">
        <div className="flex items-center justify-between mb-4 text-xs font-mono text-white">
          <span className="uppercase tracking-widest text-[10px] opacity-40">14-NIGHT CONSISTENCY TELEMETRY</span>
          <div className="flex items-center gap-4 opacity-70">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2 rounded-sm bg-indigo-400 inline-block" /> Hours Logged
            </span>
            <span className="flex items-center gap-1.5 opacity-50">
              <span className="w-3 h-px border-t border-dashed border-white inline-block" /> 8h Target
            </span>
          </div>
        </div>

        <div className="relative w-full h-44 sm:h-52 pt-2 pb-6">
          <div
            className="absolute left-0 right-0 border-t border-dashed border-current/20 pointer-events-none flex justify-end"
            style={{ bottom: `${(8 / maxH) * 100}%` }}
          >
            <span className="text-[10px] font-mono opacity-50 -mt-3 bg-[var(--bg-app)] px-1">8h Target</span>
          </div>

          <div className="w-full h-full flex items-end justify-between gap-1 sm:gap-2">
            {chart.map((c, idx) => {
              const pct = c.hrs > 0 ? (c.hrs / maxH) * 100 : 3;
              const isH = hovered === c.date;
              return (
                <div
                  key={idx}
                  className="flex-1 flex flex-col items-center h-full justify-end cursor-pointer relative"
                  onMouseEnter={() => setHovered(c.date)}
                  onMouseLeave={() => setHovered(null)}
                >
                  {c.rec && isH && (
                    <div className="absolute bottom-full mb-2 z-30 p-2.5 rounded-xl glass-card text-left pointer-events-none w-44 border border-current/20 text-xs font-mono shadow-lg">
                      <div className="font-bold text-current">{c.date}</div>
                      <div className="opacity-90 mt-0.5">{c.rec.durationHours}h ({c.rec.bedTime} → {c.rec.wakeTime})</div>
                      <div className="opacity-60 text-[10px]">Quality: {c.rec.quality}</div>
                    </div>
                  )}
                  <div className="w-full max-w-[28px] h-full flex items-end">
                    <motion.div
                      initial={{ height: 0 }}
                      whileInView={{ height: `${pct}%` }}
                      viewport={{ once: true, amount: 0.1 }}
                      transition={{ duration: 0.7, delay: idx * 0.035, ease: [0.16, 1, 0.3, 1] }}
                      className={`w-full rounded-t-md transition-colors ${
                        c.hrs >= 8 
                          ? 'bg-indigo-400 shadow-[0_0_12px_rgba(129,140,248,0.5)]' 
                          : c.hrs > 0 
                            ? 'bg-white/70' 
                            : 'bg-white/10'
                      }`}
                    />
                  </div>
                  <div className="mt-2 text-center w-full">
                    <span className="block text-[8px] sm:text-[11px] font-mono opacity-70 truncate">{c.label}</span>
                    <span className="block text-[7px] sm:text-[9px] opacity-40 font-mono uppercase">{c.wd}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Sleep Log Form & Google Fit Side by Side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Logger Form */}
        <div className="liquid-glass rounded-3xl p-5 sm:p-6 border border-white/12 shadow-[0_16px_40px_rgba(0,0,0,0.5)] backdrop-blur-xl">
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-8 h-8 rounded-full bg-white/[0.06] border border-white/10 flex items-center justify-center text-white/90">
              <Moon className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-semibold font-serif-app text-white tracking-tight">Log Sleep & Midday Naps</h3>
              <p className="text-[11px] font-mono text-white/40">Circadian recovery session input</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {/* Interactive 1-Click Circadian Presets */}
            <div className="flex flex-wrap items-center gap-1.5 pb-1">
              <span className="text-[9px] font-mono text-white/40 uppercase">Circadian Presets:</span>
              {[
                { label: '8h Monastic (22:30 → 06:30)', b: '22:30', w: '06:30' },
                { label: '7h Tactical (23:30 → 06:30)', b: '23:30', w: '06:30' },
                { label: '9h Restore (21:30 → 06:30)', b: '21:30', w: '06:30' },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    playTactileClick();
                    setBedTime(preset.b);
                    setWakeTime(preset.w);
                    handleTimeChange(preset.b, preset.w);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/25 text-[10px] font-mono text-indigo-300 hover:text-white transition-all cursor-pointer"
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider text-white/40 mb-1">Date</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-2.5 py-2 text-xs font-mono text-white focus:outline-none focus:border-white/30 transition-colors"
                  required
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider text-white/40 mb-1">Bedtime</label>
                <input
                  type="time"
                  value={bedTime}
                  onChange={(e) => handleTimeChange(e.target.value, wakeTime)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-2.5 py-2 text-xs font-mono text-white focus:outline-none focus:border-white/30 transition-colors"
                  required
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider text-white/40 mb-1">Wake Time</label>
                <input
                  type="time"
                  value={wakeTime}
                  onChange={(e) => handleTimeChange(bedTime, e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-2.5 py-2 text-xs font-mono text-white focus:outline-none focus:border-white/30 transition-colors"
                  required
                />
              </div>
            </div>

            {/* Quality Selector */}
            <div>
              <label className="block text-[10px] font-mono uppercase tracking-wider text-white/40 mb-1.5">
                Quality <span className="text-emerald-400">({duration}h calculated)</span>
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {(['Deep', 'Restful', 'Light', 'Restless'] as SleepRecord['quality'][]).map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => setQuality(q)}
                    className={`py-2 px-2 rounded-xl text-xs font-mono transition-all duration-150 cursor-pointer ${
                      quality === q
                        ? 'bg-white text-black font-semibold shadow-[0_0_15px_rgba(255,255,255,0.3)] scale-[1.02]'
                        : 'bg-white/[0.04] text-white/60 hover:text-white hover:bg-white/[0.08] border border-white/10'
                    }`}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            {/* Midday Nap Section */}
            <div className="pt-2.5 border-t border-white/[0.08]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono uppercase tracking-wider text-white/40">Midday Power Nap</span>
                <button
                  type="button"
                  onClick={() => setShowNapForm(!showNapForm)}
                  className="text-xs font-mono text-white/70 hover:text-white underline cursor-pointer"
                >
                  {showNapForm ? 'Cancel Nap' : '+ Add Nap'}
                </button>
              </div>

              {showNapForm && (
                <div className="p-3 rounded-2xl bg-white/[0.02] border border-white/10 space-y-2.5 mb-2.5">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[9px] font-mono text-white/40 mb-1 uppercase">Nap Start</label>
                      <input
                        type="time"
                        value={napStart}
                        onChange={(e) => setNapStart(e.target.value)}
                        className="w-full bg-black/40 border border-white/10 rounded-xl px-2.5 py-1.5 text-xs font-mono text-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] font-mono text-white/40 mb-1 uppercase">Nap End</label>
                      <input
                        type="time"
                        value={napEnd}
                        onChange={(e) => setNapEnd(e.target.value)}
                        className="w-full bg-black/40 border border-white/10 rounded-xl px-2.5 py-1.5 text-xs font-mono text-white focus:outline-none"
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={addNap}
                    className="w-full py-1.5 rounded-xl bg-white text-black text-xs font-mono font-medium hover:bg-white/90 transition-all cursor-pointer shadow-sm"
                  >
                    Confirm Nap ({Math.round(calcDuration(napStart, napEnd) * 60)} min)
                  </button>
                </div>
              )}

              {naps.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {naps.map((n, i) => (
                    <span key={i} className="px-2.5 py-1 rounded-lg bg-white/[0.05] text-[10px] font-mono border border-white/10 text-white/80">
                      Nap: {n.startTime}-{n.endTime} ({n.durationMinutes}m)
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Notes */}
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional sleep notes (e.g. coffee cutoff, room temp)..."
              className="w-full bg-black/40 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white placeholder-white/30 focus:outline-none focus:border-white/30 transition-colors"
            />

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-white text-black text-xs font-mono font-semibold transition-all hover:bg-white/90 shadow-[0_0_20px_rgba(255,255,255,0.2)] cursor-pointer"
            >
              Record Sleep Session
            </button>
          </form>
        </div>

        {/* Google Fit & Wearable Telemetry Card */}
        <div className="liquid-glass rounded-3xl p-5 sm:p-6 border border-white/12 shadow-[0_16px_40px_rgba(0,0,0,0.5)] backdrop-blur-xl flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-white/[0.06] border border-white/10 flex items-center justify-center text-cyan-400">
                  <Activity className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-semibold font-serif-app text-white tracking-tight">Google Fit & Wearables</h3>
                  <p className="text-[11px] font-mono text-white/40">Biometric step & calorie sync</p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                Coming Soon
              </span>
            </div>

            {/* Voting Feature Poll */}
            <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/10 space-y-2.5 mb-4">
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className="text-white/70">Community Priority Poll:</span>
                <span className="text-[11px] text-emerald-400 font-semibold">
                  {Math.round((fitVoteCounts.needed / (fitVoteCounts.needed + fitVoteCounts.notNeeded)) * 100)}% want this
                </span>
              </div>
              <p className="text-xs font-serif-app italic text-white/60 leading-relaxed">
                Automated Google Fit and smartwatch telemetry sync is in development. Would you use this feature?
              </p>

              {/* Vote Buttons */}
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleVote('needed')}
                  className={`flex-1 py-2 px-3 rounded-xl text-xs font-mono font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    fitVote === 'needed'
                      ? 'bg-white text-black shadow-[0_0_15px_rgba(255,255,255,0.3)]'
                      : 'bg-white/[0.04] text-white/70 hover:text-white hover:bg-white/[0.08] border border-white/10'
                  }`}
                >
                  <span>👍 Needed</span>
                  <span className="text-[10px] opacity-60">({fitVoteCounts.needed})</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleVote('not-needed')}
                  className={`flex-1 py-2 px-3 rounded-xl text-xs font-mono font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    fitVote === 'not-needed'
                      ? 'bg-white text-black shadow-[0_0_15px_rgba(255,255,255,0.3)]'
                      : 'bg-white/[0.04] text-white/70 hover:text-white hover:bg-white/[0.08] border border-white/10'
                  }`}
                >
                  <span>👎 Not Needed</span>
                  <span className="text-[10px] opacity-60">({fitVoteCounts.notNeeded})</span>
                </button>
              </div>
            </div>

            {/* Daily Calibrated Steps / Manual Logging */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-[11px] font-mono text-white/70">
                <span>Daily Calibrated Steps:</span>
                {fitData ? (
                  <span className="text-cyan-400 font-semibold">{fitData.lastSyncedAt}</span>
                ) : (
                  <span className="text-white/40">Not logged</span>
                )}
              </div>

              {fitData ? (
                <div className="grid grid-cols-3 gap-2">
                  <div className="p-3 rounded-xl bg-white/[0.02] border border-white/10 text-center">
                    <span className="block text-[10px] font-mono text-white/40 uppercase tracking-wider">Steps</span>
                    <span className="text-base font-bold font-mono text-white">{fitData.steps.toLocaleString()}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-white/[0.02] border border-white/10 text-center">
                    <span className="block text-[10px] font-mono text-white/40 uppercase tracking-wider">Active</span>
                    <span className="text-base font-bold font-mono text-white">{fitData.activeMinutes}m</span>
                  </div>
                  <div className="p-3 rounded-xl bg-white/[0.02] border border-white/10 text-center">
                    <span className="block text-[10px] font-mono text-white/40 uppercase tracking-wider">Calories</span>
                    <span className="text-base font-bold font-mono text-white">{fitData.calories.toLocaleString()}</span>
                  </div>
                </div>
              ) : null}

              {/* Manual Input Drawer */}
              {showManualInput ? (
                <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/15 space-y-2 mt-2">
                  <div className="text-[11px] font-mono text-white/80 flex items-center justify-between">
                    <span>Log Daily Steps:</span>
                    <span className="text-[10px] text-white/40">(From Watch / Phone)</span>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      min="0"
                      max="100000"
                      placeholder="e.g. 7420"
                      value={customSteps}
                      onChange={(e) => setCustomSteps(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter') handleManualStepsSave(); }}
                      className="flex-1 bg-black/50 border border-white/15 rounded-xl px-3 py-1.5 text-xs font-mono text-white focus:outline-none focus:border-white/30"
                    />
                    <button
                      type="button"
                      onClick={() => handleManualStepsSave()}
                      className="px-3.5 py-1.5 rounded-xl bg-white text-black text-xs font-mono font-semibold cursor-pointer hover:bg-white/90"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowManualInput(false)}
                      className="px-2.5 py-1.5 rounded-xl border border-white/15 text-xs font-mono text-white/60 hover:text-white cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          </div>

          {/* Action Bar */}
          <div className="pt-3 border-t border-white/[0.08] flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowManualInput(!showManualInput)}
              className="flex-1 py-2.5 rounded-xl bg-white text-black text-xs font-mono font-semibold transition-all hover:bg-white/90 shadow-[0_0_20px_rgba(255,255,255,0.2)] flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>{fitData ? 'Update Step Count' : 'Log Steps Manually'}</span>
            </button>
            {fitData && (
              <button
                type="button"
                onClick={disconnectGoogleFit}
                className="p-2.5 rounded-xl border border-white/15 text-xs text-white/50 hover:text-rose-400 hover:border-rose-400/40 transition-all cursor-pointer"
                title="Clear logged steps"
              >
                <Unlink className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
