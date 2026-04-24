import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createActor } from "../backend";
import type {
  Analytics,
  Completion,
  CreateGoalInput,
  CreateRewardInput,
  DailyCompletion,
  Goal,
  GoalStats,
  Reward,
  RewardStatus,
  UpdateGoalInput,
  UpdateRewardInput,
  WeeklyRate,
} from "../types/goal";
import {
  dateString,
  getDaysInMonth,
  isFutureDate,
  todayString,
} from "../utils/dates";

// ─── Query keys ────────────────────────────────────────────────────────────────
export const QUERY_KEYS = {
  goals: ["goals"] as const,
  completions: (year: number, month: number) =>
    ["completions", year, month] as const,
  goalStats: (id: number) => ["goalStats", id] as const,
  analytics: (year: number, month: number) =>
    ["analytics", year, month] as const,
  rewards: ["rewards"] as const,
  rewardStatus: ["rewardStatus"] as const,
};

// ─── Local sample data (used when backend is loading or empty) ─────────────────
const SAMPLE_GOALS: Goal[] = [
  {
    id: 1,
    title: "Morning Meditation",
    color: "#22c55e",
    icon: "🧘",
    sortOrder: 0,
    createdAt: BigInt(0),
    isActive: true,
  },
  {
    id: 2,
    title: "Daily Steps",
    color: "#3b82f6",
    icon: "👟",
    sortOrder: 1,
    createdAt: BigInt(0),
    isActive: true,
  },
  {
    id: 3,
    title: "Read 20 Pages",
    color: "#a855f7",
    icon: "📚",
    sortOrder: 2,
    createdAt: BigInt(0),
    isActive: true,
  },
  {
    id: 4,
    title: "Journaling",
    color: "#f59e0b",
    icon: "📓",
    sortOrder: 3,
    createdAt: BigInt(0),
    isActive: true,
  },
  {
    id: 5,
    title: "Healthy Eating",
    color: "#10b981",
    icon: "🥗",
    sortOrder: 4,
    createdAt: BigInt(0),
    isActive: true,
  },
];

// ─── Helper: derive analytics from goals + completions ────────────────────────
function deriveAnalytics(
  year: number,
  month: number,
  goals: Goal[],
  completions: Completion[],
): Analytics {
  const daysInMonth = getDaysInMonth(year, month);
  const today = todayString();

  // Build set of completion keys
  const completionSet = new Set(
    completions.map((c) => `${c.goalId}:${c.date}`),
  );

  // Per-goal stats
  const perGoalStats: GoalStats[] = goals.map((g) => {
    const monthCompletions = completions.filter(
      (c) =>
        c.goalId === g.id &&
        c.date.startsWith(`${year}-${String(month).padStart(2, "0")}`),
    ).length;

    // Count days up to today in this month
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

    const completionRate =
      daysSoFar > 0 ? (monthCompletions / daysSoFar) * 100 : 0;

    // Streak calculation
    let currentStreak = 0;
    let bestStreak = 0;
    let streak = 0;
    for (let d = 1; d <= daysInMonth; d++) {
      const ds = dateString(year, month, d);
      if (ds > today) break;
      if (completionSet.has(`${g.id}:${ds}`)) {
        streak++;
        if (streak > bestStreak) bestStreak = streak;
        if (ds === today || d === daysInMonth) currentStreak = streak;
      } else {
        if (ds < today) streak = 0;
      }
    }
    // Recalculate currentStreak ending at today
    currentStreak = 0;
    for (let d = daysInMonth; d >= 1; d--) {
      const ds = dateString(year, month, d);
      if (ds > today) continue;
      if (completionSet.has(`${g.id}:${ds}`)) {
        currentStreak++;
      } else {
        break;
      }
    }

    return {
      goalId: g.id,
      currentStreak,
      bestStreak,
      completionRate,
      totalCompletions: monthCompletions,
    };
  });

  // Daily completions
  const dailyCompletions: DailyCompletion[] = [];
  for (let d = 1; d <= daysInMonth; d++) {
    const ds = dateString(year, month, d);
    if (isFutureDate(ds)) break;
    const count = goals.filter((g) =>
      completionSet.has(`${g.id}:${ds}`),
    ).length;
    dailyCompletions.push({
      date: ds,
      completionCount: count,
      totalGoals: goals.length,
      rate: goals.length > 0 ? (count / goals.length) * 100 : 0,
    });
  }

  // Weekly rates (4 weeks)
  const weeklyCompletionRates: WeeklyRate[] = [1, 2, 3, 4].map((wk) => {
    const startDay = (wk - 1) * 7 + 1;
    const endDay = Math.min(wk * 7, daysInMonth);
    const weekDays = dailyCompletions.filter((dc) => {
      const d = Number.parseInt(dc.date.split("-")[2], 10);
      return d >= startDay && d <= endDay;
    });
    const avg =
      weekDays.length > 0
        ? weekDays.reduce((s, d) => s + d.rate, 0) / weekDays.length
        : 0;
    return { weekNumber: wk, completionRate: avg };
  });

  const monthlyCompletionRate =
    dailyCompletions.length > 0
      ? dailyCompletions.reduce((s, d) => s + d.rate, 0) /
        dailyCompletions.length
      : 0;

  return {
    year,
    month,
    dailyCompletions,
    weeklyCompletionRates,
    monthlyCompletionRate,
    perGoalStats,
  };
}

