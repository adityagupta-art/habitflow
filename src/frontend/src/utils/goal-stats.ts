import type { Completion, GoalStats } from "../types/goal";
import { dateString, getDaysInMonth, todayString } from "./dates";

/**
 * Derives GoalStats for a single goal within a specific month.
 */
export function deriveGoalStats(
  goalId: number,
  completions: Completion[],
  year: number,
  month: number,
): GoalStats {
  const daysInMonth = getDaysInMonth(year, month);
  const today = todayString();

  const completionSet = new Set(completions.map((c) => c.date));

  // Days elapsed so far in this month
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth() + 1;
  const currentDay = new Date().getDate();
  let daysSoFar = daysInMonth;
  if (year === currentYear && month === currentMonth) {
    daysSoFar = currentDay;
  } else if (
    year > currentYear ||
    (year === currentYear && month > currentMonth)
  ) {
    daysSoFar = 0;
  }

  const monthCompletions = completions.length;
  const completionRate =
    daysSoFar > 0 ? (monthCompletions / daysSoFar) * 100 : 0;

  // Best streak in month
  let bestStreak = 0;
  let streak = 0;
  for (let d = 1; d <= daysInMonth; d++) {
    const ds = dateString(year, month, d);
    if (ds > today) break;
    if (completionSet.has(ds)) {
      streak++;
      if (streak > bestStreak) bestStreak = streak;
    } else {
      streak = 0;
    }
  }

  // Current streak ending at today (backwards)
  let currentStreak = 0;
  for (let d = daysInMonth; d >= 1; d--) {
    const ds = dateString(year, month, d);
    if (ds > today) continue;
    if (completionSet.has(ds)) {
      currentStreak++;
    } else {
      break;
    }
  }

  return {
    goalId,
    currentStreak,
    bestStreak,
    completionRate,
    totalCompletions: monthCompletions,
  };
}
