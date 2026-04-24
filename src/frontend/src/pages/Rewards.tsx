import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertTriangle, Plus, Trophy } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { AddRewardModal } from "../components/AddRewardModal";
import { RewardCard } from "../components/RewardCard";
import {
  useCreateReward,
  useDeleteReward,
  useRewardStatus,
  useUpdateReward,
} from "../hooks/use-goals";
import type {
  CreateRewardInput,
  Reward,
  UpdateRewardInput,
} from "../types/goal";

export function RewardsPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Reward | null>(null);

  const { data: rewardStatuses = [], isLoading, isError } = useRewardStatus();
  const createReward = useCreateReward();
  const updateReward = useUpdateReward();
  const deleteReward = useDeleteReward();

  function openAdd() {
    setEditTarget(null);
    setModalOpen(true);
  }

  function openEdit(reward: Reward) {
    setEditTarget(reward);
    setModalOpen(true);
  }

  function handleClose() {
    setModalOpen(false);
    setEditTarget(null);
  }

  function handleCreate(input: CreateRewardInput) {
    createReward.mutate(input, {
      onSuccess: () => {
        toast.success("Reward added!", { duration: 4000 });
        handleClose();
      },
      onError: () => {
        toast.error("Failed to add reward. Please try again.");
      },
    });
  }

  function handleUpdate(input: UpdateRewardInput) {
    updateReward.mutate(input, {
      onSuccess: () => {
        toast.success("Reward updated!", { duration: 4000 });
        handleClose();
      },
      onError: () => {
        toast.error("Failed to update reward.");
      },
    });
  }

  function handleDelete(id: number, title: string) {
    deleteReward.mutate(id, {
      onSuccess: () => {
        toast.success(`"${title}" removed`, { duration: 3500 });
      },
      onError: () => {
        toast.error("Failed to delete reward.");
      },
    });
  }

  const unlockedCount = rewardStatuses.filter((s) => s.isUnlocked).length;

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto" data-ocid="rewards.page">
      {/* Page header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display font-bold text-2xl text-foreground flex items-center gap-2">
            <Trophy size={22} className="text-primary" />
            Rewards
          </h1>
          {rewardStatuses.length > 0 && (
            <p className="text-sm text-muted-foreground mt-0.5">
              {unlockedCount} of {rewardStatuses.length} milestone
              {rewardStatuses.length !== 1 ? "s" : ""} unlocked
            </p>
          )}
        </div>
        <Button
          onClick={openAdd}
          size="sm"
          className="gap-1.5"
          data-ocid="rewards.add_button"
        >
          <Plus size={15} />
          Add Reward
        </Button>
      </div>

      {/* Progress summary bar */}
      {rewardStatuses.length > 0 && (
        <div className="mb-6 bg-muted/40 border border-border rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-foreground">
              Overall Progress
            </span>
            <span className="text-sm font-mono font-semibold text-primary tabular-nums">
              {unlockedCount}/{rewardStatuses.length}
            </span>
          </div>
          <div className="progress-bar">
            <div
              className="h-full bg-gradient-to-r from-primary to-secondary rounded-full transition-all duration-700"
              style={{
                width: `${rewardStatuses.length > 0 ? (unlockedCount / rewardStatuses.length) * 100 : 0}%`,
              }}
            />
          </div>
          {unlockedCount === rewardStatuses.length &&
            rewardStatuses.length > 0 && (
              <p className="text-xs text-primary font-medium mt-2 text-center">
                🎉 All milestones unlocked — you're crushing it!
              </p>
            )}
        </div>
      )}

      {/* Loading skeleton */}
      {isLoading && (
        <div className="space-y-3" data-ocid="rewards.loading_state">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-36 w-full rounded-xl" />
          ))}
        </div>
      )}

      {/* Error state */}
      {isError && !isLoading && (
        <div
          className="flex flex-col items-center justify-center py-16 text-center"
          data-ocid="rewards.error_state"
        >
          <AlertTriangle size={36} className="text-destructive mb-3" />
          <p className="text-foreground font-medium">Failed to load rewards</p>
          <p className="text-muted-foreground text-sm mt-1">
            Check your connection and try again.
          </p>
        </div>
      )}

      {/* Reward cards */}
      {!isLoading && !isError && rewardStatuses.length > 0 && (
        <div className="space-y-3" data-ocid="rewards.list">
          {rewardStatuses.map((status, idx) => (
            <RewardCard
              key={status.reward.id}
              status={status}
              index={idx}
              onEdit={() => openEdit(status.reward)}
              onDelete={() =>
                handleDelete(status.reward.id, status.reward.title)
              }
            />
          ))}
        </div>
      )}

      {/* Empty state */}
      {!isLoading && !isError && rewardStatuses.length === 0 && (
        <div
          className="flex flex-col items-center justify-center py-20 text-center"
          data-ocid="rewards.empty_state"
        >
          <div className="w-16 h-16 rounded-2xl bg-muted/50 border border-border flex items-center justify-center mb-4">
            <Trophy size={28} className="text-muted-foreground" />
          </div>
          <h3 className="font-display font-semibold text-lg text-foreground">
            No milestones yet
          </h3>
          <p className="text-muted-foreground text-sm mt-1 max-w-xs">
            Add your first milestone reward to start tracking your achievements
            and stay motivated.
          </p>
          <Button
            onClick={openAdd}
            className="mt-5 gap-1.5"
            data-ocid="rewards.empty_add_button"
          >
            <Plus size={15} />
            Add your first milestone reward
          </Button>
        </div>
      )}

      {/* Add / Edit modal */}
      <AddRewardModal
        open={modalOpen}
        editTarget={editTarget}
        onClose={handleClose}
        onCreate={handleCreate}
        onUpdate={handleUpdate}
        isLoading={createReward.isPending || updateReward.isPending}
      />
    </div>
  );
}
