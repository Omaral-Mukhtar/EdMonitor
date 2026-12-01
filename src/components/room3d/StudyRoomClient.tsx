"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  BellRing,
  MoreHorizontal,
  ShieldCheck,
  Smartphone,
  Users,
  Video,
  X,
} from "lucide-react";
import { DistractionAlertBanner } from "@/components/room3d/DistractionAlertBanner";
import { FocusStatusPill } from "@/components/room3d/FocusStatusPill";
import { RoomHudDock } from "@/components/room3d/RoomHudDock";
import { RoomLeaderboardCard } from "@/components/room3d/RoomLeaderboardCard";
import { StudyRoomScene } from "@/components/room3d/StudyRoomScene";
import {
  LiveKitTableCall,
  type LiveKitCallStatus,
} from "@/components/table/LiveKitTableCall";
import { StudyTimer } from "@/components/table/StudyTimer";
import { TableChatSheet } from "@/components/table/TableChatSheet";
import { WhiteboardOverlay } from "@/components/whiteboard/WhiteboardOverlay";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useFocusGuard } from "@/hooks/useFocusGuard";
import { useParentProfile } from "@/hooks/useParentProfile";
import { useRoomPresence } from "@/hooks/useRoomPresence";
import { useSharedMedia } from "@/hooks/useSharedMedia";
import { useTableBroadcast } from "@/hooks/useTableBroadcast";
import { getCampusZoneById, type CampusRoomConfig } from "@/lib/campus-rooms";
import {
  awardStudentFocusXp,
  DISTRACTION_REASON_LABELS,
  formatDurationCompact,
  formatTailoredBadge,
  recordDistractionParentAlert,
  recordSessionSummaryParentUpdate,
  syncLiveSessionStatus,
  type MonitorSessionStatus,
} from "@/lib/parent-profile";
import {
  computeFocusScorePct,
  createInitialTimerState,
  getHaloFromTimerState,
  pauseFocusDistraction,
  visualStateToTimerPhase,
  type StudyTimerState,
} from "@/lib/study-timer";
import { createClient } from "@/lib/supabase/client";
import {
  AVATAR_COLOR_PRESETS,
  type DistractionReason,
  type TimerSyncPayload,
  type UserProfile,
} from "@/types/domain";
import { cn } from "cn";

interface StudyRoomClientProps {
  room: CampusRoomConfig;
  profile: UserProfile;
}

