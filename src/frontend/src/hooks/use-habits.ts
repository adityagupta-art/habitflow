import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createActor } from "../backend";
import type {
  Analytics,
  CreateHabitInput,
  Habit,
  HabitCompletion,
  HabitStats,
  UpdateHabitInput,
} from "../types/habit";

// ─── Query keys ────────────────────────────────────────────────────────────────
export const QUERY_KEYS = {
  habits: ["habits"] as const,
  completions: ["completions"] as const,
  habitStats: (id: number) => ["habitStats", id] as const,
  analytics: ["analytics"] as const,
};

// ─── Queries ───────────────────────────────────────────────────────────────────
export function useHabits() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<Habit[]>({
    queryKey: QUERY_KEYS.habits,
    queryFn: async () => {
      if (!actor) return [];
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const result = await (actor as any).getHabits();
      return result as Habit[];
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCompletions() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<HabitCompletion[]>({
    queryKey: QUERY_KEYS.completions,
    queryFn: async () => {
      if (!actor) return [];
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const result = await (actor as any).getCompletions();
      return result as HabitCompletion[];
    },
    enabled: !!actor && !isFetching,
  });
}

export function useHabitStats(id: number) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<HabitStats>({
    queryKey: QUERY_KEYS.habitStats(id),
    queryFn: async () => {
      if (!actor)
        return {
          currentStreak: 0,
          longestStreak: 0,
          totalCompletions: 0,
          completionRate: 0,
        };
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const result = await (actor as any).getHabitStats(id);
      return result as HabitStats;
    },
    enabled: !!actor && !isFetching && id >= 0,
  });
}

export function useAnalytics() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<Analytics>({
    queryKey: QUERY_KEYS.analytics,
    queryFn: async () => {
      if (!actor) {
        return {
          totalHabits: 0,
          activeHabits: 0,
          todayCompleted: 0,
          currentMonthCompletions: 0,
          lastMonthCompletions: 0,
          overallCompletionRate: 0,
        };
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const result = await (actor as any).getAnalytics();
      return result as Analytics;
    },
    enabled: !!actor && !isFetching,
  });
}

// ─── Mutations ─────────────────────────────────────────────────────────────────
export function useCreateHabit() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();

  return useMutation<Habit, Error, CreateHabitInput>({
    mutationFn: async (input) => {
      if (!actor) throw new Error("Not connected");
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const result = await (actor as any).createHabit(
        input.title,
        input.description ? [input.description] : [],
        input.category,
        input.reminderTime ? [input.reminderTime] : [],
      );
      return result as Habit;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: QUERY_KEYS.habits });
      void qc.invalidateQueries({ queryKey: QUERY_KEYS.analytics });
    },
  });
}

export function useUpdateHabit() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();

  return useMutation<Habit | null, Error, UpdateHabitInput>({
    mutationFn: async (input) => {
      if (!actor) throw new Error("Not connected");
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const result = await (actor as any).updateHabit(
        input.id,
        input.title,
        input.description ? [input.description] : [],
        input.category,
        input.reminderTime ? [input.reminderTime] : [],
      );
      // result is Option<Habit> from backend — could be [] or [Habit]
      if (Array.isArray(result) && result.length > 0) return result[0] as Habit;
      return null;
    },
    onSuccess: (_, vars) => {
      void qc.invalidateQueries({ queryKey: QUERY_KEYS.habits });
      void qc.invalidateQueries({ queryKey: QUERY_KEYS.habitStats(vars.id) });
      void qc.invalidateQueries({ queryKey: QUERY_KEYS.analytics });
    },
  });
}

export function useDeleteHabit() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();

  return useMutation<boolean, Error, number>({
    mutationFn: async (id) => {
      if (!actor) throw new Error("Not connected");
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const result = await (actor as any).deleteHabit(id);
      return result as boolean;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: QUERY_KEYS.habits });
      void qc.invalidateQueries({ queryKey: QUERY_KEYS.completions });
      void qc.invalidateQueries({ queryKey: QUERY_KEYS.analytics });
    },
  });
}

export function useMarkComplete() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();

  return useMutation<boolean, Error, { habitId: number; date: string }>({
    mutationFn: async ({ habitId, date }) => {
      if (!actor) throw new Error("Not connected");
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const result = await (actor as any).markComplete(habitId, date);
      return result as boolean;
    },
    onSuccess: (_, vars) => {
      void qc.invalidateQueries({ queryKey: QUERY_KEYS.completions });
      void qc.invalidateQueries({
        queryKey: QUERY_KEYS.habitStats(vars.habitId),
      });
      void qc.invalidateQueries({ queryKey: QUERY_KEYS.analytics });
    },
  });
}
