import Map "mo:core/Map";
import List "mo:core/List";
import GoalTypes "./types/goal";

module {
  // ── Old types (copied from .old/src/backend/types/habit.mo) ─────────────────

  type OldHabitId = Nat;
  type OldTimestamp = Int;

  type OldHabit = {
    id : OldHabitId;
    title : Text;
    description : ?Text;
    category : Text;
    reminderTime : ?Text;
    createdAt : OldTimestamp;
    isActive : Bool;
  };

  type OldCompletion = {
    habitId : OldHabitId;
    completedAt : OldTimestamp;
  };

  // ── State shapes ─────────────────────────────────────────────────────────────

  type OldActor = {
    habits : List.List<OldHabit>;
    completions : Map.Map<Text, OldCompletion>;
    nextId : { var value : Nat };
  };

  type NewActor = {
    goals : List.List<GoalTypes.Goal>;
    completions : Map.Map<Text, GoalTypes.Completion>;
    rewards : List.List<GoalTypes.Reward>;
    nextGoalId : { var value : Nat };
    nextRewardId : { var value : Nat };
  };

  // ── Migration ─────────────────────────────────────────────────────────────────

  public func run(old : OldActor) : NewActor {
    // Migrate habits → goals
    let goals = old.habits.map<OldHabit, GoalTypes.Goal>(
      func(h) {
        {
          id = h.id;
          title = h.title;
          description = h.description;
          color = null;
          icon = null;
          sortOrder = h.id;   // preserve insertion order
          createdAt = h.createdAt;
          isActive = h.isActive;
        }
      }
    );

    // Migrate completions: old key = "<habitId>:<YYYY-MM-DD>", same format in new.
    // Old value had no `date` field — extract date from the key.
    let completions = old.completions.map<Text, OldCompletion, GoalTypes.Completion>(
      func(key, c) {
        // Key format: "<habitId>:<date>"
        let date = switch (key.split(#char ':').toArray()) {
          case arr {
            if (arr.size() >= 2) {
              // date is everything after the first ':'
              arr[1]
            } else {
              ""
            }
          };
        };
        {
          goalId = c.habitId;
          date;
          completedAt = c.completedAt;
        }
      }
    );

    {
      goals;
      completions;
      rewards = List.empty<GoalTypes.Reward>();
      nextGoalId = { var value = old.nextId.value };
      nextRewardId = { var value = 0 };
    }
  };
};