// ─── Preset rewards ────────────────────────────────────────────────────────────
const PRESET_REWARDS: Reward[] = [
  {
    id: 1,
    title: "7-Day Streak",
    description: "Maintain a 7-day streak on any habit",
    thresholdType: "streak",
    thresholdValue: 7,
    icon: "🔥",
    createdAt: BigInt(0),
  },
  {
    id: 2,
    title: "30-Day Mastery",
    description: "Achieve 75% monthly completion rate",
    thresholdType: "monthlyRate",
    thresholdValue: 75,
    icon: "🏆",
    createdAt: BigInt(0),
  },
  {
    id: 3,
    title: "500 Actions",
    description: "Complete 500 total habit checks",
    thresholdType: "totalCompletions",
    thresholdValue: 500,
    icon: "⚡",
    createdAt: BigInt(0),
  },
];

// ─── Local state store (used as fallback when backend unavailable) ─────────────
let localGoals: Goal[] = SAMPLE_GOALS;
let localCompletions: Completion[] = [];
let localRewards: Reward[] = PRESET_REWARDS;
let nextGoalId = 100;
let nextRewardId = 10;

// Pre-fill some completions for current month so the grid looks populated
(function seedCompletions() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  const today = now.getDate();
  const goalIds = [1, 2, 3, 4, 5];
  const patterns: Record<number, number[]> = {
    1: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14],
    2: [1, 2, 3, 5, 6, 8, 9, 10, 11, 12, 13, 14],
    3: [1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12, 13, 14],
    4: [1, 2, 3, 4, 6, 7, 8, 9, 10, 12, 14],
    5: [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14],
  };
  for (const gid of goalIds) {
    for (const day of patterns[gid] || []) {
      if (day <= today) {
        localCompletions.push({
          goalId: gid,
          date: dateString(year, month, day),
          completedAt: BigInt(Date.now()) * BigInt(1_000_000),
        });
      }
    }
  }
})();

// ─── Queries ───────────────────────────────────────────────────────────────────

export function useGoals() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<Goal[]>({
    queryKey: QUERY_KEYS.goals,
    queryFn: async () => {
      if (!actor) return localGoals;
      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const result = await (actor as any).getHabits();
        if (!result || result.length === 0) return localGoals;
        // Map backend Habit to frontend Goal
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        return result.map((h: any, i: number) => ({
          id: Number(h.id),
          title: h.title,
          description: h.description,
          color: undefined,
          icon: undefined,
          sortOrder: i,
          createdAt: BigInt(h.createdAt ?? 0),
          isActive: h.isActive ?? true,
        })) as Goal[];
      } catch {
        return localGoals;
      }
    },
    enabled: !isFetching,
    staleTime: 30_000,
  });
}

export function useCompletionsByMonth(year: number, month: number) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<Completion[]>({
    queryKey: QUERY_KEYS.completions(year, month),
    queryFn: async () => {
      if (!actor) {
        return localCompletions.filter((c) =>
          c.date.startsWith(`${year}-${String(month).padStart(2, "0")}`),
        );
      }
      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const result = await (actor as any).getCompletions();
        if (!result) return [];
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        return (result as any[])
          .map((c) => ({
            goalId: Number(c.habitId ?? c.goalId),
            date:
              c.date ??
              new Date(Number(c.completedAt) / 1_000_000)
                .toISOString()
                .slice(0, 10),
            completedAt: BigInt(c.completedAt ?? 0),
          }))
          .filter((c: Completion) =>
            c.date.startsWith(`${year}-${String(month).padStart(2, "0")}`),
          );
      } catch {
        return localCompletions.filter((c) =>
          c.date.startsWith(`${year}-${String(month).padStart(2, "0")}`),
        );
      }
    },
    enabled: !isFetching,
    staleTime: 10_000,
  });
}

