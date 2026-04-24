import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ChevronLeft,
  ChevronRight,
  Flame,
  Target,
  TrendingUp,
  Trophy,
} from "lucide-react";
import { motion } from "motion/react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useMonth } from "../contexts/month-context";
import { useAnalytics, useGoals } from "../hooks/use-goals";
import type { Analytics, Goal } from "../types/goal";
import { formatStreak, monthLabel } from "../utils/dates";

// ─── Color tokens matching green/blue/gray scheme ─────────────────────────────
const COLOR_COMPLETED = "oklch(0.65 0.19 142)";
const COLOR_PROGRESS = "oklch(0.65 0.18 259)";
const COLOR_MISSED = "oklch(0.5 0.02 0)";

// ─── Stat Card ────────────────────────────────────────────────────────────────
interface StatCardProps {
  label: string;
  value: string;
  icon: React.ReactNode;
  accent: "green" | "blue" | "purple" | "orange";
  delay?: number;
}

const ACCENT_CLASSES: Record<string, string> = {
  green: "bg-success/10 text-success border-success/20",
  blue: "bg-info/10 text-info border-info/20",
  purple: "bg-primary/10 text-primary border-primary/20",
  orange: "bg-accent/10 text-accent border-accent/20",
};

function StatCard({ label, value, icon, accent, delay = 0 }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
    >
      <Card className="p-4 flex items-center gap-4 border border-border bg-card shadow-sm">
        <div className={`p-3 rounded-xl border ${ACCENT_CLASSES[accent]}`}>
          {icon}
        </div>
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide truncate">
            {label}
          </p>
          <p className="text-2xl font-display font-bold text-foreground leading-none mt-0.5">
            {value}
          </p>
        </div>
      </Card>
    </motion.div>
  );
}

