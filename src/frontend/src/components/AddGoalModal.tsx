import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { toast } from "sonner";
import { useCreateGoal } from "../hooks/use-goals";
import type { CreateGoalInput } from "../types/goal";

const PRESET_COLORS = [
  "#22c55e",
  "#3b82f6",
  "#a855f7",
  "#f59e0b",
  "#10b981",
  "#ef4444",
  "#06b6d4",
  "#f97316",
];

const PRESET_ICONS = [
  "🎯",
  "💪",
  "📚",
  "🧘",
  "🏃",
  "💧",
  "🥗",
  "😴",
  "📓",
  "🎵",
  "🧠",
  "✏️",
];

interface AddGoalModalProps {
  open: boolean;
  onClose: () => void;
}

export function AddGoalModal({ open, onClose }: AddGoalModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState(PRESET_COLORS[0]);
  const [icon, setIcon] = useState("");

  const createGoal = useCreateGoal();

  function handleClose() {
    setTitle("");
    setDescription("");
    setColor(PRESET_COLORS[0]);
    setIcon("");
    onClose();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;

    const input: CreateGoalInput = {
      title: title.trim(),
      description: description.trim() || undefined,
      color,
      icon: icon || undefined,
    };

    try {
      await createGoal.mutateAsync(input);
      toast.success(`"${input.title}" added!`);
      handleClose();
    } catch {
      toast.error("Failed to add goal. Please try again.");
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => !v && handleClose()}
      data-ocid="add_goal.dialog"
    >
      <DialogContent className="max-w-md" data-ocid="add_goal.dialog">
        <DialogHeader>
          <DialogTitle className="font-display text-lg">
            Add New Goal
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          {/* Title */}
          <div className="space-y-1.5">
            <Label htmlFor="goal-title">Goal name *</Label>
            <Input
              id="goal-title"
              placeholder="e.g. Morning Meditation"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              autoFocus
              required
              data-ocid="add_goal.title_input"
            />
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <Label htmlFor="goal-desc">Description (optional)</Label>
            <Textarea
              id="goal-desc"
              placeholder="A short note about this goal..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              className="resize-none"
              data-ocid="add_goal.description_input"
            />
          </div>

          {/* Icon picker */}
          <div className="space-y-1.5">
            <Label>Icon (optional)</Label>
            <div className="flex flex-wrap gap-1.5">
              {PRESET_ICONS.map((em) => (
                <button
                  key={em}
                  type="button"
                  className={`w-8 h-8 rounded-lg text-base flex items-center justify-center border-2 transition-all hover:scale-110 ${
                    icon === em
                      ? "border-primary bg-primary/10 scale-110"
                      : "border-border bg-muted/30"
                  }`}
                  onClick={() => setIcon(icon === em ? "" : em)}
                  data-ocid={`add_goal.icon_${em}`}
                >
                  {em}
                </button>
              ))}
            </div>
          </div>

          {/* Color picker */}
          <div className="space-y-1.5">
            <Label>Color</Label>
            <div className="flex flex-wrap gap-2">
              {PRESET_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`w-7 h-7 rounded-full border-2 transition-all hover:scale-110 ${
                    color === c
                      ? "border-foreground scale-110"
                      : "border-transparent"
                  }`}
                  style={{ backgroundColor: c }}
                  onClick={() => setColor(c)}
                  aria-label={`Select color ${c}`}
                  data-ocid={`add_goal.color_${c.replace("#", "")}`}
                />
              ))}
            </div>
          </div>

          {/* Preview */}
          <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 border border-border">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center text-sm"
              style={{
                backgroundColor: `${color}33`,
                border: `2px solid ${color}`,
              }}
            >
              {icon || "✦"}
            </div>
            <span className="font-medium text-sm text-foreground">
              {title || "Your goal name"}
            </span>
          </div>

          <DialogFooter className="gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              data-ocid="add_goal.cancel_button"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={!title.trim() || createGoal.isPending}
              data-ocid="add_goal.submit_button"
            >
              {createGoal.isPending ? "Adding…" : "Add Goal"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
