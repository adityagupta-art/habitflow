export interface Category {
  id: string;
  label: string;
  color: string;
  bgColor: string;
  icon: string;
}

export const CATEGORIES: Category[] = [
  {
    id: "fitness",
    label: "Fitness",
    color: "text-primary",
    bgColor: "bg-primary/10",
    icon: "🏃",
  },
  {
    id: "study",
    label: "Study",
    color: "text-[oklch(0.55_0.18_250)] dark:text-[oklch(0.75_0.15_250)]",
    bgColor: "bg-[oklch(0.96_0.02_250)] dark:bg-[oklch(0.2_0.05_250)]",
    icon: "📚",
  },
  {
    id: "health",
    label: "Health",
    color: "text-[oklch(0.55_0.2_10)] dark:text-[oklch(0.78_0.15_10)]",
    bgColor: "bg-[oklch(0.97_0.02_10)] dark:bg-[oklch(0.2_0.05_10)]",
    icon: "💚",
  },
  {
    id: "skill",
    label: "Skill",
    color: "text-accent",
    bgColor: "bg-accent/10",
    icon: "⭐",
  },
  {
    id: "other",
    label: "Other",
    color: "text-muted-foreground",
    bgColor: "bg-muted",
    icon: "✨",
  },
];

export function getCategoryById(id: string): Category {
  return (
    CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[CATEGORIES.length - 1]
  );
}
