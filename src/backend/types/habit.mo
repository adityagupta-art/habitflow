import Common "common";

module {
  public type HabitId = Common.HabitId;
  public type Timestamp = Common.Timestamp;

  public type Habit = {
    id : HabitId;
    title : Text;
    description : ?Text;
    category : Text;
    reminderTime : ?Text;
    createdAt : Timestamp;
    isActive : Bool;
  };

  public type HabitCompletion = {
    habitId : HabitId;
    completedAt : Timestamp;
  };

  public type HabitStats = {
    currentStreak : Nat;
    longestStreak : Nat;
    totalCompletions : Nat;
    completionRate : Float;
  };

  public type Analytics = {
    totalHabits : Nat;
    activeHabits : Nat;
    todayCompleted : Nat;
    currentMonthCompletions : Nat;
    lastMonthCompletions : Nat;
    overallCompletionRate : Float;
  };
};
