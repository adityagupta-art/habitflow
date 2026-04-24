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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useEffect, useState } from "react";
import type {
  CreateRewardInput,
  Reward,
  UpdateRewardInput,
} from "../types/goal";

const THRESHOLD_OPTIONS = [
  { value: "monthlyRate", label: "Monthly Completion %" },
  { value: "streak", label: "Streak Days" },
  { value: "totalCompletions", label: "Total Completions" },
] as const;

const THRESHOLD_PLACEHOLDER: Record<string, string> = {
  monthlyRate: "e.g. 80 (for 80%)",
  streak: "e.g. 7 (days)",
  totalCompletions: "e.g. 100 (total checks)",
};

interface AddRewardModalProps {
  open: boolean;
  editTarget?: Reward | null;
  onClose: () => void;
  onCreate: (input: CreateRewardInput) => void;
  onUpdate: (input: UpdateRewardInput) => void;
  isLoading?: boolean;
}

const EMPTY_FORM = {
  title: "",
  description: "",
  icon: "",
  thresholdType: "monthlyRate" as Reward["thresholdType"],
  thresholdValue: "",
};

export function AddRewardModal({
  open,
  editTarget,
  onClose,
  onCreate,
  onUpdate,
  isLoading = false,
}: AddRewardModalProps) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [titleError, setTitleError] = useState("");
  const [valueError, setValueError] = useState("");

  const isEditing = !!editTarget;

  // Populate form when editing
  useEffect(() => {
    if (!open) return;
    if (editTarget) {
      setForm({
        title: editTarget.title,
        description: editTarget.description ?? "",
        icon: editTarget.icon ?? "",
        thresholdType: editTarget.thresholdType,
        thresholdValue: String(editTarget.thresholdValue),
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setTitleError("");
    setValueError("");
  }, [editTarget, open]);

  function validate() {
    let ok = true;
    if (!form.title.trim()) {
      setTitleError("Title is required");
      ok = false;
    } else {
      setTitleError("");
    }
    const num = Number(form.thresholdValue);
    if (!form.thresholdValue || Number.isNaN(num) || num <= 0) {
      setValueError("Enter a positive number");
      ok = false;
    } else if (form.thresholdType === "monthlyRate" && num > 100) {
      setValueError("Monthly rate must be 1–100");
      ok = false;
    } else {
      setValueError("");
    }
    return ok;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      title: form.title.trim(),
      description: form.description.trim() || undefined,
      icon: form.icon.trim() || undefined,
      thresholdType: form.thresholdType,
      thresholdValue: Number(form.thresholdValue),
    };

    if (isEditing && editTarget) {
      onUpdate({ ...payload, id: editTarget.id });
    } else {
      onCreate(payload);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        className="max-w-md"
        data-ocid="rewards.dialog"
        aria-describedby={undefined}
      >
        <DialogHeader>
          <DialogTitle className="font-display text-lg">
            {isEditing ? "Edit Reward" : "Add Milestone Reward"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-1">
          {/* Title */}
          <div className="space-y-1.5">
            <Label htmlFor="reward-title" className="text-sm font-medium">
              Title <span className="text-destructive">*</span>
            </Label>
            <Input
              id="reward-title"
              placeholder="e.g. 7-Day Streak Champion"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              onBlur={validate}
              data-ocid="rewards.title_input"
              className={titleError ? "border-destructive" : ""}
              maxLength={60}
              autoFocus
            />
            {titleError && (
              <p
                className="text-xs text-destructive"
                data-ocid="rewards.title_field_error"
              >
                {titleError}
              </p>
            )}
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <Label htmlFor="reward-desc" className="text-sm font-medium">
              Description{" "}
              <span className="text-muted-foreground font-normal">
                (optional)
              </span>
            </Label>
            <Textarea
              id="reward-desc"
              placeholder="What does this reward celebrate?"
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              data-ocid="rewards.description_input"
              rows={2}
              maxLength={200}
              className="resize-none"
            />
          </div>

          {/* Icon */}
          <div className="space-y-1.5">
            <Label htmlFor="reward-icon" className="text-sm font-medium">
              Icon emoji{" "}
              <span className="text-muted-foreground font-normal">
                (optional)
              </span>
            </Label>
            <Input
              id="reward-icon"
              placeholder="🏆"
              value={form.icon}
              onChange={(e) => setForm({ ...form, icon: e.target.value })}
              data-ocid="rewards.icon_input"
              maxLength={4}
              className="w-24"
            />
          </div>

          {/* Threshold type */}
          <div className="space-y-1.5">
            <Label className="text-sm font-medium">Threshold Type</Label>
            <Select
              value={form.thresholdType}
              onValueChange={(v) =>
                setForm({
                  ...form,
                  thresholdType: v as Reward["thresholdType"],
                  thresholdValue: "",
                })
              }
            >
              <SelectTrigger data-ocid="rewards.threshold_type_select">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {THRESHOLD_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Threshold value */}
          <div className="space-y-1.5">
            <Label htmlFor="reward-value" className="text-sm font-medium">
              Threshold Value <span className="text-destructive">*</span>
            </Label>
            <Input
              id="reward-value"
              type="number"
              placeholder={THRESHOLD_PLACEHOLDER[form.thresholdType]}
              value={form.thresholdValue}
              onChange={(e) =>
                setForm({ ...form, thresholdValue: e.target.value })
              }
              onBlur={validate}
              data-ocid="rewards.threshold_value_input"
              className={valueError ? "border-destructive" : ""}
              min={1}
              max={form.thresholdType === "monthlyRate" ? 100 : undefined}
            />
            {valueError && (
              <p
                className="text-xs text-destructive"
                data-ocid="rewards.value_field_error"
              >
                {valueError}
              </p>
            )}
          </div>

          <DialogFooter className="mt-2 gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              data-ocid="rewards.cancel_button"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
              data-ocid="rewards.submit_button"
            >
              {isLoading
                ? "Saving…"
                : isEditing
                  ? "Save Changes"
                  : "Add Reward"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