export function useAnalytics(year: number, month: number) {
  const { data: goals = [] } = useGoals();
  const { data: completions = [] } = useCompletionsByMonth(year, month);
  return useQuery<Analytics>({
    queryKey: QUERY_KEYS.analytics(year, month),
    queryFn: () => deriveAnalytics(year, month, goals, completions),
    enabled: goals.length >= 0,
  });
}

export function useGoalStats(goalId: number) {
  const now = new Date();
  const { data: completions = [] } = useCompletionsByMonth(
    now.getFullYear(),
    now.getMonth() + 1,
  );
  const { data: goals = [] } = useGoals();

  return useQuery<GoalStats>({
    queryKey: QUERY_KEYS.goalStats(goalId),
    queryFn: () => {
      const analytics = deriveAnalytics(
        now.getFullYear(),
        now.getMonth() + 1,
        goals,
        completions,
      );
      return (
        analytics.perGoalStats.find((s) => s.goalId === goalId) ?? {
          goalId,
          currentStreak: 0,
          bestStreak: 0,
          completionRate: 0,
          totalCompletions: 0,
        }
      );
    },
    enabled: goalId >= 0,
  });
}

export function useRewards() {
  return useQuery<Reward[]>({
    queryKey: QUERY_KEYS.rewards,
    queryFn: () => localRewards,
    staleTime: Number.POSITIVE_INFINITY,
  });
}

export function useRewardStatus() {
  const now = new Date();
  const { data: analytics } = useAnalytics(
    now.getFullYear(),
    now.getMonth() + 1,
  );
  const { data: rewards = [] } = useRewards();

  return useQuery<RewardStatus[]>({
    queryKey: QUERY_KEYS.rewardStatus,
    queryFn: () => {
      if (!analytics) return [];
      const totalCompletions = analytics.perGoalStats.reduce(
        (s, g) => s + g.totalCompletions,
        0,
      );
      const maxStreak = Math.max(
        0,
        ...analytics.perGoalStats.map((g) => g.currentStreak),
      );
      return rewards.map((r) => {
        let currentValue = 0;
        if (r.thresholdType === "monthlyRate")
          currentValue = analytics.monthlyCompletionRate;
        if (r.thresholdType === "streak") currentValue = maxStreak;
        if (r.thresholdType === "totalCompletions")
          currentValue = totalCompletions;
        return {
          reward: r,
          isUnlocked: currentValue >= r.thresholdValue,
          currentValue,
        };
      });
    },
    enabled: !!analytics,
  });
}

// ─── Mutations ─────────────────────────────────────────────────────────────────

export function useCreateGoal() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();

  return useMutation<Goal, Error, CreateGoalInput>({
    mutationFn: async (input) => {
      if (!actor) {
        const newGoal: Goal = {
          id: nextGoalId++,
          title: input.title,
          description: input.description,
          color: input.color,
          icon: input.icon,
          sortOrder: localGoals.length,
          createdAt: BigInt(Date.now()) * BigInt(1_000_000),
          isActive: true,
        };
        localGoals = [...localGoals, newGoal];
        return newGoal;
      }
      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const result = await (actor as any).createHabit(
          input.title,
          input.description ?? null,
          "general",
          null,
        );
        return {
          id: Number(result.id),
          title: result.title,
          description: result.description,
          sortOrder: localGoals.length,
          createdAt: BigInt(result.createdAt ?? 0),
          isActive: true,
          color: input.color,
          icon: input.icon,
        } as Goal;
      } catch {
        const newGoal: Goal = {
          id: nextGoalId++,
          title: input.title,
          description: input.description,
          color: input.color,
          icon: input.icon,
          sortOrder: localGoals.length,
          createdAt: BigInt(Date.now()) * BigInt(1_000_000),
          isActive: true,
        };
        localGoals = [...localGoals, newGoal];
        return newGoal;
      }
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: QUERY_KEYS.goals });
    },
  });
}

