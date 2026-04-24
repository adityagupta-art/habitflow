export interface Habit {
  id: number;
  title: string;
  description?: string;
  category: string;
  reminderTime?: string;
  createdAt: number;
  isActive: boolean;
}

export interface HabitCompletion {
  habitId: number;
  completedAt: number;
}

export interface HabitStats {
  currentStreak: number;
  longestStreak: number;
  totalCompletions: number;
  completionRate: number;
}

export interface Analytics {
  totalHabits: number;
  activeHabits: number;
  todayCompleted: number;
  currentMonthCompletions: number;
  lastMonthCompletions: number;
  overallCompletionRate: number;
}

export interface CreateHabitInput {
  title: string;
  description?: string;
  category: string;
  reminderTime?: string;
}

export interface UpdateHabitInput extends CreateHabitInput {
  id: number;
}
