export type RitualCategory = 'Focus' | 'Fitness' | 'Code' | 'Mind' | 'Habit' | 'Custom';

export type CellState = 'done' | 'skipped' | 'missed';

export interface Ritual {
  id: string;
  name: string;
  category: RitualCategory;
  createdAt: string; // YYYY-MM-DD
  history: Record<string, CellState>; // YYYY-MM-DD -> state
}

export type SleepQuality = 'Deep' | 'Restful' | 'Fragmented' | 'Restless';

export interface SleepRecord {
  id: string;
  date: string; // YYYY-MM-DD
  bedTime: string; // HH:mm
  wakeTime: string; // HH:mm
  durationHours: number;
  quality: SleepQuality;
  isNap?: boolean;
  steps?: number;
  activeMinutes?: number;
  notes?: string;
}

export interface SanctionRecord {
  id: string;
  ritualId: string;
  ritualName: string;
  category: RitualCategory;
  missedDates: [string, string];
  sanctionText: string;
  assignedAt: string; // ISO
  served: boolean;
  servedAt?: string;
}

export interface DailyReflection {
  date: string; // YYYY-MM-DD
  line: string;
  mood: 'good' | 'neutral' | 'bad';
}

export type ThemeMode = 'dark' | 'light';

export type PillarId = 'matrix' | 'curve' | 'sleep' | 'tribunal';

export interface ChronoState {
  rituals: Ritual[];
  sleepRecords: SleepRecord[];
  sanctions: SanctionRecord[];
  reflections: Record<string, DailyReflection>;
  theme: ThemeMode;
  potatoMode: boolean;
}