export function StudyRoomClient({ room, profile }: StudyRoomClientProps) {
  const router = useRouter();
  const zone = getCampusZoneById(room.subject);
  const accentHex = zone?.accentHex ?? "#2563EB";

  const { profile: parentProfile, monitor } = useParentProfile(profile.id);
  const effectiveAllowAudioVideo =
    room.allowAudioVideo && parentProfile.peerTablesAllowed;
  const studentDisplayName = parentProfile.studentName || profile.displayName;

  const [avatarColor, setAvatarColor] = useState(profile.avatarColor);
  const [rawTimerState, setTimerState] = useState<StudyTimerState>(() =>
    createInitialTimerState("pomodoro", parentProfile.sprintMinutes * 60)
  );
  // Derive parent-tailored sprint duration (15m ADHD vs 25m Standard) cleanly when idle
  const targetSprintSeconds = parentProfile.sprintMinutes * 60;
  const timerState: StudyTimerState =
    rawTimerState.visualState === "idle" &&
    rawTimerState.technique === "pomodoro" &&
    rawTimerState.customFocusSeconds !== targetSprintSeconds
      ? createInitialTimerState("pomodoro", targetSprintSeconds)
      : rawTimerState;
  const [syncedWithTable, setSyncedWithTable] = useState(false);
  const [distractionCount, setDistractionCount] = useState(0);
  const [distractionBanner, setDistractionBanner] = useState<{
    visible: boolean;
    reason: DistractionReason | null;
  }>({ visible: false, reason: null });
  const [parentAlertToast, setParentAlertToast] = useState<string | null>(null);

  const [toastDismissed, setToastDismissed] = useState(false);
  const [roomMenuOpen, setRoomMenuOpen] = useState(false);
  const [isWhiteboardOpen, setIsWhiteboardOpen] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);

  // Topic A/V table call & chat state (strictly unused in Silent rooms or Solo Focus Mode)
  const [isMicOn, setIsMicOn] = useState(false);
  const [isCamOn, setIsCamOn] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [seenMessageCount, setSeenMessageCount] = useState(0);
  const [callStatus, setCallStatus] = useState<LiveKitCallStatus>("idle");
  const [callNote, setCallNote] = useState<string | null>(null);

  const htmlPortalRef = useRef<HTMLDivElement>(null);
  const activeSessionIdRef = useRef<string | null>(null);
  const finishSessionHandlerRef = useRef<(() => Promise<void>) | null>(null);
  const resumeTimerHandlerRef = useRef<(() => Promise<void>) | null>(null);
  const timerSyncListenerRef = useRef<
    ((payload: TimerSyncPayload) => void) | null
  >(null);
  const timerStateRef = useRef(timerState);
  const distractionCountRef = useRef(distractionCount);
  const parentProfileRef = useRef(parentProfile);

  useEffect(() => {
    timerStateRef.current = timerState;
    distractionCountRef.current = distractionCount;
    parentProfileRef.current = parentProfile;
  }, [distractionCount, parentProfile, timerState]);

  // Broadcast monitor state over Supabase Realtime when available (best-effort)
  const relayMonitorRealtime = useCallback(
    (nextMonitor: ReturnType<typeof syncLiveSessionStatus>) => {
      try {
        const supabase = createClient();
        const ch = supabase.channel(`parent-monitor:${profile.id}`);
        void ch.send({
          type: "broadcast",
          event: "monitor:update",
          payload: nextMonitor,
        });
      } catch {
        // Non-blocking; localStorage + BroadcastChannel already synced synchronously
      }
    },
    [profile.id]
  );

  // Sync live session status & focused seconds to Parent Live Monitor
  const lastSyncBucketRef = useRef<string>("");
  useEffect(() => {
    const monitorStatus: MonitorSessionStatus =
      timerState.visualState === "focus"
        ? "focusing"
        : timerState.visualState === "paused_distraction"
          ? "paused_distraction"
          : timerState.visualState === "paused_manual"
            ? "paused_manual"
            : "idle";

    const bucket = `${monitorStatus}:${Math.floor(timerState.focusedSeconds / 2)}`;
    if (bucket === lastSyncBucketRef.current) {
      return;
    }
    lastSyncBucketRef.current = bucket;

    if (
      monitorStatus === "focusing" ||
      monitorStatus === "paused_manual" ||
      (monitorStatus === "idle" && timerState.focusedSeconds === 0)
    ) {
      const score =
        timerState.focusedSeconds > 0
          ? computeFocusScorePct(timerState.focusedSeconds, distractionCount)
          : undefined;
      syncLiveSessionStatus({
        profile: parentProfile,
        status: monitorStatus,
        roomName: room.name,
        sessionFocusedSeconds: timerState.focusedSeconds,
        focusScorePct: score,
      });
    }
  }, [
    distractionCount,
    parentProfile,
    room.name,
    timerState.focusedSeconds,
    timerState.visualState,
  ]);

  const registerFinishHandler = useCallback(
    (handler: (() => Promise<void>) | null) => {
      finishSessionHandlerRef.current = handler;
    },
    []
  );

  const registerResumeHandler = useCallback(
    (handler: (() => Promise<void>) | null) => {
      resumeTimerHandlerRef.current = handler;
    },
    []
  );

  const registerTimerSyncListener = useCallback(
    (listener: ((payload: TimerSyncPayload) => void) | null) => {
      timerSyncListenerRef.current = listener;
    },
    []
  );

  const handleActiveSessionChange = useCallback((sessionId: string | null) => {
    activeSessionIdRef.current = sessionId;
  }, []);

  const handleResetDistractionCount = useCallback(() => {
    setDistractionCount(0);
  }, []);

  const timerPhase = visualStateToTimerPhase(timerState.visualState);
  const baseHalo = getHaloFromTimerState(timerState.visualState);

  // Single shared webcam stream for CV Focus Guard + conditional LiveKit clone()
  const {
    cameraStatus,
    errorMessage: cameraErrorMessage,
    registerVideoElement,
    getVideoElement,
    requestCamera,
    cloneVideoTrackForCall,
    releaseClonedVideoTrack,
    stopAllMedia,
  } = useSharedMedia({
    allowAudioVideo: effectiveAllowAudioVideo,
    autoStart: parentProfile.cvFocusGuardOptIn,
  });

  const handleDistractionTriggered = useCallback(
    (reason: DistractionReason, durationMs: number) => {
      const snapshotTimer = timerStateRef.current;
      const nextDistractionTotal = distractionCountRef.current + 1;
      const activeParentProfile = parentProfileRef.current;

      setTimerState((prev) => pauseFocusDistraction(prev));
      setDistractionCount(nextDistractionTotal);
      setDistractionBanner({ visible: true, reason });

      const sessionFocusedSeconds = snapshotTimer.focusedSeconds;
      const focusScorePct =
        sessionFocusedSeconds > 0
          ? computeFocusScorePct(sessionFocusedSeconds, nextDistractionTotal)
          : Math.max(60, 100 - nextDistractionTotal * 8);

      const { monitor: updatedMonitor, event, alertSentToParent } =
        recordDistractionParentAlert({
          profile: activeParentProfile,
          reason,
          roomName: room.name,
          sessionFocusedSeconds,
          focusScorePct,
        });

      relayMonitorRealtime(updatedMonitor);

      if (alertSentToParent) {
        const reasonLabel = DISTRACTION_REASON_LABELS[reason];
        setParentAlertToast(
          `Parent notified: Timer paused (${reasonLabel}) · Studied ${formatDurationCompact(
            event.totalFocusedTodaySeconds
          )} today`
        );
      }

      const sessionId = activeSessionIdRef.current;
      if (sessionId) {
        void fetch(`/api/sessions/${sessionId}/distractions`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            reason,
            durationMs,
            triggeredAt: new Date().toISOString(),
          }),
        }).catch(() => undefined);
      }
    },
    [relayMonitorRealtime, room.name]
  );

  const handleSessionCompleted = useCallback(
    (info: {
      focusedSeconds: number;
      focusScorePct: number;
      completedSprint: boolean;
    }) => {
      const { monitor: updatedMonitor } = recordSessionSummaryParentUpdate({
        profile: parentProfileRef.current,
        roomName: room.name,
        sessionFocusedSeconds: info.focusedSeconds,
        focusScorePct: info.focusScorePct,
        completedSprint: info.completedSprint,
      });
      relayMonitorRealtime(updatedMonitor);
    },
    [relayMonitorRealtime, room.name]
  );

  const handleWhiteboardGapFixed = useCallback(() => {
    awardStudentFocusXp(parentProfileRef.current, 15);
  }, []);

  const focusGuard = useFocusGuard({
    cameraStatus,
    getVideoElement,
    timerPhase,
    enabled: !isLeaving && parentProfile.cvFocusGuardOptIn,
    onDistractionTriggered: handleDistractionTriggered,
  });

  const halo =
    timerState.visualState === "paused_distraction" ||
    (timerState.visualState === "idle" && focusGuard.isCvDistracted)
      ? "red"
      : baseHalo;

  const presence = useRoomPresence({
    roomSlug: room.slug,
    userId: profile.id,
    displayName: studentDisplayName,
    isGuest: profile.isGuest,
    avatarColor,
    technique: timerState.technique,
    timerPhase,
    syncedWithTable,
    halo,
  });

  const activeTableId = presence.selfState.tableId;
  const effectiveSyncedWithTable = Boolean(activeTableId) && syncedWithTable;

  // Consolidated single `table:{roomSlug}:{tableId}` channel for timer:sync + Topic chat:message
  const tableBroadcast = useTableBroadcast({
    roomSlug: room.slug,
    tableId: activeTableId,
    allowAudioVideo: effectiveAllowAudioVideo,
    enableTimerSync: effectiveSyncedWithTable,
    userId: profile.id,
    displayName: studentDisplayName,
    avatarColor,
    onTimerSync: useCallback((payload: TimerSyncPayload) => {
      timerSyncListenerRef.current?.(payload);
    }, []),
  });

  const resetTableCallState = useCallback(() => {
    setIsMicOn(false);
    setIsCamOn(false);
    setIsChatOpen(false);
    setSeenMessageCount(0);
    setCallStatus("idle");
    setCallNote(null);
    releaseClonedVideoTrack();
  }, [releaseClonedVideoTrack]);

  const handleFloorWalk = useCallback(
    (point: [number, number, number]) => {
      setSyncedWithTable(false);
      resetTableCallState();
      presence.walkTo(point);
    },
    [presence, resetTableCallState]
  );

  const handleStandUp = useCallback(() => {
    setSyncedWithTable(false);
    resetTableCallState();
    presence.standUp();
  }, [presence, resetTableCallState]);

  const handleSelectSeat = useCallback(
    (tableId: string, seatIndex: number) => {
      if (activeTableId && activeTableId !== tableId) {
        setSyncedWithTable(false);
        resetTableCallState();
      }
      presence.sitAtSeat(tableId, seatIndex);
    },
    [activeTableId, presence, resetTableCallState]
  );

  const handleSelectAvatarColor = async (color: string) => {
    setAvatarColor(color);
    try {
      await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayName: profile.displayName,
          avatarColor: color,
        }),
      });
    } catch {
      // Keep local color optimistic; profile persistence failure is non-blocking.
    }
  };

  const handleLeaveRoom = async () => {
    if (isLeaving) {
      return;
    }
    setIsLeaving(true);
    stopAllMedia();
    try {
      if (timerStateRef.current.focusedSeconds > 0) {
        const score = computeFocusScorePct(
          timerStateRef.current.focusedSeconds,
          distractionCountRef.current
        );
        handleSessionCompleted({
          focusedSeconds: timerStateRef.current.focusedSeconds,
          focusScorePct: score,
          completedSprint: false,
        });
      }
      if (finishSessionHandlerRef.current) {
        await finishSessionHandlerRef.current();
      }
      // Allow R3F Canvas and <Html> portals to unmount cleanly before route navigation
      await new Promise((resolve) => setTimeout(resolve, 60));
    } finally {
      router.push("/campus");
    }
  };

  const seatedAtActiveTable = activeTableId
    ? presence.members.filter((m) => m.tableId === activeTableId).length
    : 0;
  const tableLabel = activeTableId
    ? `Table ${activeTableId.replace("table-", "")} · ${seatedAtActiveTable}/${room.seatsPerTable} seated`
    : "Standing · Pick any seat";

  const showFirstVisitorToast =
    presence.isConnected &&
    presence.remoteMembers.length === 0 &&
    !toastDismissed;

  const haloDotClass =
    halo === "green"
      ? "bg-[#16A34A]"
      : halo === "red"
        ? "bg-[#DC2626]"
        : "bg-[#CA8A04]";
  const haloLabel =
    halo === "green"
      ? "Halo: Focused"
      : halo === "red"
        ? "Halo: Distracted"
        : "Halo: Break / Paused";

  const unreadChatCount =
    effectiveAllowAudioVideo && activeTableId && !isChatOpen
      ? Math.max(0, tableBroadcast.messages.length - seenMessageCount)
      : 0;

  const isTopicTableCallActive =
    effectiveAllowAudioVideo && Boolean(activeTableId) && !isLeaving;

  const showDistractionBanner =
    distractionBanner.visible && timerState.visualState === "paused_distraction";

  const liveFocusScorePct =
    timerState.focusedSeconds > 0
      ? computeFocusScorePct(timerState.focusedSeconds, distractionCount)
      : monitor.focusScorePct;

  const tailoredBadge = formatTailoredBadge(parentProfile);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#EFEAE2]">
      {/* Hidden <video> element fed by single shared base MediaStream for CV */}
      <video
        ref={registerVideoElement}
        width={640}
        height={480}
        muted
        playsInline
        autoPlay
        aria-hidden="true"
        data-testid="cv-hidden-video"
        className="pointer-events-none fixed right-0 bottom-0 -z-10 h-12 w-16 opacity-0"
      />

      {/* Full-bleed Procedural R3F Room (unmounts cleanly before route transition) */}
      {!isLeaving ? (
        <StudyRoomScene
          subject={room.subject}
          accentHex={accentHex}
          selfState={presence.selfState}
          remoteMembers={presence.remoteMembers}
          isOverlayOpen={isWhiteboardOpen}
          htmlPortal={htmlPortalRef}
          onFloorClick={handleFloorWalk}
          onSelectSeat={handleSelectSeat}
        />
      ) : null}

      {/* Persistent sibling portal target so @react-three/drei <Html> cleans up cleanly */}
      <div
        ref={htmlPortalRef}
        className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
      />

      {/* Non-blocking HUD Overlay Layer */}
      <div className="pointer-events-none fixed inset-0 z-20">
        {/* Top-Left Compact Frosted Pill + Dropdown + CV Status Pill */}
        <div className="pointer-events-none fixed top-4 left-4 z-20 flex flex-col items-start">
          <div className="pointer-events-auto flex h-11 items-center gap-2 rounded-full border border-slate-200/80 bg-white/90 px-3 text-slate-800 shadow-lg backdrop-blur-md">
            <Link
              href="/campus"
              onClick={(event) => {
                event.preventDefault();
                void handleLeaveRoom();
              }}
              className="inline-flex items-center gap-1 rounded-full px-1.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
            >
              <ArrowLeft className="size-3.5" />
              <span>Rooms</span>
            </Link>

            <span className="text-slate-300" aria-hidden="true">
              ·
            </span>

            <span className="tabular-mono text-xs font-semibold text-slate-600">
              {room.code}
            </span>
            <span className="max-w-36 truncate text-xs font-semibold text-slate-900 sm:max-w-48">
              {room.name}
            </span>

            {effectiveAllowAudioVideo ? (
              <Badge
                variant="outline"
                data-testid="room-mode-badge"
                className="hidden gap-1 rounded-full border-indigo-200/80 bg-indigo-50/90 px-2 py-0 text-[11px] font-medium text-indigo-700 sm:inline-flex"
              >
                <Video className="size-3" />
                <span>{room.modeBadge}</span>
              </Badge>
            ) : null}

            <span className="tabular-mono rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
              {presence.members.length}/{room.capacity}
            </span>

            <Button
              type="button"
              size="icon-xs"
              variant="ghost"
              aria-label="Room and avatar options"
              aria-expanded={roomMenuOpen}
              onClick={() => setRoomMenuOpen((prev) => !prev)}
              data-testid="room-options-trigger"
              className="size-7 rounded-full text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            >
              <MoreHorizontal className="size-4" />
            </Button>
          </div>

          <div className="pointer-events-auto mt-2 flex flex-wrap items-center gap-2">
            <FocusStatusPill
              cvStatus={
                parentProfile.cvFocusGuardOptIn
                  ? focusGuard.cvStatus
                  : "camera_off"
              }
              halo={halo}
              isBreakMode={timerState.visualState === "break"}
              distractionReason={
                distractionBanner.visible
                  ? distractionBanner.reason
                  : focusGuard.lastReason
              }
              cameraError={
                parentProfile.cvFocusGuardOptIn
                  ? cameraErrorMessage
                  : "Opted out in Parent Portal"
              }
              cvError={focusGuard.cvErrorMessage}
              onRetryCamera={() => {
                void requestCamera();
              }}
            />
            <Link
              href="/parent-profile"
              data-testid="room-tailored-badge"
              className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-indigo-200/90 bg-white/90 px-3 py-1.5 text-[11px] font-semibold text-indigo-800 shadow-md backdrop-blur-md hover:bg-indigo-50"
            >
              <ShieldCheck className="size-3.5 text-indigo-600" />
              <span>{tailoredBadge}</span>
            </Link>
          </div>

          {roomMenuOpen ? (
            <div
              data-testid="room-options-popover"
              className="pointer-events-auto mt-2 flex w-68 flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white/95 p-3.5 text-xs text-slate-800 shadow-xl backdrop-blur-md"
            >
              <div className="flex items-center justify-between gap-2">
                <div
                  data-testid="room-table-badge"
                  className="flex items-center gap-1.5 font-medium text-slate-700"
                >
                  <Users className="size-3.5 text-slate-400" />
                  <span>{tableLabel}</span>
                </div>
                <span className="tabular-mono text-[11px] text-slate-500">
                  {presence.members.length}/{room.capacity} in room
                </span>
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 pt-2.5">
                <span className="font-medium text-slate-600">Focus status</span>
                <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-slate-700">
                  <span className={cn("size-2 rounded-full", haloDotClass)} />
                  <span>{haloLabel}</span>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 pt-2.5">
                <span className="font-medium text-slate-600">Avatar color</span>
                <div className="flex items-center gap-1.5">
                  {AVATAR_COLOR_PRESETS.map((preset) => {
                    const selected =
                      avatarColor.toUpperCase() === preset.toUpperCase();
                    return (
                      <button
                        key={preset}
                        type="button"
                        aria-label={`Select avatar color ${preset}`}
                        onClick={() => void handleSelectAvatarColor(preset)}
                        className={cn(
                          "size-4 rounded-full border transition-transform hover:scale-110",
                          selected
                            ? "scale-110 border-slate-900 ring-2 ring-slate-900/20"
                            : "border-slate-300"
                        )}
                        style={{ backgroundColor: preset }}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Clean Live Demo Helper for Phone Pause -> Parent Alert Verification */}
              <div className="flex flex-col gap-1.5 border-t border-slate-100 pt-2.5">
                <Button
                  type="button"
                  size="xs"
                  variant="outline"
                  data-testid="demo-trigger-phone-pause"
                  onClick={() => {
                    setRoomMenuOpen(false);
                    handleDistractionTriggered("cell_phone", 3200);
                  }}
                  className="h-7.5 w-full justify-center gap-1.5 rounded-lg border-red-200 bg-red-50/70 text-[11px] font-semibold text-red-800 hover:bg-red-100"
                >
                  <Smartphone className="size-3.5 text-red-600" />
                  <span>Demo: Trigger Phone Pause Alert</span>
                </Button>
              </div>
            </div>
          ) : null}
        </div>

        {/* Top-Center Transient Distraction Alert Banner + Dismissible Parent Alert Sent Toast */}
        <div className="pointer-events-none fixed top-4 left-1/2 z-30 flex -translate-x-1/2 flex-col items-center gap-2">
          <DistractionAlertBanner
            reason={distractionBanner.reason}
            visible={showDistractionBanner}
            onResumeFocus={() => {
              setDistractionBanner({ visible: false, reason: null });
              void resumeTimerHandlerRef.current?.();
            }}
            onDismiss={() =>
              setDistractionBanner((prev) => ({ ...prev, visible: false }))
            }
          />

          {parentAlertToast ? (
            <div
              role="status"
              data-testid="parent-alert-sent-toast"
              className="pointer-events-auto flex items-center gap-2.5 rounded-full border border-indigo-200 bg-indigo-50/95 px-4 py-2 text-xs font-medium text-indigo-950 shadow-lg backdrop-blur-md"
            >
              <BellRing className="size-3.5 shrink-0 text-indigo-600" />
              <span>{parentAlertToast}</span>
              <span className="hidden rounded-full bg-white/80 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 sm:inline">
                0 frames
              </span>
              <button
                type="button"
                aria-label="Dismiss parent alert notification"
                onClick={() => setParentAlertToast(null)}
                className="rounded-full p-0.5 text-indigo-500 hover:bg-indigo-100 hover:text-indigo-900"
              >
                <X className="size-3.5" />
              </button>
            </div>
          ) : null}
        </div>

        {/* First-Visitor Empty Room Toast (cleanly above bottom dock) */}
        {showFirstVisitorToast ? (
          <div
            data-testid="empty-room-toast"
            role="status"
            className="pointer-events-auto fixed bottom-[5.25rem] left-1/2 z-30 flex max-w-md -translate-x-1/2 items-center gap-3 rounded-full border border-slate-200/80 bg-white/90 px-4 py-2 text-xs text-slate-700 shadow-lg backdrop-blur-md"
          >
            <span>
              Pick any chair to start a {parentProfile.sprintMinutes}m focus
              sprint or open the Prep 1–3 Math AI whiteboard.
            </span>
            <button
              type="button"
              aria-label="Dismiss message"
              onClick={() => setToastDismissed(true)}
              className="rounded-full p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="size-3.5" />
            </button>
          </div>
        ) : null}

        {/* Top-Right Minimal Timer Pill + Popover */}
        <div
          className={cn(
            "pointer-events-none fixed top-4 z-20 transition-all duration-200",
            isTopicTableCallActive && isChatOpen ? "right-[21rem]" : "right-4"
          )}
        >
          <StudyTimer
            roomSlug={room.slug}
            subject={room.subject}
            userId={profile.id}
            tableId={activeTableId}
            timerState={timerState}
            syncedWithTable={effectiveSyncedWithTable}
            distractionCount={distractionCount}
            sprintMinutes={parentProfile.sprintMinutes}
            onResetDistractionCount={handleResetDistractionCount}
            onActiveSessionChange={handleActiveSessionChange}
            onSendTimerSync={tableBroadcast.sendTimerSync}
            registerTimerSyncListener={registerTimerSyncListener}
            registerResumeHandler={registerResumeHandler}
            onStateChange={setTimerState}
            onSyncedWithTableChange={setSyncedWithTable}
            registerFinishHandler={registerFinishHandler}
            onSessionCompleted={handleSessionCompleted}
          />
        </div>

        {/* Bottom-Left Collapsible Study Room Focus Leaderboard */}
        <RoomLeaderboardCard
          parentProfile={parentProfile}
          monitor={monitor}
          selfUserId={profile.id}
          selfStreakDays={profile.currentStreakDays}
          liveSessionFocusedSeconds={timerState.focusedSeconds}
          liveFocusScorePct={liveFocusScorePct}
          remoteMembers={presence.remoteMembers}
        />

        {/* Topic A/V LiveKit Table Call + Slide-Over Chat Sheet (hidden in Silent rooms or Solo Mode) */}
        {isTopicTableCallActive && activeTableId ? (
          <LiveKitTableCall
            roomSlug={room.slug}
            tableId={activeTableId}
            allowAudioVideo={effectiveAllowAudioVideo}
            isMicOn={isMicOn}
            isCamOn={isCamOn}
            cloneVideoTrackForCall={cloneVideoTrackForCall}
            releaseClonedVideoTrack={releaseClonedVideoTrack}
            onStatusChange={(status, note) => {
              setCallStatus(status);
              setCallNote(note ?? null);
            }}
            onMicForceOff={() => setIsMicOn(false)}
            onCamForceOff={() => setIsCamOn(false)}
          >
            {(videoStripSlot) => (
              <TableChatSheet
                open={isChatOpen}
                tableId={activeTableId}
                currentUserId={profile.id}
                messages={tableBroadcast.messages}
                callStatus={callStatus}
                callNote={callNote}
                videoStripSlot={videoStripSlot}
                onSendMessage={tableBroadcast.sendChatMessage}
                onClose={() => {
                  setSeenMessageCount(tableBroadcast.messages.length);
                  setIsChatOpen(false);
                }}
              />
            )}
          </LiveKitTableCall>
        ) : null}

        {/* Bottom-Center HUD Dock */}
        <div className="pointer-events-none fixed bottom-5 left-1/2 z-20 -translate-x-1/2">
          <RoomHudDock
            room={room}
            tableId={activeTableId}
            peerTablesAllowed={parentProfile.peerTablesAllowed}
            isLeaving={isLeaving}
            isMicOn={isMicOn}
            isCamOn={isCamOn}
            isCameraAvailable={cameraStatus === "active"}
            isChatOpen={isChatOpen}
            isWhiteboardOpen={isWhiteboardOpen}
            unreadChatCount={unreadChatCount}
            callStatus={callStatus}
            onToggleMic={() => setIsMicOn((prev) => !prev)}
            onToggleCam={() => setIsCamOn((prev) => !prev)}
            onToggleChat={() => {
              setSeenMessageCount(tableBroadcast.messages.length);
              setIsChatOpen((prev) => !prev);
            }}
            onToggleWhiteboard={() => setIsWhiteboardOpen((prev) => !prev)}
            onStandUp={handleStandUp}
            onLeaveRoom={() => void handleLeaveRoom()}
          />
        </div>
      </div>

      {/* Solo Whiteboard & Math AI Overlay (pauses R3F frameloop="never", strictly local state) */}
      {!isLeaving ? (
        <WhiteboardOverlay
          open={isWhiteboardOpen}
          room={room}
          tableId={activeTableId}
          onClose={() => setIsWhiteboardOpen(false)}
          onConceptGapDiagnosed={handleWhiteboardGapFixed}
        />
      ) : null}
    </div>
  );
}