export function useUpdateGoal() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();

  return useMutation<Goal, Error, UpdateGoalInput>({
    mutationFn: async (input) => {
      if (!actor) {
        localGoals = localGoals.map((g) =>
          g.id === input.id
            ? {
                ...g,
                title: input.title,
                description: input.description,
                color: input.color,
                icon: input.icon,
              }
            : g,
        );
        return localGoals.find((g) => g.id === input.id)!;
      }
      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        await (actor as any).updateHabit(
          BigInt(input.id),
          input.title,
          input.description ?? null,
          "general",
          null,
        );
        localGoals = localGoals.map((g) =>
          g.id === input.id ? { ...g, ...input } : g,
        );
        return localGoals.find((g) => g.id === input.id)!;
      } catch {
        localGoals = localGoals.map((g) =>
          g.id === input.id
            ? { ...g, title: input.title, description: input.description }
            : g,
        );
        return localGoals.find((g) => g.id === input.id)!;
      }
    },
    onSuccess: (_, vars) => {
      void qc.invalidateQueries({ queryKey: QUERY_KEYS.goals });
      void qc.invalidateQueries({ queryKey: QUERY_KEYS.goalStats(vars.id) });
    },
  });
}

export function useDeleteGoal() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();

  return useMutation<boolean, Error, number>({
    mutationFn: async (id) => {
      if (!actor) {
        localGoals = localGoals.filter((g) => g.id !== id);
        return true;
      }
      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        await (actor as any).deleteHabit(BigInt(id));
        localGoals = localGoals.filter((g) => g.id !== id);
        return true;
      } catch {
        localGoals = localGoals.filter((g) => g.id !== id);
        return true;
      }
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: QUERY_KEYS.goals });
    },
  });
}

export function useReorderGoals() {
  const qc = useQueryClient();

  return useMutation<void, Error, Goal[]>({
    mutationFn: async (reordered) => {
      localGoals = reordered.map((g, i) => ({ ...g, sortOrder: i }));
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: QUERY_KEYS.goals });
    },
  });
}

export function useToggleCompletion() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();

  return useMutation<
    boolean,
    Error,
    { goalId: number; date: string; isCompleted: boolean }
  >({
    mutationFn: async ({ goalId, date, isCompleted }) => {
      if (isCompleted) {
        // Remove completion
        localCompletions = localCompletions.filter(
          (c) => !(c.goalId === goalId && c.date === date),
        );
        return false;
      }
      // Add completion
      localCompletions = [
        ...localCompletions,
        {
          goalId,
          date,
          completedAt: BigInt(Date.now()) * BigInt(1_000_000),
        },
      ];
      if (actor) {
        try {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          await (actor as any).markComplete(BigInt(goalId), date);
        } catch {
          // already handled locally
        }
      }
      return true;
    },
    onSuccess: (_, vars) => {
      const [yearStr, monthStr] = vars.date.split("-");
      void qc.invalidateQueries({
        queryKey: QUERY_KEYS.completions(Number(yearStr), Number(monthStr)),
      });
      void qc.invalidateQueries({
        queryKey: QUERY_KEYS.goalStats(vars.goalId),
      });
      void qc.invalidateQueries({ queryKey: ["analytics"] });
      void qc.invalidateQueries({ queryKey: QUERY_KEYS.rewardStatus });
    },
  });
}

export function useCreateReward() {
  const qc = useQueryClient();

  return useMutation<Reward, Error, CreateRewardInput>({
    mutationFn: async (input) => {
      const r: Reward = {
        id: nextRewardId++,
        ...input,
        createdAt: BigInt(Date.now()) * BigInt(1_000_000),
      };
      localRewards = [...localRewards, r];
      return r;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: QUERY_KEYS.rewards });
      void qc.invalidateQueries({ queryKey: QUERY_KEYS.rewardStatus });
    },
  });
}

export function useUpdateReward() {
  const qc = useQueryClient();

  return useMutation<Reward, Error, UpdateRewardInput>({
    mutationFn: async (input) => {
      localRewards = localRewards.map((r) =>
        r.id === input.id ? { ...r, ...input } : r,
      );
      return localRewards.find((r) => r.id === input.id)!;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: QUERY_KEYS.rewards });
      void qc.invalidateQueries({ queryKey: QUERY_KEYS.rewardStatus });
    },
  });
}

export function useDeleteReward() {
  const qc = useQueryClient();

  return useMutation<boolean, Error, number>({
    mutationFn: async (id) => {
      localRewards = localRewards.filter((r) => r.id !== id);
      return true;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: QUERY_KEYS.rewards });
      void qc.invalidateQueries({ queryKey: QUERY_KEYS.rewardStatus });
    },
  });
}
