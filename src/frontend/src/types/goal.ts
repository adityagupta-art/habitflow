// ─── Core domain types for the spreadsheet habit tracker ───────────────────────

export interface Goal {
  id: number;
  title: string;
  description?: string;
  color?: string;
  icon?: string;
  sortOrder: number;
  createdAt: bigint;
  isActive: boolean;
}

export interface Completion {
  goalId: number;
  date: string; // YYYY-MM-DD
  completedAt: bigint;
}

export interface GoalStats {
  goalId: number;
  currentStreak: number;
  bestStreak: number;
  completionRate: number;
  totalCompletions: number;
}

export interface DailyCompletion {
  date: string;
  completionCount: number;
  totalGoals: number;
  rate: number;
}

export interface WeeklyRate {
  weekNumber: number;
  completionRate: number;
}

export interface Analytics {
  year: number;
  month: number;
  dailyCompletions: DailyCompletion[];
  weeklyCompletionRates: WeeklyRate[];
  monthlyCompletionRate: number;
  perGoalStats: GoalStats[];
}

export interface Reward {
  id: number;
  title: string;
  description?: string;
  thresholdType: "monthlyRate" | "streak" | "totalCompletions";
  thresholdValue: number;
  icon?: string;
  createdAt: bigint;
}

export interface RewardStatus {
  reward: Reward;
  isUnlocked: boolean;
  currentValue: number;
}

// ─── Mutation input types ──────────────────────────────────────────────────────

export interface CreateGoalInput {
  title: string;
  description?: string;
  color?: string;
  icon?: string;
}

export interface UpdateGoalInput extends CreateGoalInput {
  id: number;
}

export interface CreateRewardInput {
  title: string;
  description?: string;
  thresholdType: Reward["thresholdType"];
  thresholdValue: number;
  icon?: string;
}

export interface UpdateRewardInput extends CreateRewardInput {
  id: number;
}
