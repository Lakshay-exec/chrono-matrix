import { useState, useRef, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import type { Task, DailyJournalEntry, PunishmentRecord } from '../types';
import { 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Trash2, 
  Check, 
  Flame, 
  AlertTriangle, 
  Calendar, 
  Layers, 
  Lock,
  ShieldAlert,
  X,
  RotateCcw,
  Filter
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { isDay2WarningActive, isTaskLocked } from '../services/accountability';
import { playTactileClick, playCompletionChime } from '../services/audioHaptics';

interface MonthlySchedulerProps {
  tasks: Task[];
  journal?: Record<string, DailyJournalEntry>;
  punishments?: PunishmentRecord[];
  onToggleCell: (taskId: string, dayKey: string) => void;
  onAddTaskClick: () => void;
  onDeleteTask: (taskId: string) => void;
  onNavigateToTribunal?: () => void;
  onOpenResetModal?: () => void;
  potatoMode: boolean;
}

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const SHORT_MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const WDAYS = ['Su','Mo','Tu','We','Th','Fr','Sa'];

export const MonthlyScheduler: React.FC<MonthlySchedulerProps> = ({
  tasks,
  journal,
  punishments = [],
  onToggleCell,
  onAddTaskClick,
  onDeleteTask,
  onNavigateToTribunal,
  onOpenResetModal,
  potatoMode,
}) => {
  // Mobile / Desktop View Mode: 'week' (compact 7-day) or 'month' (full 30-day matrix)
  const [viewMode, setViewMode] = useState<'week' | 'month'>('week');
  const [weekOffset, setWeekOffset] = useState(0);

  const [cur, setCur] = useState(new Date());
  const year = cur.getFullYear();
  const month = cur.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const now = new Date();
  const isThisMonth = now.getFullYear() === year && now.getMonth() === month;
  const todayNum = now.getDate();

  // Locked Task Modal State
  const [lockedModal, setLockedModal] = useState<{
    isOpen: boolean;
    task: Task | null;
    penalty: PunishmentRecord | null;
  }>({ isOpen: false, task: null, penalty: null });

  // Interactive Category Filter State
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'Focus' | 'Fitness' | 'Code' | 'Mind'>('all');
  const filteredTasks = useMemo(() => {
    if (categoryFilter === 'all') return tasks;
    return tasks.filter((t) => t.category.toLowerCase() === categoryFilter.toLowerCase());
  }, [tasks, categoryFilter]);

  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to today in Month View on mount or when switching
  const scrollToToday = () => {
    if (!scrollContainerRef.current) return;
    const container = scrollContainerRef.current;
    const colWidth = 36;
    const stickyWidth = window.innerWidth < 640 ? 130 : 220;
    const targetScroll = Math.max(
      0,
      (todayNum - 1) * colWidth - (container.clientWidth - stickyWidth) / 2 + colWidth
    );
    container.scrollTo({ left: targetScroll, behavior: 'smooth' });
  };

  useEffect(() => {
    if (viewMode === 'month' && isThisMonth) {
      const timer = setTimeout(scrollToToday, 120);
      return () => clearTimeout(timer);
    }
  }, [viewMode, month, year]);

  // Handle cell click with lock protection
  const handleClick = (task: Task, dayKey: string, isTodayCell: boolean) => {
    // Check if task is locked by an unresolved punishment
    const pendingPenalty = isTaskLocked(task.id, punishments);
    if (pendingPenalty) {
      setLockedModal({
        isOpen: true,
        task,
        penalty: pendingPenalty,
      });
      return;
    }

    onToggleCell(task.id, dayKey);
    playTactileClick();

    if (isTodayCell && !potatoMode) {
      playCompletionChime();
      setTimeout(() => {
        try {
          confetti({
            particleCount: 28,
            spread: 45,
            origin: { y: 0.85 },
            colors: ['#ffffff', '#a1a1aa', '#52525b']
          });
        } catch {}
      }, 50);
    }
  };

  // Streak calculation
  const streak = (task: Task) => {
    let s = 0;
    const d = new Date();
    const todayK = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
    if (task.history?.[todayK] === 'done') { s++; d.setDate(d.getDate()-1); } else d.setDate(d.getDate()-1);
    for (let i = 0; i < 90; i++) {
      const k = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
      if (task.history?.[k] === 'done') { s++; d.setDate(d.getDate()-1); } else break;
    }
    return s;
  };

  // Calculate 7-day window for Week View (Monday to Sunday)
  const weekDays = (() => {
    const base = new Date();
    const dayOfWeek = base.getDay();
    const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const monday = new Date(base);
    monday.setDate(base.getDate() + diffToMonday + weekOffset * 7);

    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      const y = d.getFullYear();
      const m = d.getMonth();
      const dt = d.getDate();
      const key = `${y}-${String(m + 1).padStart(2, '0')}-${String(dt).padStart(2, '0')}`;
      const isToday = now.getFullYear() === y && now.getMonth() === m && now.getDate() === dt;
      return {
        dateObj: d,
        year: y,
        month: m,
        dayNum: dt,
        dayKey: key,
        wday: WDAYS[d.getDay()],
        isToday,
      };
    });
  })();

  const weekHeaderLabel = (() => {
    const first = weekDays[0];
    const last = weekDays[6];
    if (first.month === last.month) {
      return `${SHORT_MONTHS[first.month]} ${first.dayNum} – ${last.dayNum}, ${first.year}`;
    }
    return `${SHORT_MONTHS[first.month]} ${first.dayNum} – ${SHORT_MONTHS[last.month]} ${last.dayNum}, ${last.year}`;
  })();

  // Today's execution metrics for telemetry ribbon
  const todayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const totalTasks = tasks.length;
  const completedTodayCount = tasks.filter((t) => t.history?.[todayKey] === 'done').length;
  const todayProgressPct = totalTasks > 0 ? Math.round((completedTodayCount / totalTasks) * 100) : 0;
  const is100PctToday = totalTasks > 0 && completedTodayCount === totalTasks;

  return (
    <div className="w-full space-y-3.5 page-enter">
      {/* Header Controls: Month/Week Selector, Mode Toggle, Add Ritual */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 sm:p-4 rounded-2xl liquid-glass border border-white/10">
        
        {/* Left: Month/Week Title & Arrows */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {viewMode === 'week' ? (
            <div className="flex items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-bold font-serif-app tracking-tight text-white">
                {weekHeaderLabel}
              </h2>
              <div className="flex items-center gap-0.5 bg-white/[0.04] p-0.5 rounded-xl border border-white/10">
                <button
                  onClick={() => setWeekOffset((prev) => prev - 1)}
                  className="p-1 rounded-lg opacity-60 hover:opacity-100 hover:bg-white/[0.08] transition-all cursor-pointer"
                  title="Previous Week"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                {weekOffset !== 0 && (
                  <button
                    onClick={() => setWeekOffset(0)}
                    className="px-2 py-0.5 text-[10px] font-mono font-bold text-cyan-400 opacity-90 hover:opacity-100 transition-all cursor-pointer"
                    title="Jump to Current Week"
                  >
                    Today
                  </button>
                )}
                <button
                  onClick={() => setWeekOffset((prev) => prev + 1)}
                  className="p-1 rounded-lg opacity-60 hover:opacity-100 hover:bg-white/[0.08] transition-all cursor-pointer"
                  title="Next Week"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <div className="flex items-baseline gap-2">
                <h2 className="text-xl sm:text-2xl font-bold font-serif-app tracking-tight text-white">
                  {MONTHS[month]}
                </h2>
                <span className="text-lg sm:text-xl font-light font-serif-app opacity-50 text-white">
                  {year}
                </span>
              </div>
              <div className="flex items-center gap-0.5 bg-white/[0.04] p-0.5 rounded-xl border border-white/10">
                <button
                  onClick={() => setCur(new Date(year, month - 1, 1))}
                  className="p-1 rounded-lg opacity-60 hover:opacity-100 hover:bg-white/[0.08] transition-all cursor-pointer"
                  title="Previous Month"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                {isThisMonth && (
                  <button
                    onClick={scrollToToday}
                    className="px-2 py-0.5 text-[10px] font-mono font-bold text-amber-400 opacity-90 hover:opacity-100 transition-all cursor-pointer"
                    title="Center on Today"
                  >
                    Today
                  </button>
                )}
                <button
                  onClick={() => setCur(new Date(year, month + 1, 1))}
                  className="p-1 rounded-lg opacity-60 hover:opacity-100 hover:bg-white/[0.08] transition-all cursor-pointer"
                  title="Next Month"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right: View Toggle (Week / Month) & Add Ritual */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          {/* Segmented View Mode Toggle */}
          <div className="flex items-center p-0.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs font-mono">
            <button
              onClick={() => setViewMode('week')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg transition-all cursor-pointer ${
                viewMode === 'week'
                  ? 'btn-solid-invert font-bold shadow-md'
                  : 'opacity-50 hover:opacity-100 text-white'
              }`}
              title="7-Day Week View (Best for Mobile)"
            >
              <Calendar className="w-3 h-3" />
              <span>Week</span>
            </button>
            <button
              onClick={() => setViewMode('month')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg transition-all cursor-pointer ${
                viewMode === 'month'
                  ? 'btn-solid-invert font-bold shadow-md'
                  : 'opacity-50 hover:opacity-100 text-white'
              }`}
              title="Full 30-Day Month Matrix"
            >
              <Layers className="w-3 h-3" />
              <span>Month</span>
            </button>
          </div>

          <button
            onClick={onAddTaskClick}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl btn-solid-invert text-xs font-mono font-bold tracking-wide transition-all btn-press btn-shimmer cursor-pointer shadow-md"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden xs:inline">Add Ritual</span>
          </button>
        </div>
      </div>

      {/* TODAY'S MOMENTUM & VELOCITY TELEMETRY RIBBON */}
      {tasks.length > 0 && (
        <div className="liquid-glass rounded-2xl p-3.5 sm:p-4 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-mono">
          <div className="flex items-center gap-3.5">
            <div className="relative w-10 h-10 shrink-0 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-white opacity-10"
                  strokeWidth="3.5"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <motion.path
                  className="text-emerald-400"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  stroke="currentColor"
                  fill="none"
                  style={{ filter: 'drop-shadow(0 0 6px rgba(16,185,129,0.7))' }}
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: todayProgressPct / 100 }}
                  transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <span className="absolute text-[10px] font-bold text-white font-mono">
                {todayProgressPct}%
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-bold text-white">
                  {completedTodayCount} of {totalTasks} Rituals Fulfilled Today
                </span>
                {is100PctToday && (
                  <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 animate-pulse">
                    100% COMPLETE
                  </span>
                )}
              </div>
              <div className="text-[10px] opacity-60 font-serif-app italic text-[#d4d4d8]">
                {is100PctToday
                  ? "All daily commitments fulfilled. Mathematical compound secured."
                  : completedTodayCount > 0
                  ? "Execution active. Keep compounding unbroken."
                  : "Start strong today. Zero friction, execute first ritual."}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 self-end sm:self-auto text-[11px] opacity-70">
            <span className="hidden sm:inline-block px-3 py-1 rounded-xl bg-white/[0.04] border border-white/10 text-[10px] text-white">
              Keyboard: <span className="font-bold text-cyan-400">1–4</span> switch tabs
            </span>
          </div>
        </div>
      )}

      {/* INTERACTIVE CATEGORY FILTER BAR */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-2xl liquid-glass border border-white/10 text-xs font-mono">
        <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
          <Filter className="w-3.5 h-3.5 text-cyan-400 shrink-0 mr-1" />
          <span className="text-[10px] uppercase opacity-40 mr-1 hidden sm:inline">Category:</span>
          {(['all', 'Focus', 'Fitness', 'Code', 'Mind'] as const).map((cat) => (
            <button
              key={cat}
              onClick={() => {
                setCategoryFilter(cat);
                playTactileClick();
              }}
              className={`px-3 py-1 rounded-xl text-xs font-mono transition-all cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-white text-black font-bold shadow-sm'
                  : 'bg-white/[0.04] text-white/60 hover:text-white hover:bg-white/[0.08]'
              }`}
            >
              {cat === 'all' ? `All (${tasks.length})` : cat}
            </button>
          ))}
        </div>
        <span className="text-[10px] font-mono text-white/40 shrink-0">
          Showing {filteredTasks.length} Ritual{filteredTasks.length === 1 ? '' : 's'}
        </span>
      </div>

      {/* MATRIX TABLE CONTAINER */}
      <div className="liquid-glass rounded-3xl overflow-hidden border border-white/12 shadow-[0_20px_60px_rgba(0,0,0,0.7)] relative">
        {/* Ambient Radar Laser Scan */}
        <motion.div
          className="absolute left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-cyan-400/35 to-transparent pointer-events-none z-30"
          animate={{ top: ['0%', '100%', '0%'] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
        />
        
        {/* ===================== VIEW 1: WEEK VIEW (100% Screen Fit on Mobile) ===================== */}
        {viewMode === 'week' && (
          <div className="w-full overflow-x-auto">
            <table className="w-full table-fixed border-collapse">
              <thead>
                <tr className="border-b border-white/10 bg-white/[0.02]">
                  {/* Sticky Ritual Column Header */}
                  <th className="sticky left-0 z-20 bg-[#08080a]/95 backdrop-blur-md px-3 py-3 text-left text-[10px] sm:text-[11px] font-mono uppercase tracking-widest text-white/50 w-[140px] sm:w-[220px] border-r border-white/10">
                    Ritual
                  </th>

                  {/* 7 Evenly Distributed Day Columns (Guaranteed 100% screen fit) */}
                  {weekDays.map((wd) => {
                    const dayEntry = journal?.[wd.dayKey];
                    return (
                      <th
                        key={wd.dayKey}
                        className={`text-center py-2.5 px-0.5 border-r border-white/[0.06] transition-colors ${
                          wd.isToday ? 'bg-white/[0.07] font-bold' : ''
                        }`}
                        style={{ width: 'calc((100% - 140px) / 7)' }}
                        title={dayEntry ? `Thought: "${dayEntry.line}" (${dayEntry.mood})` : undefined}
                      >
                        <div className="flex flex-col items-center">
                          <span className="text-[8px] sm:text-[9px] font-mono opacity-40 uppercase text-white">{wd.wday}</span>
                          <span className={`text-[11px] sm:text-xs font-mono ${wd.isToday ? 'font-extrabold text-cyan-400' : 'text-white/70'}`}>
                            {wd.dayNum}
                          </span>
                          {wd.isToday ? (
                            <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 beacon-pulse mt-0.5" />
                          ) : dayEntry ? (
                            <div
                              className={`w-1 h-1 rounded-full mt-0.5 ${
                                dayEntry.mood === 'good'
                                  ? 'bg-emerald-400'
                                  : dayEntry.mood === 'bad'
                                  ? 'bg-rose-400'
                                  : 'bg-white opacity-40'
                              }`}
                            />
                          ) : null}
                        </div>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {filteredTasks.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center">
                      <p className="font-serif-app italic text-sm opacity-40">No rituals match this category filter</p>
                    </td>
                  </tr>
                ) : (
                  filteredTasks.map((task) => {
                    const s = streak(task);
                    const isDay2Risk = isDay2WarningActive(task, now);
                    const locked = isTaskLocked(task.id, punishments);

                    return (
                      <tr key={task.id} className="group hover:bg-white/[0.02] transition-colors">
                        {/* Sticky Ritual Column */}
                        <td className="sticky left-0 z-10 bg-[#08080a]/95 backdrop-blur-md px-3 py-2.5 border-r border-white/10 w-[140px] sm:w-[220px]">
                          <div className="flex flex-col justify-center min-w-0">
                            
                            {/* Row 1: Color Tag + Full Ritual Name */}
                            <div className="flex items-start gap-2 min-w-0">
                              <div
                                className="w-2 h-2 rounded-full shrink-0 mt-1"
                                style={{ backgroundColor: task.colorTag || '#71717a' }}
                              />
                              <span 
                                className="text-[11px] sm:text-xs font-semibold text-white leading-snug break-words"
                                title={task.name}
                              >
                                {task.name}
                              </span>
                            </div>

                            {/* Row 2: Category + Streak + Warning/Lock Badges + Delete */}
                            <div className="flex items-center gap-1.5 pl-4 mt-1 flex-wrap">
                              <span className="text-[9px] opacity-40 font-mono text-white">
                                {task.category}
                              </span>

                              {s > 0 && (
                                <span className="flex items-center gap-0.5 text-[9px] font-mono font-bold text-amber-400">
                                  <Flame className="w-2.5 h-2.5 fill-amber-400" />
                                  {s}d
                                </span>
                              )}

                              {locked ? (
                                <span 
                                  className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-rose-500/20 text-[8px] font-mono text-rose-300 font-bold border border-rose-500/30"
                                  title="Ritual Locked by Tribunal Penalty"
                                >
                                  <Lock className="w-2 h-2" />
                                  Locked
                                </span>
                              ) : isDay2Risk ? (
                                <span 
                                  className="inline-flex items-center gap-0.5 text-[8px] font-mono text-rose-400 font-bold bg-rose-500/15 border border-rose-500/25 px-1.5 py-0.5 rounded"
                                  title="Day 2 Risk: Complete today's target to clear warning!"
                                >
                                  <AlertTriangle className="w-2.5 h-2.5" />
                                  Day 2
                                </span>
                              ) : null}

                              <button
                                onClick={() => onDeleteTask(task.id)}
                                title="Delete ritual"
                                className="opacity-30 hover:opacity-100 hover:text-rose-400 transition-all p-0.5 cursor-pointer ml-auto"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>

                          </div>
                        </td>

                        {/* 7 Day Checkboxes */}
                        {weekDays.map((wd) => {
                          const done = task.history?.[wd.dayKey] === 'done';
                          return (
                            <td
                              key={wd.dayKey}
                              className={`p-1 text-center border-r border-white/[0.05] ${
                                wd.isToday ? 'bg-white/[0.04]' : ''
                              }`}
                            >
                              <button
                                onClick={() => handleClick(task, wd.dayKey, wd.isToday)}
                                className={`w-7 h-7 sm:w-8 sm:h-8 mx-auto rounded-xl flex items-center justify-center transition-all cursor-pointer ${
                                  locked
                                    ? 'opacity-40 cursor-not-allowed bg-rose-500/15 border border-rose-500/35 text-rose-400'
                                    : done
                                    ? 'bg-white text-black font-bold shadow-[0_0_14px_rgba(255,255,255,0.35)] scale-105 active:scale-95'
                                    : 'border border-white/15 bg-white/[0.03] hover:border-white/40 hover:bg-white/[0.08] hover:scale-105 active:scale-95 text-transparent'
                                }`}
                                title={
                                  locked
                                    ? 'Ritual is Locked: Complete punishment in Accountability Tribunal to unlock.'
                                    : `${task.name} (${wd.dayKey}): ${done ? 'Complete' : 'Click to complete'}`
                                }
                              >
                                {locked ? (
                                  <Lock className="w-3.5 h-3.5 text-rose-400" />
                                ) : done ? (
                                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                                ) : null}
                              </button>
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* ===================== VIEW 2: MONTH VIEW (Full 30-Day Matrix) ===================== */}
        {viewMode === 'month' && (
          <div ref={scrollContainerRef} className="overflow-x-auto touch-pan-x">
            <table className="w-full border-collapse min-w-[780px] sm:min-w-[950px]">
              <thead>
                <tr className="border-b border-white/10 bg-white/[0.02]">
                  <th className="sticky left-0 z-20 bg-[#08080a]/95 backdrop-blur-md px-3 py-3 text-left text-[11px] font-mono uppercase tracking-widest text-white/50 w-[140px] sm:w-[220px] border-r border-white/10">
                    Ritual
                  </th>
                  {Array.from({ length: daysInMonth }, (_, i) => {
                    const d = i + 1;
                    const wd = WDAYS[new Date(year, month, d).getDay()];
                    const today = isThisMonth && d === todayNum;
                    const dk = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
                    const dayEntry = journal?.[dk];
                    return (
                      <th
                        key={d}
                        className={`text-center py-2.5 px-1 min-w-[34px] sm:min-w-[36px] border-r border-white/[0.06] transition-colors ${
                          today ? 'bg-white/[0.07] font-bold' : ''
                        }`}
                        title={dayEntry ? `Thought on ${dk}: "${dayEntry.line}" (${dayEntry.mood})` : undefined}
                      >
                        <div className="flex flex-col items-center">
                          <span className="text-[9px] font-mono opacity-40 uppercase text-white">{wd}</span>
                          <span className={`text-xs font-mono ${today ? 'font-extrabold text-cyan-400' : 'text-white/70'}`}>
                            {d}
                          </span>
                          {today ? (
                            <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 beacon-pulse mt-0.5" />
                          ) : dayEntry ? (
                            <div
                              className={`w-1 h-1 rounded-full mt-0.5 ${
                                dayEntry.mood === 'good'
                                  ? 'bg-emerald-400'
                                  : dayEntry.mood === 'bad'
                                  ? 'bg-rose-400'
                                  : 'bg-white opacity-40'
                              }`}
                            />
                          ) : null}
                        </div>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {filteredTasks.length === 0 ? (
                  <tr>
                    <td colSpan={daysInMonth + 1} className="py-14 text-center">
                      <p className="font-serif-app italic text-sm opacity-40">No rituals match this category filter</p>
                    </td>
                  </tr>
                ) : (
                  filteredTasks.map((task) => {
                    const s = streak(task);
                    const isDay2Risk = isDay2WarningActive(task, now);
                    const locked = isTaskLocked(task.id, punishments);

                    return (
                      <tr key={task.id} className="group hover:bg-white/[0.02] transition-colors">
                        <td className="sticky left-0 z-10 bg-[#08080a]/95 backdrop-blur-md px-3 py-2.5 border-r border-white/10 w-[140px] sm:w-[220px]">
                          <div className="flex flex-col justify-center min-w-0">
                            
                            {/* Row 1: Color Tag + Full Ritual Name */}
                            <div className="flex items-start gap-2 min-w-0">
                              <div
                                className="w-2 h-2 rounded-full shrink-0 mt-1"
                                style={{ backgroundColor: task.colorTag || '#71717a' }}
                              />
                              <span 
                                className="text-[11px] sm:text-xs font-semibold text-white leading-snug break-words"
                                title={task.name}
                              >
                                {task.name}
                              </span>
                            </div>

                            {/* Row 2: Category + Streak + Warning/Lock Badges + Delete */}
                            <div className="flex items-center gap-1.5 pl-4 mt-1 flex-wrap">
                              <span className="text-[9px] opacity-40 font-mono text-white">
                                {task.category}
                              </span>

                              {s > 0 && (
                                <span className="flex items-center gap-0.5 text-[9px] font-mono font-bold text-amber-400">
                                  <Flame className="w-2.5 h-2.5 fill-amber-400" />
                                  {s}d
                                </span>
                              )}

                              {locked ? (
                                <span 
                                  className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-rose-500/20 text-[8px] font-mono text-rose-300 font-bold border border-rose-500/30"
                                  title="Ritual Locked by Tribunal Penalty"
                                >
                                  <Lock className="w-2 h-2" />
                                  Locked
                                </span>
                              ) : isDay2Risk ? (
                                <span 
                                  className="inline-flex items-center gap-0.5 text-[8px] font-mono text-rose-400 font-bold bg-rose-500/15 border border-rose-500/25 px-1.5 py-0.5 rounded"
                                  title="Day 2 Risk: Complete today's target to clear warning!"
                                >
                                  <AlertTriangle className="w-2.5 h-2.5" />
                                  Day 2
                                </span>
                              ) : null}

                              <button
                                onClick={() => onDeleteTask(task.id)}
                                title="Delete ritual"
                                className="opacity-30 hover:opacity-100 hover:text-rose-400 transition-all p-0.5 cursor-pointer ml-auto"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>

                          </div>
                        </td>

                        {Array.from({ length: daysInMonth }, (_, i) => {
                          const d = i + 1;
                          const dk = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
                          const done = task.history?.[dk] === 'done';
                          const today = isThisMonth && d === todayNum;

                          return (
                            <td
                              key={dk}
                              className={`p-1 text-center border-r border-white/[0.05] ${
                                today ? 'bg-white/[0.04]' : ''
                              }`}
                            >
                              <button
                                onClick={() => handleClick(task, dk, today)}
                                className={`w-6 h-6 sm:w-7 sm:h-7 mx-auto rounded-lg sm:rounded-xl flex items-center justify-center transition-all cursor-pointer ${
                                  locked
                                    ? 'opacity-40 cursor-not-allowed bg-rose-500/15 border border-rose-500/35 text-rose-400'
                                    : done
                                    ? 'bg-white text-black font-bold shadow-[0_0_12px_rgba(255,255,255,0.3)] scale-105 active:scale-95'
                                    : 'border border-white/15 bg-white/[0.03] hover:border-white/40 hover:bg-white/[0.08] hover:scale-105 active:scale-95 text-transparent'
                                }`}
                                title={
                                  locked
                                    ? 'Ritual is Locked: Complete punishment in Accountability Tribunal to unlock.'
                                    : `${task.name} (${dk}): ${done ? 'Complete' : 'Click to complete'}`
                                }
                              >
                                {locked ? (
                                  <Lock className="w-3 h-3 text-rose-400" />
                                ) : done ? (
                                  <Check className="w-3 h-3 stroke-[3]" />
                                ) : null}
                              </button>
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}

      </div>

      {/* RITUAL LOCKED POPUP MODAL */}
      {lockedModal.isOpen && lockedModal.task && lockedModal.penalty && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/65 backdrop-blur-md page-enter">
          <div 
            className="w-full max-w-md glass-card rounded-3xl p-6 sm:p-7 space-y-4 bg-[var(--bg-app)] text-[var(--text-main)] border border-rose-500/30 shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setLockedModal({ isOpen: false, task: null, penalty: null })}
              className="absolute top-4 right-4 p-1.5 rounded-xl opacity-50 hover:opacity-100 hover:bg-current/[0.05] transition-all cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-400">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold font-serif-app text-current">Ritual Locked</h3>
                <p className="text-[11px] font-mono opacity-50">2-Day Consecutive Breach Penalty Active</p>
              </div>
            </div>

            <p className="text-xs font-serif-app italic opacity-85 leading-relaxed">
              You missed <strong className="text-current not-italic font-mono">"{lockedModal.task.name}"</strong> for 2 consecutive days ({lockedModal.penalty.missedDates.join(', ')}). Under the Chrono discipline protocol, this ritual is frozen until your penalty is served.
            </p>

            <div className="p-3.5 rounded-xl bg-current/[0.03] border border-current/[0.08] text-xs font-serif-app italic text-rose-400 leading-relaxed">
              "{lockedModal.penalty.punishmentText}"
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 flex-wrap">
              <button
                onClick={() => setLockedModal({ isOpen: false, task: null, penalty: null })}
                className="px-3 py-1.5 rounded-xl glass-card text-xs font-mono opacity-70 hover:opacity-100 transition-all cursor-pointer"
              >
                Close
              </button>

              {onOpenResetModal && (
                <button
                  onClick={() => {
                    setLockedModal({ isOpen: false, task: null, penalty: null });
                    onOpenResetModal();
                  }}
                  className="px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-mono font-medium hover:bg-amber-500/20 transition-all cursor-pointer flex items-center gap-1.5"
                  title="Returned after a break? Pardon all penalties and restart fresh today"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Fresh Start Today</span>
                </button>
              )}

              {onNavigateToTribunal && (
                <button
                  onClick={() => {
                    setLockedModal({ isOpen: false, task: null, penalty: null });
                    onNavigateToTribunal();
                  }}
                  className="px-4 py-1.5 rounded-xl btn-solid-invert text-xs font-mono font-medium transition-all btn-press cursor-pointer flex items-center gap-1.5"
                >
                  <Lock className="w-3 h-3" />
                  <span>Go to Tribunal</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
