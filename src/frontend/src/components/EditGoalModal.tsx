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
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useDeleteGoal, useUpdateGoal } from "../hooks/use-goals";
import type { Goal, UpdateGoalInput } from "../types/goal";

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

interface EditGoalModalProps {
  goal: Goal | null;
  onClose: () => void;
}

export function EditGoalModal({ goal, onClose }: EditGoalModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState(PRESET_COLORS[0]);
  const [icon, setIcon] = useState("");
  const [showDelete, setShowDelete] = useState(false);

  const updateGoal = useUpdateGoal();
  const deleteGoal = useDeleteGoal();

  useEffect(() => {
    if (goal) {
      setTitle(goal.title);
      setDescription(goal.description ?? "");
      setColor(goal.color ?? PRESET_COLORS[0]);
      setIcon(goal.icon ?? "");
      setShowDelete(false);
    }
  }, [goal]);

  function handleClose() {
    setShowDelete(false);
    onClose();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!goal || !title.trim()) return;

    const input: UpdateGoalInput = {
      id: goal.id,
      title: title.trim(),
      description: description.trim() || undefined,
      color,
      icon: icon || undefined,
    };

    try {
      await updateGoal.mutateAsync(input);
      toast.success("Goal updated!");
      handleClose();
    } catch {
      toast.error("Failed to update goal.");
    }
  }

  async function handleDelete() {
    if (!goal) return;
    try {
      await deleteGoal.mutateAsync(goal.id);
      toast.success(`"${goal.title}" deleted.`);
      handleClose();
    } catch {
      toast.error("Failed to delete goal.");
    }
  }

  return (
    <Dialog
      open={!!goal}
      onOpenChange={(v) => !v && handleClose()}
      data-ocid="edit_goal.dialog"
    >
      <DialogContent className="max-w-md" data-ocid="edit_goal.dialog">
        <DialogHeader>
          <DialogTitle className="font-display text-lg">Edit Goal</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-1.5">
            <Label htmlFor="edit-title">Goal name *</Label>
            <Input
              id="edit-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              autoFocus
              required
              data-ocid="edit_goal.title_input"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="edit-desc">Description (optional)</Label>
            <Textarea
              id="edit-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              className="resize-none"
              data-ocid="edit_goal.description_input"
            />
          </div>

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
                >
                  {em}
                </button>
              ))}
            </div>
          </div>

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
                />
              ))}
            </div>
          </div>

          {/* Delete confirmation inline */}
          {showDelete ? (
            <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/30 space-y-2">
              <p className="text-sm text-destructive font-medium">
                Delete "{goal?.title}"? This cannot be undone.
              </p>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={handleDelete}
                  disabled={deleteGoal.isPending}
                  data-ocid="edit_goal.confirm_button"
                >
                  {deleteGoal.isPending ? "Deleting…" : "Yes, Delete"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowDelete(false)}
                  data-ocid="edit_goal.cancel_button"
                >
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="text-destructive hover:text-destructive hover:bg-destructive/10 w-full"
              onClick={() => setShowDelete(true)}
              data-ocid="edit_goal.delete_button"
            >
              Delete this goal
            </Button>
          )}

          <DialogFooter className="gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              data-ocid="edit_goal.cancel_button"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={!title.trim() || updateGoal.isPending}
              data-ocid="edit_goal.save_button"
            >
              {updateGoal.isPending ? "Saving…" : "Save Changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
