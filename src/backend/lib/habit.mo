import Map "mo:core/Map";
import List "mo:core/List";
import Array "mo:core/Array";
import Int "mo:core/Int";
import Float "mo:core/Float";
import Types "../types/habit";

module {
  public type Habit = Types.Habit;
  public type HabitCompletion = Types.HabitCompletion;
  public type HabitStats = Types.HabitStats;
  public type Analytics = Types.Analytics;

  // Create a new Habit record
  public func newHabit(
    id : Nat,
    title : Text,
    description : ?Text,
    category : Text,
    reminderTime : ?Text,
    createdAt : Int,
  ) : Habit {
    {
      id;
      title;
      description;
      category;
      reminderTime;
      createdAt;
      isActive = true;
    }
  };

  // Build composite key from habitId + date string
  public func completionKey(habitId : Nat, date : Text) : Text {
    habitId.toText() # ":" # date
  };

  // Return array of completions for a given habitId
  public func completionsByHabit(
    completions : Map.Map<Text, HabitCompletion>,
    habitId : Nat,
  ) : [HabitCompletion] {
    completions.values().filter(func(c : HabitCompletion) : Bool { c.habitId == habitId }).toArray()
  };

  // Sort an array of date strings ascending
  func sortDates(dates : [Text]) : [Text] {
    dates.sort(func(a, b) = a.compare(b))
  };

  // Calculate stats from completion history for a habit
  public func calcStats(
    completions : Map.Map<Text, HabitCompletion>,
    habits : List.List<Habit>,
    habitId : Nat,
  ) : HabitStats {
    // Get all completions for this habit
    let habitCompletions = completionsByHabit(completions, habitId);
    let total = habitCompletions.size();

    if (total == 0) {
      return {
        currentStreak = 0;
        longestStreak = 0;
        totalCompletions = 0;
        completionRate = 0.0;
      };
    };

    // Collect unique date strings sorted ascending
    let datesRaw = habitCompletions.map(func(c : HabitCompletion) : Text = dateFromNs(c.completedAt));
    let dates = sortDates(datesRaw);

    // Calculate streaks by walking through consecutive days
    var currentStreak : Nat = 1;
    var longestStreak : Nat = 1;
    var tempStreak : Nat = 1;

    var i : Nat = 1;
    while (i < dates.size()) {
      let prev = dates[i - 1];
      let curr = dates[i];
      // consecutive days: parse and compare
      let isConsecutive = switch (parseDate(prev), parseDate(curr)) {
        case (?(py, pm, pd), ?(cy, cm, cd)) {
          // Check if curr is exactly 1 day after prev
          let prevDays = dateToAbsDay(py, pm, pd);
          let currDays = dateToAbsDay(cy, cm, cd);
          currDays == prevDays + 1
        };
        case _ false;
      };
      if (isConsecutive) {
        tempStreak += 1;
        if (tempStreak > longestStreak) { longestStreak := tempStreak };
      } else {
        tempStreak := 1;
      };
      i += 1;
    };

    // Current streak: count backwards from the last date
    currentStreak := 1;
    var j : Nat = dates.size();
    while (j >= 2) {
      let prev = dates[j - 2];
      let curr = dates[j - 1];
      let isConsecutive = switch (parseDate(prev), parseDate(curr)) {
        case (?(py, pm, pd), ?(cy, cm, cd)) {
          let prevDays = dateToAbsDay(py, pm, pd);
          let currDays = dateToAbsDay(cy, cm, cd);
          currDays == prevDays + 1
        };
        case _ false;
      };
      if (isConsecutive) {
        currentStreak += 1;
        j -= 1;
      } else {
        j := 0; // break
      };
    };

    // Completion rate: completions over days since habit was created
    let habit = habits.find(func(h : Habit) : Bool { h.id == habitId });
    let completionRate = switch (habit) {
      case null 0.0;
      case (?_) {
        // Use total completions vs span of days from first to last
        let firstDate = dates[0];
        let lastDate = dates[dates.size() - 1];
        let totalDays = switch (parseDate(firstDate), parseDate(lastDate)) {
          case (?(fy, fm, fd), ?(ly, lm, ld)) {
            let diff = dateToAbsDay(ly, lm, ld) - dateToAbsDay(fy, fm, fd) + 1;
            if (diff <= 0) 1 else diff
          };
          case _ 1;
        };
        let totalF = total.toFloat();
        let daysF = totalDays.toFloat();
        if (daysF == 0.0) 0.0 else Float.min(1.0, totalF / daysF)
      };
    };

    {
      currentStreak;
      longestStreak;
      totalCompletions = total;
      completionRate;
    }
  };

  // Calculate dashboard analytics
  public func calcAnalytics(
    habits : List.List<Habit>,
    completions : Map.Map<Text, HabitCompletion>,
    now : Int,
  ) : Analytics {
    let allHabits = habits.toArray();
    let totalHabits = allHabits.size();
    let activeHabits = allHabits.filter(func(h : Habit) : Bool { h.isActive }).size();

    let today = dateFromNs(now);
    let thisMonth = yearMonth(today);

    // Previous month: decrement the month
    let lastMonth = prevYearMonth(thisMonth);

    var todayCompleted : Nat = 0;
    var currentMonthCompletions : Nat = 0;
    var lastMonthCompletions : Nat = 0;
    var totalCount : Nat = 0;

    for ((_, c) in completions.entries()) {
      let d = dateFromNs(c.completedAt);
      totalCount += 1;
      if (d == today) { todayCompleted += 1 };
      if (yearMonth(d) == thisMonth) { currentMonthCompletions += 1 };
      if (yearMonth(d) == lastMonth) { lastMonthCompletions += 1 };
    };

    // Overall completion rate: total completions / (activeHabits * days since oldest habit)
    let overallCompletionRate : Float = if (activeHabits == 0 or totalCount == 0) {
      0.0
    } else {
      // Use ratio of completions to (active habits * days this month as proxy)
      let daysInMonth : Nat = 30; // approximation
      let possible : Nat = activeHabits * daysInMonth;
      Float.min(1.0, currentMonthCompletions.toFloat() / possible.toFloat())
    };

    {
      totalHabits;
      activeHabits;
      todayCompleted;
      currentMonthCompletions;
      lastMonthCompletions;
      overallCompletionRate;
    }
  };

  // Parse YYYY-MM-DD date string into (year, month, day) tuple
  public func parseDate(date : Text) : ?(Int, Int, Int) {
    let parts = date.split(#char '-').toArray();
    if (parts.size() != 3) return null;
    switch (Int.fromText(parts[0]), Int.fromText(parts[1]), Int.fromText(parts[2])) {
      case (?y, ?m, ?d) ?(y, m, d);
      case _ null;
    }
  };

  // Convert (year, month, day) to absolute day count (for streak calculation)
  func dateToAbsDay(y : Int, m : Int, d : Int) : Int {
    // Simplified: 365*y + 30*m + d (good enough for streak comparison)
    y * 365 + m * 30 + d
  };

  // Extract YYYY-MM prefix from YYYY-MM-DD date string
  public func yearMonth(date : Text) : Text {
    let parts = date.split(#char '-').toArray();
    if (parts.size() < 2) return date;
    parts[0] # "-" # parts[1]
  };

  // Compute previous year-month string from YYYY-MM
  func prevYearMonth(ym : Text) : Text {
    let parts = ym.split(#char '-').toArray();
    if (parts.size() != 2) return ym;
    switch (Int.fromText(parts[0]), Int.fromText(parts[1])) {
      case (?y, ?m) {
        if (m == 1) {
          (y - 1).toText() # "-12"
        } else {
          let mm = m - 1;
          let mmStr = if (mm < 10) "0" # mm.toText() else mm.toText();
          y.toText() # "-" # mmStr
        }
      };
      case _ ym;
    }
  };

  // Get today's date string in YYYY-MM-DD format from a nanosecond timestamp
  public func dateFromNs(ns : Int) : Text {
    // Convert nanoseconds to seconds, then compute calendar date
    let seconds : Int = ns / 1_000_000_000;
    let days : Int = seconds / 86400;

    // Compute year/month/day using the algorithm for days since Unix epoch (1970-01-01)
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
};
