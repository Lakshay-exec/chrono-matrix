import { ChronoState, Ritual } from '../types';
import { getLastNDays, toDateKey } from './dateUtils';

const STORAGE_KEY = 'chrono_matrix_state_v1';

function createSeedRituals(): Ritual[] {
  const days = getLastNDays(14);
  const created = days[0];

  const makeHistory = (pattern: number[]) => {
    const h: Record<string, 'done' | 'missed'> = {};
    days.forEach((d, idx) => {
      if (idx === days.length - 1) return; // leave today open for user action
      if (pattern[idx % pattern.length] === 1) {
        h[d] = 'done';
      }
    });
    return h;
  };

  return [
    {
      id: 'ritual-deep-work',
      name: '90m Deep Focus Block',
      category: 'Focus',
      createdAt: created,
      history: makeHistory([1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1]),
    },
    {
      id: 'ritual-code-ship',
      name: 'Ship Production Code',
      category: 'Code',
      createdAt: created,
      history: makeHistory([1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1]),
    },
    {
      id: 'ritual-conditioning',
      name: 'Strength & Conditioning',
      category: 'Fitness',
      createdAt: created,
      history: makeHistory([1, 0, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1]),
    },
    {
      id: 'ritual-stillness',
      name: '20m Silent Stillness',
      category: 'Mind',
      createdAt: created,
      history: makeHistory([1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 0]),
    },
  ];
}

export function getDefaultState(): ChronoState {
  const today = toDateKey();
  const days = getLastNDays(7);
  return {
    rituals: createSeedRituals(),
    sleepRecords: [
      {
        id: 'sleep-seed-1',
        date: days[4],
        bedTime: '23:15',
        wakeTime: '06:45',
        durationHours: 7.5,
        quality: 'Restful',
        steps: 8420,
        activeMinutes: 45,
      },
      {
        id: 'sleep-seed-2',
        date: days[5],
        bedTime: '22:50',
        wakeTime: '06:35',
        durationHours: 7.75,
        quality: 'Deep',
        steps: 10350,
        activeMinutes: 60,
      },
    ],
    sanctions: [],
    reflections: {
      [today]: {
        date: today,
        line: '',
        mood: 'neutral',
      },
    },
    theme: 'dark',
    potatoMode: false,
  };
}

export function loadState(): ChronoState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw) as Partial<ChronoState>;
    const fallback = getDefaultState();
    return {
      rituals: Array.isArray(parsed.rituals) ? parsed.rituals : fallback.rituals,
      sleepRecords: Array.isArray(parsed.sleepRecords) ? parsed.sleepRecords : fallback.sleepRecords,
      sanctions: Array.isArray(parsed.sanctions) ? parsed.sanctions : [],
      reflections: parsed.reflections ?? fallback.reflections,
      theme: parsed.theme === 'light' ? 'light' : 'dark',
      potatoMode: Boolean(parsed.potatoMode),
    };
  } catch {
    return getDefaultState();
  }
}

export function saveState(state: ChronoState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}
