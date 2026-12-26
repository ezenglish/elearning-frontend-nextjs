import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * False until React handles events. Submitting a form before that makes the
 * browser send it itself, which put email and password into the URL.
 */
export function useHydrated() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );
}
