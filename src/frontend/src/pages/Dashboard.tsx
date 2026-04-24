import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Target } from "lucide-react";
import { useCallback, useMemo, useRef, useState } from "react";
import { AddGoalModal } from "../components/AddGoalModal";
import { EditGoalModal } from "../components/EditGoalModal";
import { GoalRow } from "../components/GoalRow";
import { useMonth } from "../contexts/month-context";
import {
  useCompletionsByMonth,
  useGoals,
  useReorderGoals,
  useToggleCompletion,
} from "../hooks/use-goals";
import type { Completion, Goal, GoalStats } from "../types/goal";
import { getMonthDays, isFutureDate, monthLabel } from "../utils/dates";
import { deriveGoalStats } from "../utils/goal-stats";

export function DashboardPage() {
  const { selectedYear, selectedMonth } = useMonth();
  const { data: goals = [], isLoading: goalsLoading } = useGoals();
  const { data: completions = [], isLoading: completionsLoading } =
    useCompletionsByMonth(selectedYear, selectedMonth);

  const monthDays = useMemo(
    () => getMonthDays(selectedYear, selectedMonth),
    [selectedYear, selectedMonth],
  );

  const [showAdd, setShowAdd] = useState(false);
  const [editGoal, setEditGoal] = useState<Goal | null>(null);
  const [draggingId, setDraggingId] = useState<number | null>(null);
  const [dragOverId, setDragOverId] = useState<number | null>(null);

  const toggleCompletion = useToggleCompletion();
  const reorderGoals = useReorderGoals();

  const scrollRef = useRef<HTMLDivElement>(null);

  // Pre-compute per-goal completions map
  const completionsByGoal = useMemo(() => {
    const map = new Map<number, Completion[]>();
    for (const c of completions) {
      if (!map.has(c.goalId)) map.set(c.goalId, []);
      map.get(c.goalId)!.push(c);
    }
    return map;
  }, [completions]);

  // Pre-compute stats per goal
  const statsByGoal = useMemo(() => {
    const map = new Map<number, GoalStats>();
    for (const g of goals) {
      const gCompletions = completionsByGoal.get(g.id) ?? [];
      map.set(
        g.id,
        deriveGoalStats(g.id, gCompletions, selectedYear, selectedMonth),
      );
    }
    return map;
  }, [goals, completionsByGoal, selectedYear, selectedMonth]);

  const handleToggle = useCallback(
    (goalId: number, date: string, isCompleted: boolean) => {
      if (isFutureDate(date)) return;
      void toggleCompletion.mutateAsync({ goalId, date, isCompleted });
    },
    [toggleCompletion],
  );

  // Drag and drop
  const handleDragStart = useCallback((e: React.DragEvent, goalId: number) => {
    e.dataTransfer.effectAllowed = "move";
    setDraggingId(goalId);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent, goalId: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setDragOverId(goalId);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent, targetId: number) => {
      e.preventDefault();
      if (draggingId === null || draggingId === targetId) {
        setDraggingId(null);
        setDragOverId(null);
        return;
      }
      const fromIdx = goals.findIndex((g) => g.id === draggingId);
      const toIdx = goals.findIndex((g) => g.id === targetId);
      if (fromIdx < 0 || toIdx < 0) return;
      const reordered = [...goals];
      const [moved] = reordered.splice(fromIdx, 1);
      reordered.splice(toIdx, 0, moved);
      void reorderGoals.mutateAsync(reordered);
      setDraggingId(null);
      setDragOverId(null);
    },
    [draggingId, goals, reorderGoals],
  );

  const handleDragEnd = useCallback(() => {
    setDraggingId(null);
    setDragOverId(null);
  }, []);

  const isLoading = goalsLoading || completionsLoading;
  const today = new Date();
  const todayDay = today.getDate();
  const isCurrentMonth =
    selectedYear === today.getFullYear() &&
    selectedMonth === today.getMonth() + 1;

  return (
    <div
      className="flex flex-col h-[calc(100vh-3.5rem)] overflow-hidden"
      data-ocid="dashboard.page"
    >
      {/* Subheader: Month label + add button */}
      <div className="flex items-center justify-between px-4 md:px-6 py-2 border-b border-border bg-card/60 backdrop-blur-sm flex-shrink-0">
        <div>
          <h1 className="font-display font-bold text-base md:text-lg text-foreground leading-tight">
            {monthLabel(selectedYear, selectedMonth)}
          </h1>
          {isCurrentMonth && (
            <p className="text-xs text-muted-foreground">
              Day {todayDay} of {monthDays.length} · {goals.length} goal
              {goals.length !== 1 ? "s" : ""}
            </p>
          )}
        </div>
        <Button
          size="sm"
          className="gap-1.5 rounded-full"
          onClick={() => setShowAdd(true)}
          data-ocid="dashboard.add_goal_button"
        >
          <Plus size={15} />
          Add Goal
        </Button>
      </div>

      {/* Scrollable grid area */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-auto"
        style={{ WebkitOverflowScrolling: "touch" }}
      >
        {isLoading ? (
          <div className="p-4 space-y-2">
            {["sk1", "sk2", "sk3", "sk4", "sk5"].map((k) => (
              <Skeleton key={k} className="h-14 w-full rounded-lg" />
            ))}
          </div>
        ) : goals.length === 0 ? (
          <EmptyState onAdd={() => setShowAdd(true)} />
        ) : (
          <div className="relative min-w-max">
            {/* Sticky header row */}
            <div className="sticky top-0 z-20 flex items-stretch border-b-2 border-border bg-card shadow-sm">
              {/* Corner cell */}
              <div className="sticky left-0 z-30 bg-card border-r border-border min-w-[200px] max-w-[220px] px-3 py-2 flex items-end">
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  Habit
                </span>
              </div>

              {/* Day headers */}
              <div className="flex items-center gap-0.5 px-1 py-2">
                {monthDays.map((md) => (
                  <div
                    key={md.dateStr}
                    className={`w-12 flex flex-col items-center gap-0.5 ${
                      md.isFuture ? "opacity-40" : ""
                    } ${md.isToday ? "relative" : ""}`}
                  >
                    {md.isToday && (
                      <span className="absolute -top-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-primary" />
                    )}
                    <span
                      className={`text-xs font-bold tabular-nums leading-tight ${
                        md.isToday ? "text-primary" : "text-foreground"
                      }`}
                    >
                      {String(md.day).padStart(2, "0")}
                    </span>
                    <span className="text-[9px] text-muted-foreground leading-tight">
                      {new Date(
                        selectedYear,
                        selectedMonth - 1,
                        md.day,
                      ).toLocaleDateString("en", { weekday: "short" })}
                    </span>
                  </div>
                ))}
              </div>

              {/* Summary header */}
              <div className="sticky right-0 bg-card border-l border-border px-3 py-2 min-w-[60px] flex items-end justify-center">
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  %
                </span>
              </div>
            </div>

            {/* Goal rows */}
            <div data-ocid="dashboard.goal_list">
              {goals.map((goal, i) => {
                const gCompletions = completionsByGoal.get(goal.id) ?? [];
                // Filter completions to current month only
                const monthKey = `${selectedYear}-${String(selectedMonth).padStart(2, "0")}`;
                const monthCompletions = gCompletions.filter((c) =>
                  c.date.startsWith(monthKey),
                );
                return (
                  <GoalRow
                    key={goal.id}
                    goal={goal}
                    monthDays={monthDays}
                    completions={monthCompletions}
                    stats={statsByGoal.get(goal.id)}
                    rowIndex={i + 1}
                    onToggle={handleToggle}
                    onEdit={setEditGoal}
                    onDelete={(g) => setEditGoal(g)}
                    isDragging={draggingId === goal.id}
                    isDragOver={dragOverId === goal.id}
                    onDragStart={handleDragStart}
                    onDragOver={handleDragOver}
                    onDragEnd={handleDragEnd}
                    onDrop={handleDrop}
                  />
                );
              })}
            </div>

            {/* Today column highlight overlay — decorative */}
            {isCurrentMonth &&
              (() => {
                const todayIdx = monthDays.findIndex((d) => d.isToday);
                if (todayIdx < 0) return null;
                // Position: left offset = sticky col (220px) + gap (4px) + cell index * (48+2px)
                const leftOffset = 220 + 4 + todayIdx * 50;
                return (
                  <div
                    className="absolute top-0 bottom-0 pointer-events-none"
                    style={{
                      left: `${leftOffset}px`,
                      width: "50px",
                      background:
                        "linear-gradient(to bottom, oklch(var(--primary)/0.08), oklch(var(--primary)/0.04))",
                      zIndex: 0,
                    }}
                    aria-hidden="true"
                  />
                );
              })()}
          </div>
        )}
      </div>

      {/* Modals */}
      <AddGoalModal open={showAdd} onClose={() => setShowAdd(false)} />
      <EditGoalModal goal={editGoal} onClose={() => setEditGoal(null)} />
    </div>
  );
}

function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <div
      className="flex flex-col items-center justify-center h-full min-h-[400px] gap-5 p-8"
      data-ocid="dashboard.empty_state"
    >
      <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
        <Target size={28} className="text-primary" />
      </div>
      <div className="text-center space-y-1">
        <h2 className="font-display font-bold text-xl text-foreground">
          No goals yet
        </h2>
        <p className="text-sm text-muted-foreground max-w-xs">
          Create your first habit and start tracking your daily progress in the
          grid.
        </p>
      </div>
      <Button
        onClick={onAdd}
        size="lg"
        className="gap-2 rounded-full"
        data-ocid="dashboard.empty_add_button"
      >
        <Plus size={16} />
        Add Your First Goal
      </Button>
    </div>
  );
}

// Helper: compute goal stats for a month from completions
// Re-exported from use-goals but also available directly
