import List "mo:core/List";
import Map "mo:core/Map";
import GoalTypes "types/goal";
import GoalApi "mixins/goal-api";
import Migration "migration";

(with migration = Migration.run)
actor {
  let goals       = List.empty<GoalTypes.Goal>();
  let completions = Map.empty<Text, GoalTypes.Completion>();
  let rewards     = List.empty<GoalTypes.Reward>();
  let nextGoalId   = { var value : Nat = 0 };
  let nextRewardId = { var value : Nat = 0 };

  include GoalApi(goals, completions, rewards, nextGoalId, nextRewardId);
};
