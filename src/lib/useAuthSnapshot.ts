"use client";

import { useSyncExternalStore } from "react";
import type { AuthUser } from "@/src/types/auth.type";
import { storage } from "@/src/lib/storage";

export type AuthSnapshot = {
  token: string | null;
  user: AuthUser | null;
};

const EMPTY_SNAPSHOT: AuthSnapshot = {
  token: null,
  user: null,
};

let lastSnapshot: AuthSnapshot = EMPTY_SNAPSHOT;

function getSnapshot(): AuthSnapshot {
  const token = storage.getToken();
  const user = storage.getUser();

  const same =
    lastSnapshot.token === token &&
    JSON.stringify(lastSnapshot.user) === JSON.stringify(user);

  if (same) return lastSnapshot;

  lastSnapshot = { token, user };
  return lastSnapshot;
}

function getServerSnapshot(): AuthSnapshot {
  return EMPTY_SNAPSHOT;
}

function subscribe(callback: () => void) {
  if (typeof window === "undefined") return () => {};

  const onStorage = (event: StorageEvent) => {
    if (event.key === "access_token" || event.key === "user") {
      callback();
    }
  };

  const onAuthChange = () => callback();

  window.addEventListener("storage", onStorage);
  window.addEventListener("authchange", onAuthChange);

  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("authchange", onAuthChange);
  };
}

export function useAuthSnapshot(): AuthSnapshot {
  return useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );
}