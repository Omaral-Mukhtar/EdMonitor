import type { DistractionReason } from "@/types/domain";

export type GradeLevel = "prep_1" | "prep_2" | "prep_3";

export type FocusStyle = "standard_25" | "adhd_15";

export type DailyGoalMinutes = 60 | 90 | 120;

export type LeaderboardMode = "nickname_ranking" | "personal_only";

export type ParentPresetId = "youssef" | "laila" | "custom";

export type MonitorSessionStatus =
  | "idle"
  | "focusing"
  | "paused_distraction"
  | "paused_manual"
  | "completed";

export interface ParentStudentProfile {
  presetId: ParentPresetId;
  studentName: string;
  gradeLevel: GradeLevel;
  focusStyle: FocusStyle;
  sprintMinutes: 25 | 15;
  dailyGoalMinutes: DailyGoalMinutes;
  coreSubjects: string[];
  outsideLessons: string[];
  extracurriculars: string[];
  cvFocusGuardOptIn: boolean;
  parentDistractionAlerts: boolean;
  peerTablesAllowed: boolean;
  leaderboardMode: LeaderboardMode;
  updatedAt: string;
}

export type ParentNotificationType =
  | "distraction_pause"
  | "session_summary"
  | "profile_updated";

export interface ParentNotificationEvent {
  id: string;
  type: ParentNotificationType;
  studentName: string;
  gradeLabel: string;
  reason?: DistractionReason;
  reasonLabel?: string;
  roomName: string;
  sessionFocusedSeconds: number;
  totalFocusedTodaySeconds: number;
  dailyGoalMinutes: number;
  focusScorePct: number;
  timestamp: string;
  videoFramesUploaded: 0;
}

export interface ParentMonitorState {
  dateKey: string;
  profileKey: string;
  studentName: string;
  gradeLabel: string;
  dailyGoalMinutes: number;
  totalFocusedTodaySeconds: number;
  currentSessionFocusedSeconds: number;
  currentSessionStatus: MonitorSessionStatus;
  currentRoomName: string | null;
  focusScorePct: number;
  distractionsToday: number;
  xp: number;
  notifications: ParentNotificationEvent[];
  updatedAt: string;
}

export const GRADE_LEVEL_META: Record<
  GradeLevel,
  { label: string; shortLabel: string; gradeNumber: number }
> = {
  prep_1: {
    label: "Prep 1 / Grade 7",
    shortLabel: "Prep 1",
    gradeNumber: 7,
  },
  prep_2: {
    label: "Prep 2 / Grade 8",
    shortLabel: "Prep 2",
    gradeNumber: 8,
  },
  prep_3: {
    label: "Prep 3 / Grade 9",
    shortLabel: "Prep 3",
    gradeNumber: 9,
  },
};

export const CORE_SUBJECT_OPTIONS = [
  "Math",
  "Science",
  "English",
  "Arabic",
  "Social Studies",
  "Coding & ICT",
] as const;

export const DISTRACTION_REASON_LABELS: Record<DistractionReason, string> = {
  cell_phone: "Phone detected",
  face_absent: "Away from desk",
  look_away: "Looking away from desk",
};

export const PARENT_PROFILE_STORAGE_KEY = "edmonitor:parent-profile:v1";
export const PARENT_MONITOR_STORAGE_KEY = "edmonitor:parent-monitor:v1";
export const PARENT_SYNC_CHANNEL_NAME = "edmonitor-parent-sync-v1";
export const PARENT_SYNC_DOM_EVENT = "edmonitor:parent-sync";

export const YOUSSEF_DEMO_PRESET: ParentStudentProfile = {
  presetId: "youssef",
  studentName: "Youssef",
  gradeLevel: "prep_3",
  focusStyle: "standard_25",
  sprintMinutes: 25,
  dailyGoalMinutes: 90,
  coreSubjects: ["Math", "Science", "English"],
  outsideLessons: ["Outside Math Lesson", "Outside Science Lesson"],
  extracurriculars: ["Football Practice"],
  cvFocusGuardOptIn: true,
  parentDistractionAlerts: true,
  peerTablesAllowed: true,
  leaderboardMode: "nickname_ranking",
  updatedAt: "2026-11-28T08:00:00.000Z",
};

