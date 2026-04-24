import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Flame, GripVertical, Pencil, Trash2 } from "lucide-react";
import { memo, useRef } from "react";
import type { Completion, Goal, GoalStats } from "../types/goal";
import type { MonthDay } from "../utils/dates";
import { DayCell } from "./DayCell";

const COLORS = [
  "#22c55e",
  "#3b82f6",
  "#a855f7",
  "#f59e0b",
  "#10b981",
  "#ef4444",
  "#06b6d4",
  "#f97316",
];

function getGoalColor(goal: Goal): string {
  if (goal.color) return goal.color;
  return COLORS[goal.id % COLORS.length];
}

interface GoalRowProps {
  goal: Goal;
  monthDays: MonthDay[];
  completions: Completion[];
  stats: GoalStats | undefined;
  rowIndex: number;
  onToggle: (goalId: number, date: string, isCompleted: boolean) => void;
  onEdit: (goal: Goal) => void;
  onDelete: (goal: Goal) => void;
  isDragging: boolean;
  isDragOver: boolean;
  onDragStart: (e: React.DragEvent, goalId: number) => void;
  onDragOver: (e: React.DragEvent, goalId: number) => void;
  onDragEnd: () => void;
  onDrop: (e: React.DragEvent, goalId: number) => void;
}

export const GoalRow = memo(function GoalRow({
  goal,
  monthDays,
  completions,
  stats,
  rowIndex,
  onToggle,
  onEdit,
  onDelete,
  isDragging,
  isDragOver,
  onDragStart,
  onDragOver,
  onDragEnd,
  onDrop,
}: GoalRowProps) {
  const completionSet = new Set(completions.map((c) => c.date));
  const color = getGoalColor(goal);
  const completedCount = completions.length;
  const totalDays = monthDays.filter((d) => !d.isFuture).length;
  const pct =
    totalDays > 0 ? Math.round((completedCount / totalDays) * 100) : 0;

  const rowRef = useRef<HTMLDivElement>(null);

  return (
    <div
      ref={rowRef}
      className={`flex items-stretch border-b border-border min-w-max transition-all duration-200 ${
        isDragging ? "dragging-goal" : ""
      } ${isDragOver ? "drag-over" : ""}`}
      draggable
      onDragStart={(e) => onDragStart(e, goal.id)}
      onDragOver={(e) => onDragOver(e, goal.id)}
      onDragEnd={onDragEnd}
      onDrop={(e) => onDrop(e, goal.id)}
      data-ocid={`dashboard.goal_row.${rowIndex}`}
    >
      {/* Sticky left column */}
      <div
        className="sticky-header-col flex items-center gap-2 px-2 min-w-[200px] max-w-[220px] group bg-card"
        data-ocid={`dashboard.goal_label.${rowIndex}`}
      >
        {/* Drag handle */}
        <GripVertical
          size={14}
          className="text-muted-foreground opacity-0 group-hover:opacity-60 cursor-grab flex-shrink-0 transition-opacity"
          aria-hidden="true"
        />

        {/* Color dot + icon */}
        <div
          className="w-6 h-6 rounded-full flex-shrink-0 flex items-center justify-center text-xs"
          style={{
            backgroundColor: `${color}33`,
            border: `2px solid ${color}`,
          }}
        >
          {goal.icon ? (
            <span style={{ fontSize: "11px" }}>{goal.icon}</span>
          ) : (
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: color }}
            />
          )}
        </div>

        {/* Name + streak */}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-foreground truncate leading-tight">
            {goal.title}
          </p>
          <div className="flex items-center gap-1 mt-0.5">
            <Flame size={10} style={{ color }} />
            <span className="text-xs text-muted-foreground tabular-nums">
              {stats?.currentStreak ?? 0}
            </span>
            {stats && stats.bestStreak > 0 && (
              <Badge
                variant="outline"
                className="hidden group-hover:inline-flex h-4 text-[9px] px-1 py-0 leading-none"
              >
                best {stats.bestStreak}
              </Badge>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6 rounded"
            aria-label={`Edit ${goal.title}`}
            onClick={() => onEdit(goal)}
            data-ocid={`dashboard.edit_button.${rowIndex}`}
          >
            <Pencil size={11} />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6 rounded text-destructive hover:text-destructive"
            aria-label={`Delete ${goal.title}`}
            onClick={() => onDelete(goal)}
            data-ocid={`dashboard.delete_button.${rowIndex}`}
          >
            <Trash2 size={11} />
          </Button>
        </div>
      </div>

      {/* Day cells */}
      <div className="flex items-center gap-0.5 px-1 py-1.5">
        {monthDays.map((md, i) => (
          <DayCell
            key={md.dateStr}
            monthDay={md}
            goalId={goal.id}
            isCompleted={completionSet.has(md.dateStr)}
            goalColor={color}
            onToggle={onToggle}
            index={rowIndex * 31 + i + 1}
          />
        ))}
      </div>

      {/* Summary column */}
      <div className="sticky right-0 bg-card border-l border-border flex flex-col items-center justify-center px-3 min-w-[60px] gap-0.5">
        <span className="text-sm font-bold tabular-nums" style={{ color }}>
          {pct}%
        </span>
        <div className="w-10 h-1.5 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{ width: `${pct}%`, backgroundColor: color }}
          />
        </div>
      </div>
    </div>
  );
});
