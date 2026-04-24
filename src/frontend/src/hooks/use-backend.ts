import { useActor } from "@caffeineai/core-infrastructure";
import { type Backend, createActor } from "../backend";

/**
 * Returns the backend actor instance (anonymous or authenticated).
 */
export function useBackend(): { backend: Backend | null; isLoading: boolean } {
  const { actor, isFetching } = useActor(createActor);
  return {
    backend: actor,
    isLoading: isFetching,
  };
}