// ─── Donut Chart ──────────────────────────────────────────────────────────────
function DonutChart({ analytics }: { analytics: Analytics }) {
  const weekly = analytics.weeklyCompletionRates;
  const avgCompleted =
    weekly.length > 0
      ? weekly.reduce((s, w) => s + w.completionRate, 0) / weekly.length
      : 0;
  const avgMissed = 100 - avgCompleted;

  const donutData = [
    {
      name: "Completed",
      value: Math.round(avgCompleted),
      color: COLOR_COMPLETED,
    },
    { name: "Missed", value: Math.round(avgMissed), color: COLOR_MISSED },
  ];

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative w-40 h-40">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={donutData}
              cx="50%"
              cy="50%"
              innerRadius={48}
              outerRadius={68}
              paddingAngle={2}
              dataKey="value"
              strokeWidth={0}
            >
              {donutData.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-2xl font-display font-bold text-foreground">
            {Math.round(avgCompleted)}%
          </span>
          <span className="text-xs text-muted-foreground">Complete</span>
        </div>
      </div>
      <div className="flex flex-col gap-1.5 w-full">
        {donutData.map((d) => (
          <div key={d.name} className="flex items-center gap-2 text-sm">
            <span
              className="w-3 h-3 rounded-full flex-shrink-0"
              style={{ background: d.color }}
            />
            <span className="text-muted-foreground flex-1">{d.name}</span>
            <span className="font-mono font-medium text-foreground">
              {d.value}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Line Chart ───────────────────────────────────────────────────────────────
interface LineTooltipProps {
  active?: boolean;
  payload?: Array<{ value: number }>;
  label?: string;
}

function LineTooltip({ active, payload, label }: LineTooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-card border border-border rounded-lg px-3 py-2 shadow-lg text-sm">
      <p className="text-muted-foreground">Day {label}</p>
      <p className="font-semibold text-foreground">
        {Math.round(payload[0].value)}%
      </p>
    </div>
  );
}

function MonthlyLineChart({ analytics }: { analytics: Analytics }) {
  const data = analytics.dailyCompletions.map((dc) => ({
    day: Number(dc.date.split("-")[2]),
    rate: Math.round(dc.rate),
  }));

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-36 text-muted-foreground text-sm">
        No data yet for this month
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={160}>
      <LineChart
        data={data}
        margin={{ top: 8, right: 8, bottom: 0, left: -24 }}
      >
        <defs>
          <linearGradient id="lineGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={COLOR_COMPLETED} stopOpacity={0.3} />
            <stop offset="100%" stopColor={COLOR_COMPLETED} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid
          strokeDasharray="3 3"
          stroke="oklch(0.88 0.01 0 / 0.3)"
          vertical={false}
        />
        <XAxis
          dataKey="day"
          tick={{ fontSize: 11, fill: "oklch(0.5 0 0)" }}
          axisLine={false}
          tickLine={false}
          interval="preserveStartEnd"
        />
        <YAxis
          domain={[0, 100]}
          tick={{ fontSize: 11, fill: "oklch(0.5 0 0)" }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v) => `${v}%`}
        />
        <Tooltip content={<LineTooltip />} />
        <Line
          type="monotone"
          dataKey="rate"
          stroke={COLOR_COMPLETED}
          strokeWidth={2.5}
          dot={{ r: 3, fill: COLOR_COMPLETED, strokeWidth: 0 }}
          activeDot={{ r: 5, fill: COLOR_COMPLETED, strokeWidth: 0 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

// ─── Bar Chart ────────────────────────────────────────────────────────────────
interface BarTooltipProps {
  active?: boolean;
  payload?: Array<{ value: number }>;
  label?: string;
}

function BarTooltip({ active, payload, label }: BarTooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-card border border-border rounded-lg px-3 py-2 shadow-lg text-sm max-w-[160px]">
      <p className="text-muted-foreground truncate">{label}</p>
      <p className="font-semibold text-foreground">
        {Math.round(payload[0].value)}%
      </p>
    </div>
  );
}

function GoalBarChart({
  analytics,
  goals,
}: {
  analytics: Analytics;
  goals: Goal[];
}) {
  const data = analytics.perGoalStats
    .map((gs) => {
      const goal = goals.find((g) => g.id === gs.goalId);
      return {
        name: goal?.title ?? `Goal ${gs.goalId}`,
        rate: Math.round(gs.completionRate),
        color:
          gs.completionRate >= 70
            ? COLOR_COMPLETED
            : gs.completionRate >= 40
              ? COLOR_PROGRESS
              : COLOR_MISSED,
      };
    })
    .sort((a, b) => b.rate - a.rate);

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-36 text-muted-foreground text-sm">
        No goals to display
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={Math.max(180, data.length * 40)}>
      <BarChart
        data={data}
        layout="vertical"
        margin={{ top: 0, right: 40, bottom: 0, left: 0 }}
        barSize={14}
      >
        <CartesianGrid
          strokeDasharray="3 3"
          stroke="oklch(0.88 0.01 0 / 0.3)"
          horizontal={false}
        />
        <XAxis
          type="number"
          domain={[0, 100]}
          tick={{ fontSize: 11, fill: "oklch(0.5 0 0)" }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v) => `${v}%`}
        />
        <YAxis
          type="category"
          dataKey="name"
          tick={{ fontSize: 11, fill: "oklch(0.5 0 0)" }}
          axisLine={false}
          tickLine={false}
          width={110}
        />
        <Tooltip
          content={<BarTooltip />}
          cursor={{ fill: "oklch(0.5 0 0 / 0.05)" }}
        />
        <Bar dataKey="rate" radius={[0, 6, 6, 0]}>
          {data.map((entry) => (
            <Cell key={entry.name} fill={entry.color} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

// ─── Best Streak Card ─────────────────────────────────────────────────────────
function BestStreakCard({
  analytics,
  goals,
}: {
  analytics: Analytics;
  goals: Goal[];
}) {
  const best = analytics.perGoalStats.reduce(
    (acc, gs) => (gs.currentStreak > acc.currentStreak ? gs : acc),
    analytics.perGoalStats[0] ?? null,
  );

  if (!best || best.currentStreak === 0) {
    return (
      <Card
        className="p-4 border border-border bg-card"
        data-ocid="analytics.best_streak.empty_state"
      >
        <p className="text-sm text-muted-foreground text-center py-4">
          Start completing habits to build streaks!
        </p>
      </Card>
    );
  }

  const goal = goals.find((g) => g.id === best.goalId);

  return (
    <Card
      className="p-4 border border-success/30 bg-success/5 flex items-center gap-3"
      data-ocid="analytics.best_streak.card"
    >
      <div className="p-2 rounded-lg bg-success/20 text-success">
        <Flame className="w-5 h-5" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs text-muted-foreground uppercase tracking-wide font-medium">
          Best Active Streak
        </p>
        <p className="font-display font-semibold text-foreground truncate">
          {goal?.icon ? `${goal.icon} ` : ""}
          {goal?.title ?? "Unknown"}
        </p>
        <p className="text-sm text-success font-mono font-semibold">
          🔥 {formatStreak(best.currentStreak)}
        </p>
      </div>
      <div className="text-right flex-shrink-0">
        <p className="text-xs text-muted-foreground">Best ever</p>
        <p className="font-mono font-bold text-foreground">
          {best.bestStreak}d
        </p>
      </div>
    </Card>
  );
}

// ─── Loading skeleton ─────────────────────────────────────────────────────────
function AnalyticsSkeleton() {
  return (
    <div className="p-4 space-y-5" data-ocid="analytics.loading_state">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-20 rounded-xl" />
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Skeleton className="h-56 rounded-xl" />
        <Skeleton className="h-56 rounded-xl" />
      </div>
      <Skeleton className="h-48 rounded-xl" />
      <Skeleton className="h-20 rounded-xl" />
    </div>
  );
}

// ─── Empty state ──────────────────────────────────────────────────────────────
function AnalyticsEmptyState() {
  return (
    <div
      className="flex flex-col items-center justify-center py-20 text-center px-6"
      data-ocid="analytics.empty_state"
    >
      <div className="p-4 rounded-2xl bg-muted mb-4">
        <Target className="w-10 h-10 text-muted-foreground" />
      </div>
      <h3 className="font-display font-semibold text-xl text-foreground mb-2">
        No habits yet
      </h3>
      <p className="text-muted-foreground text-sm max-w-xs">
        Head to the Dashboard to create your first habit and start tracking
        progress here.
      </p>
    </div>
  );
}

// ─── Month Navigation ─────────────────────────────────────────────────────────
function MonthNav() {
  const { selectedYear, selectedMonth, goToPrevMonth, goToNextMonth } =
    useMonth();

  const isCurrentMonth = (() => {
    const now = new Date();
    return (
      selectedYear === now.getFullYear() && selectedMonth === now.getMonth() + 1
    );
  })();

  return (
    <div className="flex items-center gap-2" data-ocid="analytics.month_nav">
      <button
        type="button"
        onClick={goToPrevMonth}
        className="p-1.5 rounded-md hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
        aria-label="Previous month"
        data-ocid="analytics.month_prev"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>
      <span className="font-display font-semibold text-base text-foreground min-w-[140px] text-center">
        {monthLabel(selectedYear, selectedMonth)}
      </span>
      <button
        type="button"
        onClick={goToNextMonth}
        disabled={isCurrentMonth}
        className="p-1.5 rounded-md hover:bg-muted transition-colors text-muted-foreground hover:text-foreground disabled:opacity-30 disabled:cursor-not-allowed"
        aria-label="Next month"
        data-ocid="analytics.month_next"
      >
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  );
}

// ─── Main Analytics Page ──────────────────────────────────────────────────────
export function AnalyticsPage() {
  const { selectedYear, selectedMonth } = useMonth();
  const { data: analytics, isLoading: analyticsLoading } = useAnalytics(
    selectedYear,
    selectedMonth,
  );
  const { data: goals = [], isLoading: goalsLoading } = useGoals();

  const isLoading = analyticsLoading || goalsLoading;

  if (isLoading) return <AnalyticsSkeleton />;
  if (goals.length === 0) return <AnalyticsEmptyState />;

  const today = new Date();
  const todayDc = analytics?.dailyCompletions.find(
    (dc) =>
      dc.date ===
      `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`,
  );
  const todayRate = todayDc ? Math.round(todayDc.rate) : 0;

  const currentWeek = Math.ceil(today.getDate() / 7);
  const weeklyRates = analytics?.weeklyCompletionRates ?? [];
  const thisWeekRate =
    weeklyRates.find((w) => w.weekNumber === currentWeek)?.completionRate ??
    (weeklyRates.length > 0
      ? weeklyRates[weeklyRates.length - 1].completionRate
      : 0);

  const monthlyRate = analytics
    ? Math.round(analytics.monthlyCompletionRate)
    : 0;
  const activeGoals = goals.filter((g) => g.isActive).length;

  return (
    <div
      className="p-4 pb-8 space-y-5 max-w-5xl mx-auto"
      data-ocid="analytics.page"
    >
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-primary" />
          <h1 className="font-display font-bold text-xl text-foreground">
            Analytics
          </h1>
          <Badge variant="secondary" className="text-xs">
            {monthLabel(selectedYear, selectedMonth)}
          </Badge>
        </div>
        <MonthNav />
      </div>

      {/* Stat Cards */}
      <div
        className="grid grid-cols-2 gap-3 sm:grid-cols-4"
        data-ocid="analytics.stats_grid"
      >
        <StatCard
          label="Today"
          value={`${todayRate}%`}
          icon={<Target className="w-4 h-4" />}
          accent="green"
          delay={0}
        />
        <StatCard
          label="This Week"
          value={`${Math.round(thisWeekRate)}%`}
          icon={<TrendingUp className="w-4 h-4" />}
          accent="blue"
          delay={0.05}
        />
        <StatCard
          label="This Month"
          value={`${monthlyRate}%`}
          icon={<Trophy className="w-4 h-4" />}
          accent="purple"
          delay={0.1}
        />
        <StatCard
          label="Active Goals"
          value={String(activeGoals)}
          icon={<Flame className="w-4 h-4" />}
          accent="orange"
          delay={0.15}
        />
      </div>

      {/* Weekly Donut + Monthly Line */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
        >
          <Card
            className="p-5 border border-border bg-card shadow-sm"
            data-ocid="analytics.weekly_donut"
          >
            <p className="text-sm font-display font-semibold text-foreground mb-4 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-success" />
              Weekly Performance
            </p>
            {analytics ? (
              <DonutChart analytics={analytics} />
            ) : (
              <Skeleton className="h-40 w-full rounded-lg" />
            )}
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.25 }}
        >
          <Card
            className="p-5 border border-border bg-card shadow-sm"
            data-ocid="analytics.monthly_line"
          >
            <p className="text-sm font-display font-semibold text-foreground mb-4 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-info" />
              Monthly Progress
            </p>
            {analytics ? (
              <MonthlyLineChart analytics={analytics} />
            ) : (
              <Skeleton className="h-36 w-full rounded-lg" />
            )}
          </Card>
        </motion.div>
      </div>

      {/* Per-Goal Bar Chart */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.3 }}
      >
        <Card
          className="p-5 border border-border bg-card shadow-sm"
          data-ocid="analytics.goal_bars"
        >
          <p className="text-sm font-display font-semibold text-foreground mb-1 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-accent" />
            Habit Consistency
          </p>
          <p className="text-xs text-muted-foreground mb-4">
            Completion rate per habit for{" "}
            {monthLabel(selectedYear, selectedMonth)}
          </p>
          {analytics ? (
            <GoalBarChart analytics={analytics} goals={goals} />
          ) : (
            <Skeleton className="h-36 w-full rounded-lg" />
          )}
          {/* Color legend */}
          <div className="flex items-center gap-4 mt-3 pt-3 border-t border-border flex-wrap">
            {[
              { color: COLOR_COMPLETED, label: "≥70% — on track" },
              { color: COLOR_PROGRESS, label: "40–69% — improving" },
              { color: COLOR_MISSED, label: "<40% — needs work" },
            ].map((item) => (
              <div
                key={item.label}
                className="flex items-center gap-1.5 text-xs text-muted-foreground"
              >
                <span
                  className="w-3 h-3 rounded-sm flex-shrink-0"
                  style={{ background: item.color }}
                />
                {item.label}
              </div>
            ))}
          </div>
        </Card>
      </motion.div>

      {/* Best Streak */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.35 }}
        data-ocid="analytics.best_streak"
      >
        {analytics ? (
          <BestStreakCard analytics={analytics} goals={goals} />
        ) : (
          <Skeleton className="h-20 rounded-xl" />
        )}
      </motion.div>
    </div>
  );
}
