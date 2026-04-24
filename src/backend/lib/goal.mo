import Map "mo:core/Map";
import List "mo:core/List";
import Array "mo:core/Array";
import Int "mo:core/Int";
import Nat "mo:core/Nat";
import Float "mo:core/Float";
import Types "../types/goal";

module {
  public type Goal = Types.Goal;
  public type Completion = Types.Completion;
  public type GoalStats = Types.GoalStats;
  public type DailyCompletion = Types.DailyCompletion;
  public type WeeklyRate = Types.WeeklyRate;
  public type Analytics = Types.Analytics;
  public type Reward = Types.Reward;
  public type RewardStatus = Types.RewardStatus;

  // Build completion map key from goalId + date
  public func completionKey(goalId : Nat, date : Text) : Text {
    goalId.toText() # ":" # date
  };

  // Parse YYYY-MM-DD into (year, month, day)
  public func parseDate(date : Text) : ?(Int, Int, Int) {
    let parts = date.split(#char '-').toArray();
    if (parts.size() != 3) return null;
    switch (Int.fromText(parts[0]), Int.fromText(parts[1]), Int.fromText(parts[2])) {
      case (?y, ?m, ?d) ?(y, m, d);
      case _ null;
    }
  };

  // Convert (year, month, day) to absolute day integer for streak math
  public func dateToAbsDay(y : Int, m : Int, d : Int) : Int {
    y * 365 + m * 30 + d
  };

  // Derive YYYY-MM-DD date string from nanosecond timestamp
  public func dateFromNs(ns : Int) : Text {
    let seconds : Int = ns / 1_000_000_000;
    let days : Int = seconds / 86400;

    let z = days + 719468;
    let era : Int = if (z >= 0) z / 146097 else (z - 146096) / 146097;
    let doe : Int = z - era * 146097;
    let yoe : Int = (doe - doe / 1460 + doe / 36524 - doe / 146096) / 365;
    let y : Int = yoe + era * 400;
    let doy : Int = doe - (365 * yoe + yoe / 4 - yoe / 100);
    let mp : Int = (5 * doy + 2) / 153;
    let d : Int = doy - (153 * mp + 2) / 5 + 1;
    let m : Int = if (mp < 10) mp + 3 else mp - 9;
    let yr : Int = if (m <= 2) y + 1 else y;

    let yStr = yr.toText();
    let mStr = if (m < 10) "0" # m.toText() else m.toText();
    let dStr = if (d < 10) "0" # d.toText() else d.toText();
    yStr # "-" # mStr # "-" # dStr
  };

  // Zero-pad a number to 2 digits
  public func pad2(n : Int) : Text {
    if (n < 10) "0" # n.toText() else n.toText()
  };

  // Return days in a given month (handles leap years)
  public func daysInMonth(year : Int, month : Int) : Nat {
    let y = Int.abs(year);
    switch (month) {
      case 1 31;
      case 2 {
        let isLeap = (y % 4 == 0 and y % 100 != 0) or (y % 400 == 0);
        if (isLeap) 29 else 28
      };
      case 3 31; case 4 30; case 5 31; case 6 30;
      case 7 31; case 8 31; case 9 30; case 10 31;
      case 11 30; case 12 31;
      case _ 30;
    }
  };

  // Format date as YYYY-MM-DD from Nat year/month/day
  func formatDate(year : Nat, month : Nat, day : Nat) : Text {
    let mStr = if (month < 10) "0" # month.toText() else month.toText();
    let dStr = if (day < 10) "0" # day.toText() else day.toText();
    year.toText() # "-" # mStr # "-" # dStr
  };

  // Compute per-goal stats from completions map
  public func calcGoalStats(
    completions : Map.Map<Text, Completion>,
    goal : Goal,
  ) : GoalStats {
    let goalDates = completions.values()
      .filter(func(c : Completion) : Bool { c.goalId == goal.id })
      .map(func(c : Completion) : Text { c.date })
      .toArray();

    let total = goalDates.size();

    if (total == 0) {
      return {
        goalId = goal.id;
        currentStreak = 0;
        bestStreak = 0;
        completionRate = 0.0;
        totalCompletions = 0;
      };
    };

    let sorted = goalDates.sort(func(a, b) = a.compare(b));

    // Best streak
    var bestStreak : Nat = 1;
    var tempStreak : Nat = 1;
    var i : Nat = 1;
    while (i < sorted.size()) {
      let consecutive = switch (parseDate(sorted[i - 1]), parseDate(sorted[i])) {
        case (?(py, pm, pd), ?(cy, cm, cd)) {
          dateToAbsDay(cy, cm, cd) == dateToAbsDay(py, pm, pd) + 1
        };
        case _ false;
      };
      if (consecutive) {
        tempStreak += 1;
        if (tempStreak > bestStreak) { bestStreak := tempStreak };
      } else {
        tempStreak := 1;
      };
      i += 1;
    };

    // Current streak (backwards from last entry)
    var currentStreak : Nat = 1;
    var j : Nat = sorted.size();
    while (j >= 2) {
      let consecutive = switch (parseDate(sorted[j - 2]), parseDate(sorted[j - 1])) {
        case (?(py, pm, pd), ?(cy, cm, cd)) {
          dateToAbsDay(cy, cm, cd) == dateToAbsDay(py, pm, pd) + 1
        };
        case _ false;
      };
      if (consecutive) {
        currentStreak += 1;
        j -= 1;
      } else {
        j := 0;
      };
    };

    // Completion rate
    let totalDays : Int = switch (parseDate(sorted[0]), parseDate(sorted[sorted.size() - 1])) {
      case (?(fy, fm, fd), ?(ly, lm, ld)) {
        let diff = dateToAbsDay(ly, lm, ld) - dateToAbsDay(fy, fm, fd) + 1;
        if (diff <= 0) 1 else diff
      };
      case _ 1;
    };
    let rate = Float.min(1.0, total.toFloat() / totalDays.toFloat());

    { goalId = goal.id; currentStreak; bestStreak; completionRate = rate; totalCompletions = total }
  };

  // Compute monthly analytics for (year, month)
  public func calcAnalytics(
    goals : List.List<Goal>,
    completions : Map.Map<Text, Completion>,
    year : Nat,
    month : Nat,
  ) : Analytics {
    let activeGoals = goals.filter(func(g : Goal) : Bool { g.isActive });
    let totalGoals = activeGoals.size();

    let monthStr = if (month < 10) "0" # month.toText() else month.toText();
    let monthPrefix = year.toText() # "-" # monthStr;

    let monthCompletions = completions.values()
      .filter(func(c : Completion) : Bool {
        c.date.startsWith(#text monthPrefix)
      })
      .toArray();

    let numDays = daysInMonth(year.toInt(), month.toInt());

    // Daily completions
    let dailyCompletions : [DailyCompletion] = Array.tabulate<DailyCompletion>(
      numDays,
      func(i) {
        let day = i + 1;
        let dateStr = formatDate(year, month, day);
        let count = monthCompletions.filter(func(c : Completion) : Bool { c.date == dateStr }).size();
        { date = dateStr; count; total = totalGoals }
      }
    );

    // Weekly rates: weeks of 7 days (up to 5 weeks)
    let weekTotals = [var 0.0, 0.0, 0.0, 0.0, 0.0];
    let weekDayCounts = [var 0, 0, 0, 0, 0];
    var d : Nat = 0;
    while (d < numDays) {
      let wi = d / 7;
      if (wi < 5) {
        let dateStr = formatDate(year, month, d + 1);
        let cnt = monthCompletions.filter(func(c : Completion) : Bool { c.date == dateStr }).size();
        if (totalGoals > 0) {
          weekTotals[wi] := weekTotals[wi] + cnt.toFloat() / totalGoals.toFloat();
        };
        weekDayCounts[wi] += 1;
      };
      d += 1;
    };
    let weeklyCompletionRates : [WeeklyRate] = Array.tabulate<WeeklyRate>(
      5,
      func(wi) {
        let days = weekDayCounts[wi];
        let rate = if (days == 0) 0.0 else Float.min(1.0, weekTotals[wi] / days.toFloat());
        { week = wi + 1; rate }
      }
    );

    let monthlyCompletionRate : Float = if (totalGoals == 0 or numDays == 0) {
      0.0
    } else {
      Float.min(1.0, monthCompletions.size().toFloat() / (totalGoals * numDays).toFloat())
    };

    let perGoalStats : [GoalStats] = activeGoals.toArray().map<Goal, GoalStats>(
      func(g) { calcGoalStats(completions, g) }
    );

    { year; month; dailyCompletions; weeklyCompletionRates; monthlyCompletionRate; perGoalStats }
  };

  // Compute best-streak across ALL active goals (for reward evaluation)
  public func globalBestStreak(
    goals : List.List<Goal>,
    completions : Map.Map<Text, Completion>,
  ) : Nat {
    var maxStreak : Nat = 0;
    goals.filter(func(g : Goal) : Bool { g.isActive }).forEach(func(g : Goal) {
      let stats = calcGoalStats(completions, g);
      if (stats.currentStreak > maxStreak) {
        maxStreak := stats.currentStreak;
      };
    });
    maxStreak
  };

  // Compute monthly completion rate (0–100 integer percent) for reward evaluation
  public func currentMonthlyRatePct(
    goals : List.List<Goal>,
    completions : Map.Map<Text, Completion>,
    nowNs : Int,
  ) : Nat {
    let today = dateFromNs(nowNs);
    let parts = today.split(#char '-').toArray();
    if (parts.size() < 2) return 0;
    let year = switch (Nat.fromText(parts[0])) { case (?n) n; case null 2024 };
    let month = switch (Nat.fromText(parts[1])) { case (?n) n; case null 1 };
    let analytics = calcAnalytics(goals, completions, year, month);
    Int.abs((analytics.monthlyCompletionRate * 100.0).toInt())
  };

  // Compute total completions across all goals
  public func totalCompletionsCount(
    completions : Map.Map<Text, Completion>,
  ) : Nat {
    completions.size()
  };

  // Evaluate unlock status for a single reward
  public func evalRewardStatus(
    reward : Reward,
    goals : List.List<Goal>,
    completions : Map.Map<Text, Completion>,
    nowNs : Int,
  ) : RewardStatus {
    let currentValue : Nat = switch (reward.thresholdType) {
      case (#monthlyRate) { currentMonthlyRatePct(goals, completions, nowNs) };
      case (#streak) { globalBestStreak(goals, completions) };
      case (#totalCompletions) { totalCompletionsCount(completions) };
    };
    let isUnlocked = currentValue >= reward.thresholdValue;
    { reward; isUnlocked; currentValue }
  };
};
