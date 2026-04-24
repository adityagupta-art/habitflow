import { Check } from "lucide-react";
import { useCallback } from "react";
import type { MonthDay } from "../utils/dates";

interface DayCellProps {
  monthDay: MonthDay;
  goalId: number;
  isCompleted: boolean;
  goalColor?: string;
  onToggle: (goalId: number, date: string, isCompleted: boolean) => void;
  isLoading?: boolean;
  index: number;
}

export function DayCell({
  monthDay,
  goalId,
  isCompleted,
  goalColor,
  onToggle,
  isLoading,
  index,
}: DayCellProps) {
  const { dateStr, isToday, isFuture } = monthDay;

  const handleClick = useCallback(() => {
    if (isFuture || isLoading) return;
    onToggle(goalId, dateStr, isCompleted);
  }, [isFuture, isLoading, onToggle, goalId, dateStr, isCompleted]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        handleClick();
      }
    },
    [handleClick],
  );

  let cellClass =
    "grid-cell relative select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1";

  if (isCompleted) {
    cellClass += " cell-completed";
  } else if (isFuture) {
    cellClass += " cell-future cursor-default";
  } else {
    cellClass += " cell-missed";
  }

  if (isToday && !isFuture) {
    cellClass += " cell-today";
  }

  if (!isFuture) {
    cellClass += " cursor-pointer hover:opacity-80 active:scale-90";
  }

  const completedStyle =
    isCompleted && goalColor
      ? { backgroundColor: goalColor, borderColor: goalColor }
      : {};

  return (
    <div
      className={cellClass}
      style={completedStyle}
      aria-label={`${dateStr} habit ${isCompleted ? "completed" : isFuture ? "future" : "not completed"}`}
      tabIndex={isFuture ? -1 : 0}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      data-ocid={`dashboard.cell.${index}`}
    >
      {isCompleted && (
        <Check
          size={14}
          className="text-white stroke-[3] transition-all duration-200 scale-100"
          aria-hidden="true"
        />
      )}
      {isToday && !isCompleted && !isFuture && (
        <span
          className="absolute inset-0 rounded-md animate-pulse bg-primary/10"
          aria-hidden="true"
        />
      )}
    </div>
  );
}
