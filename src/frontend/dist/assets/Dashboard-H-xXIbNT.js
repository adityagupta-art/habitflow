import { c as createLucideIcon, r as reactExports, j as jsxRuntimeExports, B as Button, u as ue, g as getDaysInMonth, t as todayString, d as dateString, a as useMonth, b as getMonthDays, i as isFutureDate, m as monthLabel, S as Skeleton } from "./index-BVOsAbTz.js";
import { D as Dialog, a as DialogContent, b as DialogHeader, c as DialogTitle, L as Label, I as Input, T as Textarea, d as DialogFooter, C as Check, P as Pencil, e as Trash2, f as Plus } from "./textarea-lS6IVcrF.js";
import { u as useCreateGoal, a as useUpdateGoal, b as useDeleteGoal, B as Badge, c as useGoals, d as useCompletionsByMonth, e as useToggleCompletion, f as useReorderGoals } from "./badge-CiDGEcR4.js";
import { F as Flame, T as Target } from "./target-BIAwxBYq.js";
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [
  ["circle", { cx: "9", cy: "12", r: "1", key: "1vctgf" }],
  ["circle", { cx: "9", cy: "5", r: "1", key: "hp0tcf" }],
  ["circle", { cx: "9", cy: "19", r: "1", key: "fkjjf6" }],
  ["circle", { cx: "15", cy: "12", r: "1", key: "1tmaij" }],
  ["circle", { cx: "15", cy: "5", r: "1", key: "19l28e" }],
  ["circle", { cx: "15", cy: "19", r: "1", key: "f4zoj3" }]
];
const GripVertical = createLucideIcon("grip-vertical", __iconNode);
const PRESET_COLORS$1 = [
  "#22c55e",
  "#3b82f6",
  "#a855f7",
  "#f59e0b",
  "#10b981",
  "#ef4444",
  "#06b6d4",
  "#f97316"
];
const PRESET_ICONS$1 = [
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
  "✏️"
];
function AddGoalModal({ open, onClose }) {
  const [title, setTitle] = reactExports.useState("");
  const [description, setDescription] = reactExports.useState("");
  const [color, setColor] = reactExports.useState(PRESET_COLORS$1[0]);
  const [icon, setIcon] = reactExports.useState("");
  const createGoal = useCreateGoal();
  function handleClose() {
    setTitle("");
    setDescription("");
    setColor(PRESET_COLORS$1[0]);
    setIcon("");
    onClose();
  }
  async function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim()) return;
    const input = {
      title: title.trim(),
      description: description.trim() || void 0,
      color,
      icon: icon || void 0
    };
    try {
      await createGoal.mutateAsync(input);
      ue.success(`"${input.title}" added!`);
      handleClose();
    } catch {
      ue.error("Failed to add goal. Please try again.");
    }
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    Dialog,
    {
      open,
      onOpenChange: (v) => !v && handleClose(),
      "data-ocid": "add_goal.dialog",
      children: /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogContent, { className: "max-w-md", "data-ocid": "add_goal.dialog", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(DialogHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(DialogTitle, { className: "font-display text-lg", children: "Add New Goal" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { onSubmit: handleSubmit, className: "space-y-4 mt-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "goal-title", children: "Goal name *" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Input,
              {
                id: "goal-title",
                placeholder: "e.g. Morning Meditation",
                value: title,
                onChange: (e) => setTitle(e.target.value),
                autoFocus: true,
                required: true,
                "data-ocid": "add_goal.title_input"
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "goal-desc", children: "Description (optional)" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Textarea,
              {
                id: "goal-desc",
                placeholder: "A short note about this goal...",
                value: description,
                onChange: (e) => setDescription(e.target.value),
                rows: 2,
                className: "resize-none",
                "data-ocid": "add_goal.description_input"
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Icon (optional)" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-wrap gap-1.5", children: PRESET_ICONS$1.map((em) => /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                className: `w-8 h-8 rounded-lg text-base flex items-center justify-center border-2 transition-all hover:scale-110 ${icon === em ? "border-primary bg-primary/10 scale-110" : "border-border bg-muted/30"}`,
                onClick: () => setIcon(icon === em ? "" : em),
                "data-ocid": `add_goal.icon_${em}`,
                children: em
              },
              em
            )) })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Color" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-wrap gap-2", children: PRESET_COLORS$1.map((c) => /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                className: `w-7 h-7 rounded-full border-2 transition-all hover:scale-110 ${color === c ? "border-foreground scale-110" : "border-transparent"}`,
                style: { backgroundColor: c },
                onClick: () => setColor(c),
                "aria-label": `Select color ${c}`,
                "data-ocid": `add_goal.color_${c.replace("#", "")}`
              },
              c
            )) })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 p-3 rounded-lg bg-muted/30 border border-border", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "div",
              {
                className: "w-8 h-8 rounded-full flex items-center justify-center text-sm",
                style: {
                  backgroundColor: `${color}33`,
                  border: `2px solid ${color}`
                },
                children: icon || "✦"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-medium text-sm text-foreground", children: title || "Your goal name" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogFooter, { className: "gap-2 pt-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Button,
              {
                type: "button",
                variant: "outline",
                onClick: handleClose,
                "data-ocid": "add_goal.cancel_button",
                children: "Cancel"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Button,
              {
                type: "submit",
                disabled: !title.trim() || createGoal.isPending,
                "data-ocid": "add_goal.submit_button",
                children: createGoal.isPending ? "Adding…" : "Add Goal"
              }
            )
          ] })
        ] })
      ] })
    }
  );
}
const PRESET_COLORS = [
  "#22c55e",
  "#3b82f6",
  "#a855f7",
  "#f59e0b",
  "#10b981",
  "#ef4444",
  "#06b6d4",
  "#f97316"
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
  "✏️"
];
function EditGoalModal({ goal, onClose }) {
  const [title, setTitle] = reactExports.useState("");
  const [description, setDescription] = reactExports.useState("");
  const [color, setColor] = reactExports.useState(PRESET_COLORS[0]);
  const [icon, setIcon] = reactExports.useState("");
  const [showDelete, setShowDelete] = reactExports.useState(false);
  const updateGoal = useUpdateGoal();
  const deleteGoal = useDeleteGoal();
  reactExports.useEffect(() => {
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
  async function handleSubmit(e) {
    e.preventDefault();
    if (!goal || !title.trim()) return;
    const input = {
      id: goal.id,
      title: title.trim(),
      description: description.trim() || void 0,
      color,
      icon: icon || void 0
    };
    try {
      await updateGoal.mutateAsync(input);
      ue.success("Goal updated!");
      handleClose();
    } catch {
      ue.error("Failed to update goal.");
    }
  }
  async function handleDelete() {
    if (!goal) return;
    try {
      await deleteGoal.mutateAsync(goal.id);
      ue.success(`"${goal.title}" deleted.`);
      handleClose();
    } catch {
      ue.error("Failed to delete goal.");
    }
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    Dialog,
    {
      open: !!goal,
      onOpenChange: (v) => !v && handleClose(),
      "data-ocid": "edit_goal.dialog",
      children: /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogContent, { className: "max-w-md", "data-ocid": "edit_goal.dialog", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(DialogHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(DialogTitle, { className: "font-display text-lg", children: "Edit Goal" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { onSubmit: handleSubmit, className: "space-y-4 mt-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "edit-title", children: "Goal name *" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Input,
              {
                id: "edit-title",
                value: title,
                onChange: (e) => setTitle(e.target.value),
                autoFocus: true,
                required: true,
                "data-ocid": "edit_goal.title_input"
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "edit-desc", children: "Description (optional)" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Textarea,
              {
                id: "edit-desc",
                value: description,
                onChange: (e) => setDescription(e.target.value),
                rows: 2,
                className: "resize-none",
                "data-ocid": "edit_goal.description_input"
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Icon (optional)" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-wrap gap-1.5", children: PRESET_ICONS.map((em) => /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                className: `w-8 h-8 rounded-lg text-base flex items-center justify-center border-2 transition-all hover:scale-110 ${icon === em ? "border-primary bg-primary/10 scale-110" : "border-border bg-muted/30"}`,
                onClick: () => setIcon(icon === em ? "" : em),
                children: em
              },
              em
            )) })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Color" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-wrap gap-2", children: PRESET_COLORS.map((c) => /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                className: `w-7 h-7 rounded-full border-2 transition-all hover:scale-110 ${color === c ? "border-foreground scale-110" : "border-transparent"}`,
                style: { backgroundColor: c },
                onClick: () => setColor(c),
                "aria-label": `Select color ${c}`
              },
              c
            )) })
          ] }),
          showDelete ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3 rounded-lg bg-destructive/10 border border-destructive/30 space-y-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm text-destructive font-medium", children: [
              'Delete "',
              goal == null ? void 0 : goal.title,
              '"? This cannot be undone.'
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                Button,
                {
                  type: "button",
                  variant: "destructive",
                  size: "sm",
                  onClick: handleDelete,
                  disabled: deleteGoal.isPending,
                  "data-ocid": "edit_goal.confirm_button",
                  children: deleteGoal.isPending ? "Deleting…" : "Yes, Delete"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                Button,
                {
                  type: "button",
                  variant: "outline",
                  size: "sm",
                  onClick: () => setShowDelete(false),
                  "data-ocid": "edit_goal.cancel_button",
                  children: "Cancel"
                }
              )
            ] })
          ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx(
            Button,
            {
              type: "button",
              variant: "ghost",
              size: "sm",
              className: "text-destructive hover:text-destructive hover:bg-destructive/10 w-full",
              onClick: () => setShowDelete(true),
              "data-ocid": "edit_goal.delete_button",
              children: "Delete this goal"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogFooter, { className: "gap-2 pt-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Button,
              {
                type: "button",
                variant: "outline",
                onClick: handleClose,
                "data-ocid": "edit_goal.cancel_button",
                children: "Cancel"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Button,
              {
                type: "submit",
                disabled: !title.trim() || updateGoal.isPending,
                "data-ocid": "edit_goal.save_button",
                children: updateGoal.isPending ? "Saving…" : "Save Changes"
              }
            )
          ] })
        ] })
      ] })
    }
  );
}
function DayCell({
  monthDay,
  goalId,
  isCompleted,
  goalColor,
  onToggle,
  isLoading,
  index
}) {
  const { dateStr, isToday, isFuture } = monthDay;
  const handleClick = reactExports.useCallback(() => {
    if (isFuture || isLoading) return;
    onToggle(goalId, dateStr, isCompleted);
  }, [isFuture, isLoading, onToggle, goalId, dateStr, isCompleted]);
  const handleKeyDown = reactExports.useCallback(
    (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        handleClick();
      }
    },
    [handleClick]
  );
  let cellClass = "grid-cell relative select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1";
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
  const completedStyle = isCompleted && goalColor ? { backgroundColor: goalColor, borderColor: goalColor } : {};
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      className: cellClass,
      style: completedStyle,
      "aria-label": `${dateStr} habit ${isCompleted ? "completed" : isFuture ? "future" : "not completed"}`,
      tabIndex: isFuture ? -1 : 0,
      onClick: handleClick,
      onKeyDown: handleKeyDown,
      "data-ocid": `dashboard.cell.${index}`,
      children: [
        isCompleted && /* @__PURE__ */ jsxRuntimeExports.jsx(
          Check,
          {
            size: 14,
            className: "text-white stroke-[3] transition-all duration-200 scale-100",
            "aria-hidden": "true"
          }
        ),
        isToday && !isCompleted && !isFuture && /* @__PURE__ */ jsxRuntimeExports.jsx(
          "span",
          {
            className: "absolute inset-0 rounded-md animate-pulse bg-primary/10",
            "aria-hidden": "true"
          }
        )
      ]
    }
  );
}
const COLORS = [
  "#22c55e",
  "#3b82f6",
  "#a855f7",
  "#f59e0b",
  "#10b981",
  "#ef4444",
  "#06b6d4",
  "#f97316"
];
function getGoalColor(goal) {
  if (goal.color) return goal.color;
  return COLORS[goal.id % COLORS.length];
}
const GoalRow = reactExports.memo(function GoalRow2({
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
  onDrop
}) {
  const completionSet = new Set(completions.map((c) => c.date));
  const color = getGoalColor(goal);
  const completedCount = completions.length;
  const totalDays = monthDays.filter((d) => !d.isFuture).length;
  const pct = totalDays > 0 ? Math.round(completedCount / totalDays * 100) : 0;
  const rowRef = reactExports.useRef(null);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      ref: rowRef,
      className: `flex items-stretch border-b border-border min-w-max transition-all duration-200 ${isDragging ? "dragging-goal" : ""} ${isDragOver ? "drag-over" : ""}`,
      draggable: true,
      onDragStart: (e) => onDragStart(e, goal.id),
      onDragOver: (e) => onDragOver(e, goal.id),
      onDragEnd,
      onDrop: (e) => onDrop(e, goal.id),
      "data-ocid": `dashboard.goal_row.${rowIndex}`,
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            className: "sticky-header-col flex items-center gap-2 px-2 min-w-[200px] max-w-[220px] group bg-card",
            "data-ocid": `dashboard.goal_label.${rowIndex}`,
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                GripVertical,
                {
                  size: 14,
                  className: "text-muted-foreground opacity-0 group-hover:opacity-60 cursor-grab flex-shrink-0 transition-opacity",
                  "aria-hidden": "true"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "div",
                {
                  className: "w-6 h-6 rounded-full flex-shrink-0 flex items-center justify-center text-xs",
                  style: {
                    backgroundColor: `${color}33`,
                    border: `2px solid ${color}`
                  },
                  children: goal.icon ? /* @__PURE__ */ jsxRuntimeExports.jsx("span", { style: { fontSize: "11px" }, children: goal.icon }) : /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "span",
                    {
                      className: "w-2 h-2 rounded-full",
                      style: { backgroundColor: color }
                    }
                  )
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1 min-w-0", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-medium text-foreground truncate leading-tight", children: goal.title }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1 mt-0.5", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Flame, { size: 10, style: { color } }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-muted-foreground tabular-nums", children: (stats == null ? void 0 : stats.currentStreak) ?? 0 }),
                  stats && stats.bestStreak > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    Badge,
                    {
                      variant: "outline",
                      className: "hidden group-hover:inline-flex h-4 text-[9px] px-1 py-0 leading-none",
                      children: [
                        "best ",
                        stats.bestStreak
                      ]
                    }
                  )
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  Button,
                  {
                    variant: "ghost",
                    size: "icon",
                    className: "h-6 w-6 rounded",
                    "aria-label": `Edit ${goal.title}`,
                    onClick: () => onEdit(goal),
                    "data-ocid": `dashboard.edit_button.${rowIndex}`,
                    children: /* @__PURE__ */ jsxRuntimeExports.jsx(Pencil, { size: 11 })
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  Button,
                  {
                    variant: "ghost",
                    size: "icon",
                    className: "h-6 w-6 rounded text-destructive hover:text-destructive",
                    "aria-label": `Delete ${goal.title}`,
                    onClick: () => onDelete(goal),
                    "data-ocid": `dashboard.delete_button.${rowIndex}`,
                    children: /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { size: 11 })
                  }
                )
              ] })
            ]
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center gap-0.5 px-1 py-1.5", children: monthDays.map((md, i) => /* @__PURE__ */ jsxRuntimeExports.jsx(
          DayCell,
          {
            monthDay: md,
            goalId: goal.id,
            isCompleted: completionSet.has(md.dateStr),
            goalColor: color,
            onToggle,
            index: rowIndex * 31 + i + 1
          },
          md.dateStr
        )) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "sticky right-0 bg-card border-l border-border flex flex-col items-center justify-center px-3 min-w-[60px] gap-0.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-sm font-bold tabular-nums", style: { color }, children: [
            pct,
            "%"
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 h-1.5 bg-muted rounded-full overflow-hidden", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
            "div",
            {
              className: "h-full rounded-full transition-all duration-500",
              style: { width: `${pct}%`, backgroundColor: color }
            }
          ) })
        ] })
      ]
    }
  );
});
function deriveGoalStats(goalId, completions, year, month) {
  const daysInMonth = getDaysInMonth(year, month);
  const today = todayString();
  const completionSet = new Set(completions.map((c) => c.date));
  const currentYear = (/* @__PURE__ */ new Date()).getFullYear();
  const currentMonth = (/* @__PURE__ */ new Date()).getMonth() + 1;
  const currentDay = (/* @__PURE__ */ new Date()).getDate();
  let daysSoFar = daysInMonth;
  if (year === currentYear && month === currentMonth) {
    daysSoFar = currentDay;
  } else if (year > currentYear || year === currentYear && month > currentMonth) {
    daysSoFar = 0;
  }
  const monthCompletions = completions.length;
  const completionRate = daysSoFar > 0 ? monthCompletions / daysSoFar * 100 : 0;
  let bestStreak = 0;
  let streak = 0;
  for (let d = 1; d <= daysInMonth; d++) {
    const ds = dateString(year, month, d);
    if (ds > today) break;
    if (completionSet.has(ds)) {
      streak++;
      if (streak > bestStreak) bestStreak = streak;
    } else {
      streak = 0;
    }
  }
  let currentStreak = 0;
  for (let d = daysInMonth; d >= 1; d--) {
    const ds = dateString(year, month, d);
    if (ds > today) continue;
    if (completionSet.has(ds)) {
      currentStreak++;
    } else {
      break;
    }
  }
  return {
    goalId,
    currentStreak,
    bestStreak,
    completionRate,
    totalCompletions: monthCompletions
  };
}
function DashboardPage() {
  const { selectedYear, selectedMonth } = useMonth();
  const { data: goals = [], isLoading: goalsLoading } = useGoals();
  const { data: completions = [], isLoading: completionsLoading } = useCompletionsByMonth(selectedYear, selectedMonth);
  const monthDays = reactExports.useMemo(
    () => getMonthDays(selectedYear, selectedMonth),
    [selectedYear, selectedMonth]
  );
  const [showAdd, setShowAdd] = reactExports.useState(false);
  const [editGoal, setEditGoal] = reactExports.useState(null);
  const [draggingId, setDraggingId] = reactExports.useState(null);
  const [dragOverId, setDragOverId] = reactExports.useState(null);
  const toggleCompletion = useToggleCompletion();
  const reorderGoals = useReorderGoals();
  const scrollRef = reactExports.useRef(null);
  const completionsByGoal = reactExports.useMemo(() => {
    const map = /* @__PURE__ */ new Map();
    for (const c of completions) {
      if (!map.has(c.goalId)) map.set(c.goalId, []);
      map.get(c.goalId).push(c);
    }
    return map;
  }, [completions]);
  const statsByGoal = reactExports.useMemo(() => {
    const map = /* @__PURE__ */ new Map();
    for (const g of goals) {
      const gCompletions = completionsByGoal.get(g.id) ?? [];
      map.set(
        g.id,
        deriveGoalStats(g.id, gCompletions, selectedYear, selectedMonth)
      );
    }
    return map;
  }, [goals, completionsByGoal, selectedYear, selectedMonth]);
  const handleToggle = reactExports.useCallback(
    (goalId, date, isCompleted) => {
      if (isFutureDate(date)) return;
      void toggleCompletion.mutateAsync({ goalId, date, isCompleted });
    },
    [toggleCompletion]
  );
  const handleDragStart = reactExports.useCallback((e, goalId) => {
    e.dataTransfer.effectAllowed = "move";
    setDraggingId(goalId);
  }, []);
  const handleDragOver = reactExports.useCallback((e, goalId) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setDragOverId(goalId);
  }, []);
  const handleDrop = reactExports.useCallback(
    (e, targetId) => {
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
    [draggingId, goals, reorderGoals]
  );
  const handleDragEnd = reactExports.useCallback(() => {
    setDraggingId(null);
    setDragOverId(null);
  }, []);
  const isLoading = goalsLoading || completionsLoading;
  const today = /* @__PURE__ */ new Date();
  const todayDay = today.getDate();
  const isCurrentMonth = selectedYear === today.getFullYear() && selectedMonth === today.getMonth() + 1;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      className: "flex flex-col h-[calc(100vh-3.5rem)] overflow-hidden",
      "data-ocid": "dashboard.page",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between px-4 md:px-6 py-2 border-b border-border bg-card/60 backdrop-blur-sm flex-shrink-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "font-display font-bold text-base md:text-lg text-foreground leading-tight", children: monthLabel(selectedYear, selectedMonth) }),
            isCurrentMonth && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground", children: [
              "Day ",
              todayDay,
              " of ",
              monthDays.length,
              " · ",
              goals.length,
              " goal",
              goals.length !== 1 ? "s" : ""
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            Button,
            {
              size: "sm",
              className: "gap-1.5 rounded-full",
              onClick: () => setShowAdd(true),
              "data-ocid": "dashboard.add_goal_button",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { size: 15 }),
                "Add Goal"
              ]
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "div",
          {
            ref: scrollRef,
            className: "flex-1 overflow-auto",
            style: { WebkitOverflowScrolling: "touch" },
            children: isLoading ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "p-4 space-y-2", children: ["sk1", "sk2", "sk3", "sk4", "sk5"].map((k) => /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-14 w-full rounded-lg" }, k)) }) : goals.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx(EmptyState, { onAdd: () => setShowAdd(true) }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative min-w-max", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "sticky top-0 z-20 flex items-stretch border-b-2 border-border bg-card shadow-sm", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "sticky left-0 z-30 bg-card border-r border-border min-w-[200px] max-w-[220px] px-3 py-2 flex items-end", children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-semibold text-muted-foreground uppercase tracking-wide", children: "Habit" }) }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center gap-0.5 px-1 py-2", children: monthDays.map((md) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "div",
                  {
                    className: `w-12 flex flex-col items-center gap-0.5 ${md.isFuture ? "opacity-40" : ""} ${md.isToday ? "relative" : ""}`,
                    children: [
                      md.isToday && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "absolute -top-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-primary" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "span",
                        {
                          className: `text-xs font-bold tabular-nums leading-tight ${md.isToday ? "text-primary" : "text-foreground"}`,
                          children: String(md.day).padStart(2, "0")
                        }
                      ),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[9px] text-muted-foreground leading-tight", children: new Date(
                        selectedYear,
                        selectedMonth - 1,
                        md.day
                      ).toLocaleDateString("en", { weekday: "short" }) })
                    ]
                  },
                  md.dateStr
                )) }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "sticky right-0 bg-card border-l border-border px-3 py-2 min-w-[60px] flex items-end justify-center", children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-semibold text-muted-foreground uppercase tracking-wide", children: "%" }) })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { "data-ocid": "dashboard.goal_list", children: goals.map((goal, i) => {
                const gCompletions = completionsByGoal.get(goal.id) ?? [];
                const monthKey = `${selectedYear}-${String(selectedMonth).padStart(2, "0")}`;
                const monthCompletions = gCompletions.filter(
                  (c) => c.date.startsWith(monthKey)
                );
                return /* @__PURE__ */ jsxRuntimeExports.jsx(
                  GoalRow,
                  {
                    goal,
                    monthDays,
                    completions: monthCompletions,
                    stats: statsByGoal.get(goal.id),
                    rowIndex: i + 1,
                    onToggle: handleToggle,
                    onEdit: setEditGoal,
                    onDelete: (g) => setEditGoal(g),
                    isDragging: draggingId === goal.id,
                    isDragOver: dragOverId === goal.id,
                    onDragStart: handleDragStart,
                    onDragOver: handleDragOver,
                    onDragEnd: handleDragEnd,
                    onDrop: handleDrop
                  },
                  goal.id
                );
              }) }),
              isCurrentMonth && (() => {
                const todayIdx = monthDays.findIndex((d) => d.isToday);
                if (todayIdx < 0) return null;
                const leftOffset = 220 + 4 + todayIdx * 50;
                return /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "div",
                  {
                    className: "absolute top-0 bottom-0 pointer-events-none",
                    style: {
                      left: `${leftOffset}px`,
                      width: "50px",
                      background: "linear-gradient(to bottom, oklch(var(--primary)/0.08), oklch(var(--primary)/0.04))",
                      zIndex: 0
                    },
                    "aria-hidden": "true"
                  }
                );
              })()
            ] })
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(AddGoalModal, { open: showAdd, onClose: () => setShowAdd(false) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(EditGoalModal, { goal: editGoal, onClose: () => setEditGoal(null) })
      ]
    }
  );
}
function EmptyState({ onAdd }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      className: "flex flex-col items-center justify-center h-full min-h-[400px] gap-5 p-8",
      "data-ocid": "dashboard.empty_state",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Target, { size: 28, className: "text-primary" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-center space-y-1", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display font-bold text-xl text-foreground", children: "No goals yet" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground max-w-xs", children: "Create your first habit and start tracking your daily progress in the grid." })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          Button,
          {
            onClick: onAdd,
            size: "lg",
            className: "gap-2 rounded-full",
            "data-ocid": "dashboard.empty_add_button",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { size: 16 }),
              "Add Your First Goal"
            ]
          }
        )
      ]
    }
  );
}
export {
  DashboardPage
};
