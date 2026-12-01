"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import {
  buildSeededMonitorState,
  DEFAULT_PARENT_PROFILE,
  LAILA_DEMO_PRESET,
  loadParentMonitorState,
  loadParentProfile,
  PARENT_MONITOR_STORAGE_KEY,
  PARENT_PROFILE_STORAGE_KEY,
  PARENT_SYNC_CHANNEL_NAME,
  PARENT_SYNC_DOM_EVENT,
  saveParentMonitorState,
  saveParentProfile,
  YOUSSEF_DEMO_PRESET,
  type ParentMonitorState,
  type ParentStudentProfile,
} from "@/lib/parent-profile";
import { createClient } from "@/lib/supabase/client";

interface ParentStoreSnapshot {
  profile: ParentStudentProfile;
  monitor: ParentMonitorState;
}

const SERVER_SNAPSHOT: ParentStoreSnapshot = {
  profile: DEFAULT_PARENT_PROFILE,
  monitor: buildSeededMonitorState(DEFAULT_PARENT_PROFILE),
};

let cachedClientSnapshot: ParentStoreSnapshot | null = null;
let cachedRawProfile: string | null | undefined = undefined;
let cachedRawMonitor: string | null | undefined = undefined;

function getClientSnapshot(): ParentStoreSnapshot {
  if (typeof window === "undefined") {
    return SERVER_SNAPSHOT;
  }
  const rawProfile = window.localStorage.getItem(PARENT_PROFILE_STORAGE_KEY);
  const rawMonitor = window.localStorage.getItem(PARENT_MONITOR_STORAGE_KEY);

  if (
    cachedClientSnapshot &&
    rawProfile === cachedRawProfile &&
    rawMonitor === cachedRawMonitor
  ) {
    return cachedClientSnapshot;
  }

  const profile = loadParentProfile();
  const monitor = loadParentMonitorState(profile);
  cachedRawProfile = rawProfile;
  cachedRawMonitor = rawMonitor;
  cachedClientSnapshot = { profile, monitor };
  return cachedClientSnapshot;
}

function getServerSnapshot(): ParentStoreSnapshot {
  return SERVER_SNAPSHOT;
}

function subscribeToParentStore(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  const notify = () => {
    cachedRawProfile = undefined;
    cachedRawMonitor = undefined;
    onStoreChange();
  };

  const handleStorage = (event: StorageEvent) => {
    if (
      event.key === PARENT_PROFILE_STORAGE_KEY ||
      event.key === PARENT_MONITOR_STORAGE_KEY ||
      event.key === null
    ) {
      notify();
    }
  };

  window.addEventListener("storage", handleStorage);
  window.addEventListener(PARENT_SYNC_DOM_EVENT, notify);

  let channel: BroadcastChannel | null = null;
  try {
    if (typeof BroadcastChannel !== "undefined") {
      channel = new BroadcastChannel(PARENT_SYNC_CHANNEL_NAME);
      channel.onmessage = () => {
        notify();
      };
    }
  } catch {
    channel = null;
  }

  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(PARENT_SYNC_DOM_EVENT, notify);
    channel?.close();
  };
}

export function useParentProfile(supabaseUserId?: string) {
  const snapshot = useSyncExternalStore(
    subscribeToParentStore,
    getClientSnapshot,
    getServerSnapshot
  );
  const [realtimeMonitor, setRealtimeMonitor] =
    useState<ParentMonitorState | null>(null);

  // Optional Supabase Realtime cross-device relay when userId is provided
  useEffect(() => {
    if (!supabaseUserId) {
      return;
    }
    let cleanup: (() => void) | undefined;
    try {
      const supabase = createClient();
      const rtChannel = supabase.channel(`parent-monitor:${supabaseUserId}`);
      rtChannel
        .on("broadcast", { event: "monitor:update" }, ({ payload }) => {
          if (payload && typeof payload === "object" && "dateKey" in payload) {
            setRealtimeMonitor(payload as ParentMonitorState);
          }
        })
        .subscribe();

      cleanup = () => {
        void supabase.removeChannel(rtChannel);
      };
    } catch {
      // Non-blocking fallback when Supabase Realtime is unavailable (e.g. unit tests)
    }

    return () => {
      cleanup?.();
    };
  }, [supabaseUserId]);

  const effectiveMonitor =
    realtimeMonitor &&
    realtimeMonitor.profileKey === snapshot.monitor.profileKey &&
    realtimeMonitor.updatedAt > snapshot.monitor.updatedAt
      ? realtimeMonitor
      : snapshot.monitor;

  const updateProfile = useCallback(
    (
      updater:
        | ParentStudentProfile
        | ((prev: ParentStudentProfile) => ParentStudentProfile),
      options?: { resetMonitorForPreset?: boolean }
    ) => {
      const current = loadParentProfile();
      const nextRaw = typeof updater === "function" ? updater(current) : updater;
      saveParentProfile(nextRaw, options);
      setRealtimeMonitor(null);
    },
    []
  );

  const applyDemoPreset = useCallback((preset: "youssef" | "laila") => {
    const target = preset === "laila" ? LAILA_DEMO_PRESET : YOUSSEF_DEMO_PRESET;
    saveParentProfile(target, { resetMonitorForPreset: true });
    setRealtimeMonitor(null);
  }, []);

  const resetTodayMonitor = useCallback(() => {
    const fresh = buildSeededMonitorState(loadParentProfile());
    saveParentMonitorState(fresh);
    setRealtimeMonitor(null);
  }, []);

  return {
    profile: snapshot.profile,
    monitor: effectiveMonitor,
    hydrated: true,
    updateProfile,
    applyDemoPreset,
    resetTodayMonitor,
  };
}