export const LAILA_DEMO_PRESET: ParentStudentProfile = {
  presetId: "laila",
  studentName: "Laila",
  gradeLevel: "prep_1",
  focusStyle: "adhd_15",
  sprintMinutes: 15,
  dailyGoalMinutes: 60,
  coreSubjects: ["Math", "Science", "Arabic"],
  outsideLessons: ["Outside English Lesson"],
  extracurriculars: ["Swimming", "Art Club"],
  cvFocusGuardOptIn: true,
  parentDistractionAlerts: true,
  peerTablesAllowed: false,
  leaderboardMode: "personal_only",
  updatedAt: "2026-11-28T08:00:00.000Z",
};

export const DEFAULT_PARENT_PROFILE: ParentStudentProfile = YOUSSEF_DEMO_PRESET;

export function getLocalDateKey(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function formatTailoredBadge(profile: ParentStudentProfile): string {
  const grade = GRADE_LEVEL_META[profile.gradeLevel].shortLabel;
  return `Tailored for ${profile.studentName} · ${grade} · ${profile.sprintMinutes}m`;
}

export function formatDurationCompact(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  if (minutes === 0) {
    return `${seconds}s`;
  }
  return `${minutes}m ${String(seconds).padStart(2, "0")}s`;
}

export function getSprintMinutesForStyle(focusStyle: FocusStyle): 25 | 15 {
  return focusStyle === "adhd_15" ? 15 : 25;
}

export function buildSeededMonitorState(
  profile: ParentStudentProfile,
  now: Date = new Date()
): ParentMonitorState {
  const dateKey = getLocalDateKey(now);
  const gradeLabel = GRADE_LEVEL_META[profile.gradeLevel].label;
  const isLaila = profile.presetId === "laila";
  const seededFocusedSeconds = isLaila ? 15 * 60 : 25 * 60;
  const earlierTs = new Date(now.getTime() - 25 * 60 * 1000).toISOString();

  return {
    dateKey,
    profileKey: `${profile.presetId}:${profile.studentName}`,
    studentName: profile.studentName,
    gradeLabel,
    dailyGoalMinutes: profile.dailyGoalMinutes,
    totalFocusedTodaySeconds: seededFocusedSeconds,
    currentSessionFocusedSeconds: 0,
    currentSessionStatus: "idle",
    currentRoomName: null,
    focusScorePct: isLaila ? 96 : 94,
    distractionsToday: 0,
    xp: isLaila ? 40 : 65,
    notifications: [
      {
        id: `seed-${profile.presetId}-${dateKey}`,
        type: "session_summary",
        studentName: profile.studentName,
        gradeLabel,
        roomName: isLaila
          ? "Gentle Focus Hall (ADHD-Friendly)"
          : "Prep 3 · Quadratics & Parabolas",
        sessionFocusedSeconds: seededFocusedSeconds,
        totalFocusedTodaySeconds: seededFocusedSeconds,
        dailyGoalMinutes: profile.dailyGoalMinutes,
        focusScorePct: isLaila ? 96 : 94,
        timestamp: earlierTs,
        videoFramesUploaded: 0,
      },
    ],
    updatedAt: now.toISOString(),
  };
}

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

function emitSyncMessage(payload: {
  kind: "profile" | "monitor";
  profile?: ParentStudentProfile;
  monitor?: ParentMonitorState;
}): void {
  if (!isBrowser()) {
    return;
  }

  try {
    if (typeof BroadcastChannel !== "undefined") {
      const channel = new BroadcastChannel(PARENT_SYNC_CHANNEL_NAME);
      channel.postMessage(payload);
      channel.close();
    }
  } catch {
    // Non-blocking in environments without BroadcastChannel
  }

  try {
    window.dispatchEvent(
      new CustomEvent(PARENT_SYNC_DOM_EVENT, { detail: payload })
    );
  } catch {
    // Ignore CustomEvent failure
  }
}

export function loadParentProfile(): ParentStudentProfile {
  if (!isBrowser()) {
    return DEFAULT_PARENT_PROFILE;
  }
  try {
    const raw = window.localStorage.getItem(PARENT_PROFILE_STORAGE_KEY);
    if (!raw) {
      return DEFAULT_PARENT_PROFILE;
    }
    const parsed = JSON.parse(raw) as Partial<ParentStudentProfile>;
    if (!parsed || typeof parsed.studentName !== "string") {
      return DEFAULT_PARENT_PROFILE;
    }
    const focusStyle: FocusStyle =
      parsed.focusStyle === "adhd_15" ? "adhd_15" : "standard_25";
    const gradeLevel: GradeLevel =
      parsed.gradeLevel === "prep_1" ||
      parsed.gradeLevel === "prep_2" ||
      parsed.gradeLevel === "prep_3"
        ? parsed.gradeLevel
        : "prep_3";
    const dailyGoalMinutes: DailyGoalMinutes =
      parsed.dailyGoalMinutes === 60 ||
      parsed.dailyGoalMinutes === 90 ||
      parsed.dailyGoalMinutes === 120
        ? parsed.dailyGoalMinutes
        : 90;

    return {
      presetId:
        parsed.presetId === "youssef" ||
        parsed.presetId === "laila" ||
        parsed.presetId === "custom"
          ? parsed.presetId
          : "custom",
      studentName: parsed.studentName.trim() || "Youssef",
      gradeLevel,
      focusStyle,
      sprintMinutes: getSprintMinutesForStyle(focusStyle),
      dailyGoalMinutes,
      coreSubjects: Array.isArray(parsed.coreSubjects)
        ? parsed.coreSubjects.filter((s): s is string => typeof s === "string")
        : DEFAULT_PARENT_PROFILE.coreSubjects,
      outsideLessons: Array.isArray(parsed.outsideLessons)
        ? parsed.outsideLessons.filter((s): s is string => typeof s === "string")
        : DEFAULT_PARENT_PROFILE.outsideLessons,
      extracurriculars: Array.isArray(parsed.extracurriculars)
        ? parsed.extracurriculars.filter((s): s is string => typeof s === "string")
        : DEFAULT_PARENT_PROFILE.extracurriculars,
      cvFocusGuardOptIn:
        typeof parsed.cvFocusGuardOptIn === "boolean"
          ? parsed.cvFocusGuardOptIn
          : true,
      parentDistractionAlerts:
        typeof parsed.parentDistractionAlerts === "boolean"
          ? parsed.parentDistractionAlerts
          : true,
      peerTablesAllowed:
        typeof parsed.peerTablesAllowed === "boolean"
          ? parsed.peerTablesAllowed
          : true,
      leaderboardMode:
        parsed.leaderboardMode === "personal_only"
          ? "personal_only"
          : "nickname_ranking",
      updatedAt:
        typeof parsed.updatedAt === "string"
          ? parsed.updatedAt
          : new Date().toISOString(),
    };
  } catch {
    return DEFAULT_PARENT_PROFILE;
  }
}

export function loadParentMonitorState(
  profile: ParentStudentProfile = loadParentProfile()
): ParentMonitorState {
  if (!isBrowser()) {
    return buildSeededMonitorState(profile);
  }
  const todayKey = getLocalDateKey();
  const expectedProfileKey = `${profile.presetId}:${profile.studentName}`;

  try {
    const raw = window.localStorage.getItem(PARENT_MONITOR_STORAGE_KEY);
    if (!raw) {
      return buildSeededMonitorState(profile);
    }
    const parsed = JSON.parse(raw) as Partial<ParentMonitorState>;
    if (
      !parsed ||
      parsed.dateKey !== todayKey ||
      parsed.profileKey !== expectedProfileKey
    ) {
      return buildSeededMonitorState(profile);
    }
    return {
      dateKey: todayKey,
      profileKey: expectedProfileKey,
      studentName: profile.studentName,
      gradeLabel: GRADE_LEVEL_META[profile.gradeLevel].label,
      dailyGoalMinutes: profile.dailyGoalMinutes,
      totalFocusedTodaySeconds: Math.max(
        0,
        Number(parsed.totalFocusedTodaySeconds) || 0
      ),
      currentSessionFocusedSeconds: Math.max(
        0,
        Number(parsed.currentSessionFocusedSeconds) || 0
      ),
      currentSessionStatus: parsed.currentSessionStatus ?? "idle",
      currentRoomName: parsed.currentRoomName ?? null,
      focusScorePct:
        typeof parsed.focusScorePct === "number"
          ? Math.max(0, Math.min(100, Math.round(parsed.focusScorePct)))
          : 95,
      distractionsToday: Math.max(0, Number(parsed.distractionsToday) || 0),
      xp: Math.max(0, Number(parsed.xp) || 0),
      notifications: Array.isArray(parsed.notifications)
        ? parsed.notifications.slice(0, 30)
        : [],
      updatedAt:
        typeof parsed.updatedAt === "string"
          ? parsed.updatedAt
          : new Date().toISOString(),
    };
  } catch {
    return buildSeededMonitorState(profile);
  }
}

export function saveParentMonitorState(state: ParentMonitorState): ParentMonitorState {
  if (isBrowser()) {
    try {
      window.localStorage.setItem(
        PARENT_MONITOR_STORAGE_KEY,
        JSON.stringify(state)
      );
    } catch {
      // Ignore storage quota errors
    }
  }
  emitSyncMessage({ kind: "monitor", monitor: state });
  return state;
}

export function saveParentProfile(
  next: ParentStudentProfile,
  options?: { resetMonitorForPreset?: boolean }
): ParentStudentProfile {
  const normalized: ParentStudentProfile = {
    ...next,
    studentName: next.studentName.trim() || "Student",
    sprintMinutes: getSprintMinutesForStyle(next.focusStyle),
    updatedAt: new Date().toISOString(),
  };

  if (isBrowser()) {
    try {
      window.localStorage.setItem(
        PARENT_PROFILE_STORAGE_KEY,
        JSON.stringify(normalized)
      );
    } catch {
      // Ignore storage quota errors
    }
  }

  emitSyncMessage({ kind: "profile", profile: normalized });

  const currentMonitor = options?.resetMonitorForPreset
    ? buildSeededMonitorState(normalized)
    : {
        ...loadParentMonitorState(normalized),
        studentName: normalized.studentName,
        gradeLabel: GRADE_LEVEL_META[normalized.gradeLevel].label,
        dailyGoalMinutes: normalized.dailyGoalMinutes,
        profileKey: `${normalized.presetId}:${normalized.studentName}`,
        updatedAt: normalized.updatedAt,
      };

  saveParentMonitorState(currentMonitor);
  return normalized;
}

export function sendBrowserParentNotification(
  title: string,
  body: string
): boolean {
  if (!isBrowser() || typeof Notification === "undefined") {
    return false;
  }
  if (Notification.permission !== "granted") {
    return false;
  }
  try {
    new Notification(title, {
      body,
      tag: "edmonitor-parent-alert",
    });
    return true;
  } catch {
    return false;
  }
}

export function syncLiveSessionStatus(params: {
  profile: ParentStudentProfile;
  status: MonitorSessionStatus;
  roomName: string | null;
  sessionFocusedSeconds: number;
  focusScorePct?: number;
}): ParentMonitorState {
  const prev = loadParentMonitorState(params.profile);
  const next: ParentMonitorState = {
    ...prev,
    studentName: params.profile.studentName,
    gradeLabel: GRADE_LEVEL_META[params.profile.gradeLevel].label,
    dailyGoalMinutes: params.profile.dailyGoalMinutes,
    currentSessionStatus: params.status,
    currentRoomName: params.roomName,
    currentSessionFocusedSeconds: Math.max(
      0,
      Math.floor(params.sessionFocusedSeconds)
    ),
    focusScorePct:
      typeof params.focusScorePct === "number"
        ? params.focusScorePct
        : prev.focusScorePct,
    updatedAt: new Date().toISOString(),
  };
  return saveParentMonitorState(next);
}

export function recordDistractionParentAlert(params: {
  profile: ParentStudentProfile;
  reason: DistractionReason;
  roomName: string;
  sessionFocusedSeconds: number;
  focusScorePct: number;
}): {
  monitor: ParentMonitorState;
  event: ParentNotificationEvent;
  alertSentToParent: boolean;
} {
  const prev = loadParentMonitorState(params.profile);
  const safeSessionSeconds = Math.max(
    0,
    Math.floor(params.sessionFocusedSeconds)
  );
  // Effective total studied today includes prior completed blocks + live session progress
  const totalToday = prev.totalFocusedTodaySeconds + safeSessionSeconds;
  const reasonLabel = DISTRACTION_REASON_LABELS[params.reason];
  const timestamp = new Date().toISOString();

  const event: ParentNotificationEvent = {
    id: `alert-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    type: "distraction_pause",
    studentName: params.profile.studentName,
    gradeLabel: GRADE_LEVEL_META[params.profile.gradeLevel].label,
    reason: params.reason,
    reasonLabel,
    roomName: params.roomName,
    sessionFocusedSeconds: safeSessionSeconds,
    totalFocusedTodaySeconds: totalToday,
    dailyGoalMinutes: params.profile.dailyGoalMinutes,
    focusScorePct: params.focusScorePct,
    timestamp,
    videoFramesUploaded: 0,
  };

  const alertSentToParent = params.profile.parentDistractionAlerts;

  const next: ParentMonitorState = {
    ...prev,
    studentName: params.profile.studentName,
    gradeLabel: GRADE_LEVEL_META[params.profile.gradeLevel].label,
    dailyGoalMinutes: params.profile.dailyGoalMinutes,
    currentSessionStatus: "paused_distraction",
    currentRoomName: params.roomName,
    currentSessionFocusedSeconds: safeSessionSeconds,
    focusScorePct: params.focusScorePct,
    distractionsToday: prev.distractionsToday + 1,
    notifications: alertSentToParent
      ? [event, ...prev.notifications].slice(0, 30)
      : prev.notifications,
    updatedAt: timestamp,
  };

  saveParentMonitorState(next);

  if (alertSentToParent) {
    sendBrowserParentNotification(
      `EdMonitor Parent Alert · ${params.profile.studentName}`,
      `Timer paused (${reasonLabel}) · Studied ${formatDurationCompact(totalToday)} today (Goal: ${params.profile.dailyGoalMinutes}m). Metadata only — 0 frames.`
    );
  }

  return { monitor: next, event, alertSentToParent };
}

export function recordSessionSummaryParentUpdate(params: {
  profile: ParentStudentProfile;
  roomName: string;
  sessionFocusedSeconds: number;
  focusScorePct: number;
  completedSprint: boolean;
}): {
  monitor: ParentMonitorState;
  event: ParentNotificationEvent;
} {
  const prev = loadParentMonitorState(params.profile);
  const safeSessionSeconds = Math.max(
    0,
    Math.floor(params.sessionFocusedSeconds)
  );
  const newTotalToday = prev.totalFocusedTodaySeconds + safeSessionSeconds;
  const xpEarned = params.completedSprint
    ? 25
    : safeSessionSeconds >= 60
      ? 10
      : 5;
  const timestamp = new Date().toISOString();

  const event: ParentNotificationEvent = {
    id: `summary-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    type: "session_summary",
    studentName: params.profile.studentName,
    gradeLabel: GRADE_LEVEL_META[params.profile.gradeLevel].label,
    roomName: params.roomName,
    sessionFocusedSeconds: safeSessionSeconds,
    totalFocusedTodaySeconds: newTotalToday,
    dailyGoalMinutes: params.profile.dailyGoalMinutes,
    focusScorePct: params.focusScorePct,
    timestamp,
    videoFramesUploaded: 0,
  };

  const next: ParentMonitorState = {
    ...prev,
    studentName: params.profile.studentName,
    gradeLabel: GRADE_LEVEL_META[params.profile.gradeLevel].label,
    dailyGoalMinutes: params.profile.dailyGoalMinutes,
    totalFocusedTodaySeconds: newTotalToday,
    currentSessionFocusedSeconds: 0,
    currentSessionStatus: "completed",
    currentRoomName: params.roomName,
    focusScorePct: params.focusScorePct,
    xp: prev.xp + xpEarned,
    notifications: [event, ...prev.notifications].slice(0, 30),
    updatedAt: timestamp,
  };

  saveParentMonitorState(next);

  if (params.profile.parentDistractionAlerts) {
    sendBrowserParentNotification(
      `EdMonitor Session Summary · ${params.profile.studentName}`,
      `Completed ${formatDurationCompact(safeSessionSeconds)} in ${params.roomName} · Total today: ${formatDurationCompact(newTotalToday)} / ${params.profile.dailyGoalMinutes}m.`
    );
  }

  return { monitor: next, event };
}

export function awardStudentFocusXp(
  profile: ParentStudentProfile,
  deltaXp: number
): ParentMonitorState {
  const prev = loadParentMonitorState(profile);
  const next: ParentMonitorState = {
    ...prev,
    xp: prev.xp + Math.max(0, Math.floor(deltaXp)),
    updatedAt: new Date().toISOString(),
  };
  return saveParentMonitorState(next);
}
