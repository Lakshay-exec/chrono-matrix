import React, { useState, useEffect } from 'react';
import type { DailyJournalEntry } from '../types';
import { Check, Calendar, BookOpen, RotateCcw, Sparkles, Minus, TrendingDown } from 'lucide-react';
import { JournalHistoryModal } from './JournalHistoryModal';

interface DailyReflectionBarProps {
  journal: Record<string, DailyJournalEntry>;
  onSaveEntry: (entry: DailyJournalEntry) => void;
  onDeleteEntry?: (date: string) => void;
}

export const DailyReflectionBar: React.FC<DailyReflectionBarProps> = ({
  journal,
  onSaveEntry,
  onDeleteEntry,
}) => {
  const todayStr = new Date().toISOString().split('T')[0];
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [line, setLine] = useState('');
  const [mood, setMood] = useState<'good' | 'bad' | 'neutral'>('neutral');
  const [isSavedRecently, setIsSavedRecently] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  const isViewingPast = selectedDate !== todayStr;
  const pastCount = Object.keys(journal).length;

  useEffect(() => {
    const existing = journal[selectedDate];
    if (existing) {
      setLine(existing.line);
      setMood(existing.mood);
    } else {
      setLine('');
      setMood('neutral');
    }
  }, [selectedDate, journal]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!line.trim()) return;

    onSaveEntry({
      date: selectedDate,
      line: line.trim(),
      mood,
    });

    setIsSavedRecently(true);
    setTimeout(() => setIsSavedRecently(false), 2000);
  };

  return (
    <>
      <div className="w-full">
        <div className="liquid-glass line-box-float rounded-2xl px-3.5 sm:px-4 py-2 border border-white/10 transition-all">
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            
            {/* Left: Date + Mood + History */}
            <div className="flex items-center justify-between sm:justify-start gap-2 flex-wrap">
              {/* Date Selector Pill */}
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white/[0.04] border border-white/10 shrink-0">
                <Calendar className="w-3.5 h-3.5 opacity-60 text-cyan-400" />
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  title="Select any date to check or write its daily thought"
                  className="bg-transparent text-[11px] sm:text-xs font-mono font-semibold text-white focus:outline-none cursor-pointer"
                />
                {isViewingPast && (
                  <button
                    type="button"
                    onClick={() => setSelectedDate(todayStr)}
                    title="Jump back to Today"
                    className="p-0.5 rounded hover:bg-white/10 opacity-60 hover:opacity-100 transition-all cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3 text-cyan-400" />
                  </button>
                )}
              </div>

              {/* Mood Selector Pill */}
              <div className="flex items-center gap-1 p-0.5 rounded-xl bg-white/[0.04] border border-white/10 shrink-0">
                <button
                  type="button"
                  onClick={() => setMood('good')}
                  title="Sharp / High Focus"
                  className={`p-1 rounded-lg transition-all cursor-pointer ${
                    mood === 'good'
                      ? 'bg-emerald-500/25 text-emerald-400 font-bold'
                      : 'opacity-40 hover:opacity-80'
                  }`}
                >
                  <Sparkles className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => setMood('neutral')}
                  title="Stoic / Grounded"
                  className={`p-1 rounded-lg transition-all cursor-pointer ${
                    mood === 'neutral'
                      ? 'bg-white/20 text-white font-bold'
                      : 'opacity-40 hover:opacity-80'
                  }`}
                >
                  <Minus className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => setMood('bad')}
                  title="Fatigued / Friction"
                  className={`p-1 rounded-lg transition-all cursor-pointer ${
                    mood === 'bad'
                      ? 'bg-rose-500/25 text-rose-400 font-bold'
                      : 'opacity-40 hover:opacity-80'
                  }`}
                >
                  <TrendingDown className="w-3 h-3" />
                </button>
              </div>

              {/* Journal Archive Button */}
              {pastCount > 0 && (
                <button
                  type="button"
                  onClick={() => setIsHistoryOpen(true)}
                  title="Open Archive"
                  className="flex items-center gap-1 px-2 py-1 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-[10px] font-mono opacity-60 hover:opacity-100 transition-all cursor-pointer shrink-0"
                >
                  <BookOpen className="w-3 h-3" />
                  <span>({pastCount})</span>
                </button>
              )}
            </div>

            {/* Center: Reflection Input Field */}
            <div className="flex-1 min-w-0">
              <input
                type="text"
                value={line}
                onChange={(e) => setLine(e.target.value)}
                placeholder={isViewingPast ? "Write reflection for this past date..." : "One line about today's focus, obstacles, or victories..."}
                maxLength={200}
                className="w-full bg-transparent border-0 px-2 py-1 text-xs sm:text-sm text-white placeholder-white/30 focus:outline-none font-serif-app italic tracking-tight truncate"
              />
            </div>

            {/* Right: Save Button */}
            <div className="shrink-0 flex items-center gap-1.5 self-end sm:self-auto">
              <button
                type="submit"
                disabled={!line.trim()}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-mono font-medium transition-all btn-press cursor-pointer ${
                  isSavedRecently
                    ? 'bg-emerald-500 text-black font-bold shadow-md shadow-emerald-500/20'
                    : line.trim()
                    ? 'btn-solid-invert btn-shimmer'
                    : 'opacity-30 border border-white/10 cursor-not-allowed text-white'
                }`}
              >
                <Check className="w-3.5 h-3.5" />
                <span>{isSavedRecently ? 'Saved' : 'Save'}</span>
              </button>
            </div>

          </form>
        </div>
      </div>

      {isHistoryOpen && (
        <JournalHistoryModal
          journal={journal}
          isOpen={isHistoryOpen}
          onClose={() => setIsHistoryOpen(false)}
          onSelectDate={(date) => {
            setSelectedDate(date);
            setIsHistoryOpen(false);
          }}
          onDeleteEntry={onDeleteEntry}
        />
      )}
    </>
  );
};
