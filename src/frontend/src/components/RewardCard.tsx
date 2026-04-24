import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Pencil, Trash2, Trophy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { RewardStatus } from "../types/goal";

const THRESHOLD_LABELS: Record<string, string> = {
  monthlyRate: "Monthly Completion %",
  streak: "Streak Days",
  totalCompletions: "Total Completions",
};

const THRESHOLD_UNIT: Record<string, string> = {
  monthlyRate: "%",
  streak: " days",
  totalCompletions: " actions",
};

interface RewardCardProps {
  status: RewardStatus;
  index: number;
  onEdit: () => void;
  onDelete: () => void;
}

export function RewardCard({
  status,
  index,
  onEdit,
  onDelete,
}: RewardCardProps) {
  const { reward, isUnlocked, currentValue } = status;
  const prevUnlocked = useRef(isUnlocked);
  const [animating, setAnimating] = useState(false);

  // Trigger unlock animation when transitioning from locked → unlocked
  useEffect(() => {
    if (!prevUnlocked.current && isUnlocked) {
      setAnimating(true);
      const t = setTimeout(() => setAnimating(false), 900);
      prevUnlocked.current = true;
      return () => clearTimeout(t);
    }
    prevUnlocked.current = isUnlocked;
  }, [isUnlocked]);

  const progress = Math.min(100, (currentValue / reward.thresholdValue) * 100);
  const unit = THRESHOLD_UNIT[reward.thresholdType] ?? "";
  const typeLabel =
    THRESHOLD_LABELS[reward.thresholdType] ?? reward.thresholdType;

  return (
    <Card
      data-ocid={`rewards.item.${index + 1}`}
      className={[
        "relative p-5 transition-all duration-300 overflow-hidden",
        isUnlocked
          ? "reward-unlocked border-primary/30 bg-card shadow-md"
          : "reward-locked border-border bg-card",
        animating ? "reward-unlock" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {/* Unlock shimmer overlay */}
      {animating && (
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-primary/20 to-transparent animate-shimmer" />
      )}

      {/* Top row: icon + title + badge + actions */}
      <div className="flex items-start gap-3">
        {/* Icon */}
        <div
          className={[
            "flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center text-2xl border transition-all",
            isUnlocked
              ? "bg-primary/10 border-primary/30 shadow-sm"
              : "bg-muted border-border",
          ].join(" ")}
          aria-hidden="true"
        >
          {reward.icon ? (
            <span>{reward.icon}</span>
          ) : (
            <Trophy
              size={20}
              className={isUnlocked ? "text-primary" : "text-muted-foreground"}
            />
          )}
        </div>

        {/* Title + description */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-display font-semibold text-base text-foreground truncate">
              {reward.title}
            </h3>
            <Badge
              variant={isUnlocked ? "default" : "secondary"}
              className={
                isUnlocked
                  ? "bg-primary/15 text-primary border-primary/30 text-xs"
                  : "bg-muted text-muted-foreground text-xs"
              }
            >
              {isUnlocked ? "🎉 Unlocked" : "🔒 Locked"}
            </Badge>
          </div>
          {reward.description && (
            <p className="text-sm text-muted-foreground mt-0.5 line-clamp-2">
              {reward.description}
            </p>
          )}
          <p className="text-xs text-muted-foreground mt-1">{typeLabel}</p>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 shrink-0">
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 rounded-lg text-muted-foreground hover:text-foreground"
            aria-label={`Edit ${reward.title}`}
            data-ocid={`rewards.edit_button.${index + 1}`}
            onClick={onEdit}
          >
            <Pencil size={13} />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 rounded-lg text-muted-foreground hover:text-destructive"
            aria-label={`Delete ${reward.title}`}
            data-ocid={`rewards.delete_button.${index + 1}`}
            onClick={onDelete}
          >
            <Trash2 size={13} />
          </Button>
        </div>
      </div>

      {/* Progress bar section */}
      <div className="mt-4 space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">
            {isUnlocked ? (
              <span className="text-primary font-medium">Goal achieved!</span>
            ) : (
              <>
                You're at{" "}
                <span className="font-medium text-foreground">
                  {reward.thresholdType === "monthlyRate"
                    ? `${Math.round(currentValue)}%`
                    : `${Math.round(currentValue)}${unit}`}
                </span>{" "}
                — need{" "}
                <span className="font-medium text-foreground">
                  {reward.thresholdType === "monthlyRate"
                    ? `${reward.thresholdValue}%`
                    : `${reward.thresholdValue}${unit}`}
                </span>
              </>
            )}
          </span>
          <span
            className={[
              "font-mono font-semibold text-xs tabular-nums",
              isUnlocked ? "text-primary" : "text-muted-foreground",
            ].join(" ")}
          >
            {Math.round(progress)}%
          </span>
        </div>

        {/* Track */}
        <div className="progress-bar">
          <div
            className={[
              "h-full rounded-full transition-all duration-700",
              isUnlocked
                ? "bg-gradient-to-r from-primary to-secondary"
                : "bg-gradient-to-r from-muted-foreground/40 to-muted-foreground/60",
            ].join(" ")}
            style={{ width: `${progress}%` }}
            aria-label={`Progress: ${Math.round(progress)}%`}
          />
        </div>
      </div>
    </Card>
  );
}
