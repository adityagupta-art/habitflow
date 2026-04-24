import Map "mo:core/Map";
import List "mo:core/List";
import Array "mo:core/Array";
import Time "mo:core/Time";
import Types "../types/habit";
import HabitLib "../lib/habit";

mixin (
  habits : List.List<Types.Habit>,
  completions : Map.Map<Text, Types.HabitCompletion>,
  nextId : { var value : Nat },
) {
  public func createHabit(
    title : Text,
    description : ?Text,
    category : Text,
    reminderTime : ?Text,
  ) : async Types.Habit {
    let id = nextId.value;
    nextId.value += 1;
    let habit = HabitLib.newHabit(id, title, description, category, reminderTime, Time.now());
    habits.add(habit);
    habit
  };

  public query func getHabits() : async [Types.Habit] {
    habits.filter(func(h : Types.Habit) : Bool { h.isActive }).toArray()
  };

  public func updateHabit(
    id : Nat,
    title : Text,
    description : ?Text,
    category : Text,
    reminderTime : ?Text,
  ) : async ?Types.Habit {
    var updated : ?Types.Habit = null;
    habits.mapInPlace(func(h : Types.Habit) : Types.Habit {
      if (h.id == id) {
        let newHabit = { h with title; description; category; reminderTime };
        updated := ?newHabit;
        newHabit
      } else {
        h
      }
    });
    updated
  };

  public func deleteHabit(id : Nat) : async Bool {
    var found = false;
    habits.mapInPlace(func(h : Types.Habit) : Types.Habit {
      if (h.id == id) {
        found := true;
        { h with isActive = false }
      } else {
        h
      }
    });
    found
  };

  public func markComplete(habitId : Nat, date : Text) : async Bool {
    let key = HabitLib.completionKey(habitId, date);
    // Idempotent: if already completed, return true without adding a duplicate
    switch (completions.get(key)) {
      case (?_) true;
      case null {
        let completion : Types.HabitCompletion = {
          habitId;
          completedAt = Time.now();
        };
        completions.add(key, completion);
        true
      };
    }
  };

  public query func getCompletions() : async [Types.HabitCompletion] {
    completions.values().toArray()
  };

  public query func getCompletionsByHabit(habitId : Nat) : async [Types.HabitCompletion] {
    HabitLib.completionsByHabit(completions, habitId)
  };

  public query func getHabitStats(habitId : Nat) : async Types.HabitStats {
    HabitLib.calcStats(completions, habits, habitId)
  };

  public query func getAnalytics() : async Types.Analytics {
    HabitLib.calcAnalytics(habits, completions, Time.now())
  };
};
