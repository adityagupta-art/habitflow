import Map "mo:core/Map";
import List "mo:core/List";
import Array "mo:core/Array";
import Nat "mo:core/Nat";
import Order "mo:core/Order";
import Time "mo:core/Time";
import Types "../types/goal";
import GoalLib "../lib/goal";

mixin (
  goals : List.List<Types.Goal>,
  completions : Map.Map<Text, Types.Completion>,
  rewards : List.List<Types.Reward>,
  nextGoalId : { var value : Nat },
  nextRewardId : { var value : Nat },
) {

  // Seed 3 preset rewards on first run if rewards list is empty
  func seedRewardsIfEmpty() {
    if (rewards.size() == 0) {
      let now = Time.now();
      rewards.add({
        id = 0;
        title = "Consistency Star";
        description = ?"Reach 80% monthly completion rate";
        thresholdType = #monthlyRate;
        thresholdValue = 80;
        icon = ?"⭐";
        createdAt = now;
      });
      rewards.add({
        id = 1;
        title = "Week Warrior";
        description = ?"Maintain a 7-day streak on any goal";
        thresholdType = #streak;
        thresholdValue = 7;
        icon = ?"🏆";
        createdAt = now;
      });
      rewards.add({
        id = 2;
        title = "Century Club";
        description = ?"Complete 100 total habit check-ins";
        thresholdType = #totalCompletions;
        thresholdValue = 100;
        icon = ?"💯";
        createdAt = now;
      });
      nextRewardId.value := 3;
    };
  };

  // ── Goals ──────────────────────────────────────────────────────────────────

  public func createGoal(
    title : Text,
    description : ?Text,
    color : ?Text,
    icon : ?Text,
  ) : async Types.Goal {
    let id = nextGoalId.value;
    nextGoalId.value += 1;
    let sortOrder = goals.size();
    let goal : Types.Goal = {
      id;
      title;
      description;
      color;
      icon;
      sortOrder;
      createdAt = Time.now();
      isActive = true;
    };
    goals.add(goal);
    goal
  };

  public query func getGoals() : async [Types.Goal] {
    let active = goals.filter(func(g : Types.Goal) : Bool { g.isActive });
    let sorted = active.sort(func(a : Types.Goal, b : Types.Goal) : Order.Order = Nat.compare(a.sortOrder, b.sortOrder));
    sorted.toArray()
  };

  public func updateGoal(
    id : Nat,
    title : Text,
    description : ?Text,
    color : ?Text,
    icon : ?Text,
  ) : async ?Types.Goal {
    var updated : ?Types.Goal = null;
    goals.mapInPlace(func(g : Types.Goal) : Types.Goal {
      if (g.id == id and g.isActive) {
        let newGoal = { g with title; description; color; icon };
        updated := ?newGoal;
        newGoal
      } else {
        g
      }
    });
    updated
  };

  public func deleteGoal(id : Nat) : async Bool {
    var found = false;
    goals.mapInPlace(func(g : Types.Goal) : Types.Goal {
      if (g.id == id) {
        found := true;
        { g with isActive = false }
      } else {
        g
      }
    });
    found
  };

  public func reorderGoals(entries : [Types.ReorderEntry]) : async () {
    goals.mapInPlace(func(g : Types.Goal) : Types.Goal {
      switch (entries.find(func(e : Types.ReorderEntry) : Bool { e.id == g.id })) {
        case (?entry) { { g with sortOrder = entry.sortOrder } };
        case null g;
      }
    });
  };

  // ── Completions ────────────────────────────────────────────────────────────

  // Toggle completion for a goal on a specific date.
  // Returns true if the goal is now completed, false if it was unmarked.
  public func toggleCompletion(goalId : Nat, date : Text) : async Bool {
    let key = GoalLib.completionKey(goalId, date);
    switch (completions.get(key)) {
      case (?_) {
        completions.remove(key);
        false
      };
      case null {
        completions.add(key, { goalId; date; completedAt = Time.now() });
        true
      };
    }
  };

  // Get all completions for a given month (year + month, 1-indexed)
  public query func getCompletionsByMonth(year : Nat, month : Nat) : async [Types.Completion] {
    let monthStr = if (month < 10) "0" # month.toText() else month.toText();
    let prefix = year.toText() # "-" # monthStr;
    completions.values()
      .filter(func(c : Types.Completion) : Bool {
        c.date.startsWith(#text prefix)
      })
      .toArray()
  };

  // Get all completions for a specific goal
  public query func getCompletionsByGoal(goalId : Nat) : async [Types.Completion] {
    completions.values()
      .filter(func(c : Types.Completion) : Bool { c.goalId == goalId })
      .toArray()
  };

  // ── Stats & Analytics ──────────────────────────────────────────────────────

  public query func getGoalStats(goalId : Nat) : async Types.GoalStats {
    switch (goals.find(func(g : Types.Goal) : Bool { g.id == goalId })) {
      case (?goal) { GoalLib.calcGoalStats(completions, goal) };
      case null {
        { goalId; currentStreak = 0; bestStreak = 0; completionRate = 0.0; totalCompletions = 0 }
      };
    }
  };

  public query func getAnalytics(year : Nat, month : Nat) : async Types.Analytics {
    GoalLib.calcAnalytics(goals, completions, year, month)
  };

  // ── Rewards ────────────────────────────────────────────────────────────────

  public func createReward(
    title : Text,
    description : ?Text,
    thresholdType : Types.ThresholdType,
    thresholdValue : Nat,
    icon : ?Text,
  ) : async Types.Reward {
    seedRewardsIfEmpty();
    let id = nextRewardId.value;
    nextRewardId.value += 1;
    let reward : Types.Reward = {
      id;
      title;
      description;
      thresholdType;
      thresholdValue;
      icon;
      createdAt = Time.now();
    };
    rewards.add(reward);
    reward
  };

  public query func getRewards() : async [Types.Reward] {
    rewards.toArray()
  };

  public func updateReward(
    id : Nat,
    title : Text,
    description : ?Text,
    thresholdType : Types.ThresholdType,
    thresholdValue : Nat,
    icon : ?Text,
  ) : async ?Types.Reward {
    var updated : ?Types.Reward = null;
    rewards.mapInPlace(func(r : Types.Reward) : Types.Reward {
      if (r.id == id) {
        let newReward = { r with title; description; thresholdType; thresholdValue; icon };
        updated := ?newReward;
        newReward
      } else {
        r
      }
    });
    updated
  };

  public func deleteReward(id : Nat) : async Bool {
    var found = false;
    let remaining = rewards.filter(func(r : Types.Reward) : Bool {
      if (r.id == id) { found := true; false } else true
    });
    if (found) {
      rewards.clear();
      rewards.append(remaining);
    };
    found
  };

  public func getRewardStatus() : async [Types.RewardStatus] {
    seedRewardsIfEmpty();
    let now = Time.now();
    rewards.toArray().map<Types.Reward, Types.RewardStatus>(
      func(r) { GoalLib.evalRewardStatus(r, goals, completions, now) }
    )
  };
};
