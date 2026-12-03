import { Ritual, RitualCategory, SanctionRecord } from '../types';
import { getLastNDays, toDateKey } from './dateUtils';

const SANCTION_POOL: Record<RitualCategory, string[]> = {
  Focus: [
    '90-minute zero-notification deep work block with phone in another room.',
    '24-hour social media & short-form video blackout.',
    'Write a 300-word root-cause analysis of what broke your focus.',
  ],
  Fitness: [
    '100 burpees or 5km brisk ruck/run before your next meal.',
    '2-minute cold shower immersion + 50 pushups.',
    '30-minute mobility & core conditioning session.',
  ],
  Code: [
    'Ship one clean, tested refactor or fix without AI autocomplete.',
    '60-minute uninterrupted algorithm or systems reading session.',
    'Document and close 2 lingering technical debt items.',
  ],
  Mind: [
    '20-minute silent meditation with zero audio or guided prompts.',
    'Write 2 pages of unfiltered morning/evening stoic journaling.',
    '1-hour evening analog walk with no headphones.',
  ],
  Habit: [
    'Reset your workspace to immaculate minimalism before sleeping.',
    'Wake 45 minutes earlier tomorrow and complete this ritual first.',
    'Eliminate one comfort indulgence (sugar/caffeine/gaming) for 24h.',
  ],
  Custom: [
    'Complete double volume of this ritual at first waking opportunity.',
    '2-minute cold exposure + written commitment for the next 7 days.',
    '60-minute distraction-free execution block.',
  ],
};

function pickSanction(category: RitualCategory, seed: string): string {
  const options = SANCTION_POOL[category] || SANCTION_POOL.Custom;
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return options[hash % options.length];
}

/**
 * Evaluates the 2-Day Breach Protocol:
 * If a ritual existed at least 2 days before today and neither of the last 2
 * completed days (yesterday and day-before-yesterday) is marked 'done' or 'skipped',
 * and there isn't already an active unserved sanction for that breach window,
 * a new SanctionRecord is issued.
 */
export function evaluateBreaches(
  rituals: Ritual[],
  existingSanctions: SanctionRecord[],
  now: Date = new Date()
): SanctionRecord[] {
  const last3 = getLastNDays(3, now); // [day-2, day-1, today]
  const dayBefore = last3[0];
  const yesterday = last3[1];
  const todayKey = toDateKey(now);

  const newSanctions: SanctionRecord[] = [];

  for (const ritual of rituals) {
    // Only enforce if the ritual was created on or before dayBefore
    if (ritual.createdAt > dayBefore) continue;

    const s1 = ritual.history[dayBefore];
    const s2 = ritual.history[yesterday];

    const missedTwoConsecutive =
      s1 !== 'done' && s1 !== 'skipped' && s2 !== 'done' && s2 !== 'skipped';

    if (!missedTwoConsecutive) continue;

    // Avoid duplicate sanction for the same ritual + same breach window or while an unserved sanction exists
    const alreadyActive = existingSanctions.some(
      (s) =>
        s.ritualId === ritual.id &&
        (!s.served || (s.missedDates[0] === dayBefore && s.missedDates[1] === yesterday))
    );

    if (alreadyActive) continue;

    newSanctions.push({
      id: `sanc-${ritual.id}-${yesterday}`,
      ritualId: ritual.id,
      ritualName: ritual.name,
      category: ritual.category,
      missedDates: [dayBefore, yesterday],
      sanctionText: pickSanction(ritual.category, `${ritual.id}-${todayKey}`),
      assignedAt: now.toISOString(),
      served: false,
    });
  }

  return newSanctions;
}

/**
 * Calculates current active streak for a ritual ending today or yesterday.
 */
export function calculateRitualStreak(ritual: Ritual, now: Date = new Date()): number {
  const days = getLastNDays(365, now);
  let streak = 0;
  // Walk backwards from today; allow today to be unchecked if yesterday was done
  let i = days.length - 1;
  if (ritual.history[days[i]] !== 'done') {
    i--;
  }
  while (i >= 0 && ritual.history[days[i]] === 'done') {
    streak++;
    i--;
  }
  return streak;
}
