import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Goal {
    id: GoalId;
    title: string;
    sortOrder: bigint;
    icon?: string;
    createdAt: Timestamp;
    color?: string;
    description?: string;
    isActive: boolean;
}
export interface DailyCompletion {
    total: bigint;
    date: string;
    count: bigint;
}
export type Timestamp = bigint;
export interface GoalStats {
    completionRate: number;
    totalCompletions: bigint;
    goalId: GoalId;
    bestStreak: bigint;
    currentStreak: bigint;
}
export interface Reward {
    id: RewardId;
    title: string;
    icon?: string;
    createdAt: Timestamp;
    description?: string;
    thresholdType: ThresholdType;
    thresholdValue: bigint;
}
export type RewardId = bigint;
export interface Completion {
    completedAt: Timestamp;
    date: string;
    goalId: GoalId;
}
export interface Analytics {
    month: bigint;
    weeklyCompletionRates: Array<WeeklyRate>;
    year: bigint;
    monthlyCompletionRate: number;
    dailyCompletions: Array<DailyCompletion>;
    perGoalStats: Array<GoalStats>;
}
export interface ReorderEntry {
    id: GoalId;
    sortOrder: bigint;
}
export interface RewardStatus {
    reward: Reward;
    currentValue: bigint;
    isUnlocked: boolean;
}
export interface WeeklyRate {
    rate: number;
    week: bigint;
}
export type GoalId = bigint;
export enum ThresholdType {
    streak = "streak",
    totalCompletions = "totalCompletions",
    monthlyRate = "monthlyRate"
}
export interface backendInterface {
    createGoal(title: string, description: string | null, color: string | null, icon: string | null): Promise<Goal>;
    createReward(title: string, description: string | null, thresholdType: ThresholdType, thresholdValue: bigint, icon: string | null): Promise<Reward>;
    deleteGoal(id: bigint): Promise<boolean>;
    deleteReward(id: bigint): Promise<boolean>;
    getAnalytics(year: bigint, month: bigint): Promise<Analytics>;
    getCompletionsByGoal(goalId: bigint): Promise<Array<Completion>>;
    getCompletionsByMonth(year: bigint, month: bigint): Promise<Array<Completion>>;
    getGoalStats(goalId: bigint): Promise<GoalStats>;
    getGoals(): Promise<Array<Goal>>;
    getRewardStatus(): Promise<Array<RewardStatus>>;
    getRewards(): Promise<Array<Reward>>;
    reorderGoals(entries: Array<ReorderEntry>): Promise<void>;
    toggleCompletion(goalId: bigint, date: string): Promise<boolean>;
    updateGoal(id: bigint, title: string, description: string | null, color: string | null, icon: string | null): Promise<Goal | null>;
    updateReward(id: bigint, title: string, description: string | null, thresholdType: ThresholdType, thresholdValue: bigint, icon: string | null): Promise<Reward | null>;
}
