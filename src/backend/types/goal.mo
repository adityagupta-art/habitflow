import Common "common";

module {
  public type GoalId = Common.GoalId;
  public type RewardId = Common.RewardId;
  public type Timestamp = Common.Timestamp;

  // A user-defined habit/goal — no fixed categories
  public type Goal = {
    id : GoalId;
    title : Text;
    description : ?Text;
    color : ?Text;        // hex color string, e.g. "#4CAF50"
    icon : ?Text;         // emoji, e.g. "🏃"
    sortOrder : Nat;
    createdAt : Timestamp;
    isActive : Bool;
  };

  // A single day's completion record for a goal
  // Key in storage: "<goalId>:<YYYY-MM-DD>"
  public type Completion = {
    goalId : GoalId;
    date : Text;          // YYYY-MM-DD
    completedAt : Timestamp;
  };

  // Input for reorder operations
  public type ReorderEntry = {
    id : GoalId;
    sortOrder : Nat;
  };

  // Per-goal computed statistics
  public type GoalStats = {
    goalId : GoalId;
    currentStreak : Nat;
    bestStreak : Nat;
    completionRate : Float; // 0.0–1.0
    totalCompletions : Nat;
  };

  // One entry in dailyCompletions
  public type DailyCompletion = {
    date : Text;   // YYYY-MM-DD
    count : Nat;   // how many goals completed
    total : Nat;   // total active goals that day
  };

  // One entry in weeklyCompletionRates
  public type WeeklyRate = {
    week : Nat;    // 1-indexed week number within the month
    rate : Float;  // 0.0–1.0
  };

  // Monthly analytics result
  public type Analytics = {
    year : Nat;
    month : Nat;
    dailyCompletions : [DailyCompletion];
    weeklyCompletionRates : [WeeklyRate];
    monthlyCompletionRate : Float;
    perGoalStats : [GoalStats];
  };

  // Threshold type for milestone rewards
  public type ThresholdType = {
    #monthlyRate;       // thresholdValue is a percent integer (0–100)
    #streak;            // thresholdValue is number of consecutive days
    #totalCompletions;  // thresholdValue is total completion count
  };

  // A user-defined milestone reward
  public type Reward = {
    id : RewardId;
    title : Text;
    description : ?Text;
    thresholdType : ThresholdType;
    thresholdValue : Nat;
    icon : ?Text;
    createdAt : Timestamp;
  };

  // Reward with unlock status
  public type RewardStatus = {
    reward : Reward;
    isUnlocked : Bool;
    currentValue : Nat; // current progress toward the threshold
  };
};
