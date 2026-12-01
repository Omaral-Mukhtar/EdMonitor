import { rangesOverlap } from "@/lib/ta-conflicts";
import {
  GRADE_LEVEL_META,
  type ParentStudentProfile,
} from "@/lib/parent-profile";

export type PlannerCategory =
  | "school"
  | "lesson"
  | "extracurricular"
  | "study";

export interface PlannerBlock {
  id: string;
  title: string;
  category: PlannerCategory;
  dayIndex: number; // 0 = Mon .. 6 = Sun
  startMinutes: number; // minutes from midnight (e.g. 16*60 = 960)
  endMinutes: number;
  subject?: string;
  notes?: string;
}

export interface PlannerConflictItem {
  blockId: string;
  title: string;
  category: PlannerCategory;
  dayIndex: number;
  startMinutes: number;
  endMinutes: number;
}

export interface PlannerSlotSuggestion {
  dayIndex: number;
  startMinutes: number;
  endMinutes: number;
}

export interface PlannerCategoryMeta {
  id: PlannerCategory;
  label: string;
  shortLabel: string;
  cardClass: string;
  badgeClass: string;
  dotClass: string;
}

export const PLANNER_DAY_LABELS = [
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
  "Sun",
] as const;

export const PLANNER_START_MINUTES = 8 * 60; // 08:00
export const PLANNER_END_MINUTES = 21 * 60; // 21:00
export const PLANNER_STEP_MINUTES = 30;

export const PLANNER_CATEGORY_META: Record<
  PlannerCategory,
  PlannerCategoryMeta
> = {
  school: {
    id: "school",
    label: "School Classes",
    shortLabel: "School",
    cardClass: "border-blue-200 bg-blue-50/90 text-blue-950",
    badgeClass: "border-blue-200 bg-blue-50 text-blue-800",
    dotClass: "bg-blue-600",
  },
  lesson: {
    id: "lesson",
    label: "Outside Lessons",
    shortLabel: "Outside Lesson",
    cardClass: "border-amber-200 bg-amber-50/95 text-amber-950",
    badgeClass: "border-amber-200 bg-amber-50 text-amber-800",
    dotClass: "bg-amber-500",
  },
  extracurricular: {
    id: "extracurricular",
    label: "Extracurricular Activities",
    shortLabel: "Activity",
    cardClass: "border-emerald-200 bg-emerald-50/90 text-emerald-950",
    badgeClass: "border-emerald-200 bg-emerald-50 text-emerald-800",
    dotClass: "bg-emerald-600",
  },
  study: {
    id: "study",
    label: "EdMonitor Study Blocks",
    shortLabel: "Study Block",
    cardClass: "border-purple-200 bg-purple-50/95 text-purple-950",
    badgeClass: "border-purple-200 bg-purple-50 text-purple-800",
    dotClass: "bg-purple-600",
  },
};

export const PLANNER_CATEGORIES: readonly PlannerCategory[] = [
  "school",
  "lesson",
  "extracurricular",
  "study",
] as const;

export function formatMinutesHHMM(minutes: number): string {
  const safe = Math.max(0, Math.min(24 * 60, Math.floor(minutes)));
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function parseHHMMToMinutes(value: string): number | null {
  const match = /^(\d{2}):(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (h < 0 || h > 23 || m < 0 || m > 59) return null;
  return h * 60 + m;
}

/**
 * Reuses half-open interval conflict checking (`rangesOverlap` from ta-conflicts.ts)
 * to block any overlapping blocks on the same day.
 */
export function detectPlannerConflicts(
  candidate: {
    dayIndex: number;
    startMinutes: number;
    endMinutes: number;
    ignoreId?: string;
  },
  existingBlocks: PlannerBlock[]
): PlannerConflictItem[] {
  const conflicts: PlannerConflictItem[] = [];

  for (const block of existingBlocks) {
    if (candidate.ignoreId && block.id === candidate.ignoreId) {
      continue;
    }
    if (block.dayIndex !== candidate.dayIndex) {
      continue;
    }
    if (
      rangesOverlap(
        candidate.startMinutes,
        candidate.endMinutes,
        block.startMinutes,
        block.endMinutes
      )
    ) {
      conflicts.push({
        blockId: block.id,
        title: block.title,
        category: block.category,
        dayIndex: block.dayIndex,
        startMinutes: block.startMinutes,
        endMinutes: block.endMinutes,
      });
    }
  }

  return conflicts;
}

/**
 * Smart open-slot recovery engine: scans forward in 30-minute increments
 * across the student's actual free gaps (08:00–21:00) and returns up to `maxSuggestions`
 * conflict-free slots matching the requested duration.
 */
export function findConflictFreeStudySlots(params: {
  dayIndex: number;
  startMinutes: number;
  durationMinutes: number;
  existingBlocks: PlannerBlock[];
  ignoreId?: string;
  maxSuggestions?: number;
}): PlannerSlotSuggestion[] {
  const maxSuggestions = params.maxSuggestions ?? 3;
  const duration = Math.max(30, Math.round(params.durationMinutes));
  const suggestions: PlannerSlotSuggestion[] = [];
  const seen = new Set<string>();

  for (let offset = 0; offset < 7 && suggestions.length < maxSuggestions; offset += 1) {
    const dayIndex = (params.dayIndex + offset) % 7;
    let cursor =
      offset === 0
        ? Math.max(
            PLANNER_START_MINUTES,
            Math.ceil((params.startMinutes + 1) / PLANNER_STEP_MINUTES) *
              PLANNER_STEP_MINUTES
          )
        : 14 * 60; // Prefer afternoon study gaps on subsequent days first

    // Scan afternoon/evening first, then morning if needed on subsequent days
    const rangesToScan: Array<[number, number]> =
      offset === 0
        ? [[cursor, PLANNER_END_MINUTES]]
        : [
            [14 * 60, PLANNER_END_MINUTES],
            [PLANNER_START_MINUTES, 14 * 60],
          ];

    for (const [scanStart, scanEnd] of rangesToScan) {
      cursor = scanStart;
      while (
        cursor + duration <= scanEnd &&
        suggestions.length < maxSuggestions
      ) {
        const end = cursor + duration;
        const conflicts = detectPlannerConflicts(
          {
            dayIndex,
            startMinutes: cursor,
            endMinutes: end,
            ignoreId: params.ignoreId,
          },
          params.existingBlocks
        );
        const key = `${dayIndex}:${cursor}:${end}`;
        if (conflicts.length === 0 && !seen.has(key)) {
          seen.add(key);
          suggestions.push({
            dayIndex,
            startMinutes: cursor,
            endMinutes: end,
          });
        }
        cursor += PLANNER_STEP_MINUTES;
      }
    }
  }

  return suggestions;
}

/**
 * Generates a realistic Middle School (Prep 1–3) weekly timetable
 * synced directly to the active Parent Profile.
 */
export function buildSeededWeekForProfile(
  profile: ParentStudentProfile
): PlannerBlock[] {
  const gradeShort = GRADE_LEVEL_META[profile.gradeLevel].shortLabel;
  const blocks: PlannerBlock[] = [];
  const studyDuration = profile.focusStyle === "adhd_15" ? 30 : 60;
  const sprintLabel =
    profile.focusStyle === "adhd_15" ? "Gentle 15m×2" : "25m Sprint";

  // School classes Mon-Thu (0..3) and Sun (6) — realistic Egyptian Prep school week
  const schoolEnd = profile.gradeLevel === "prep_1" ? 13 * 60 + 30 : 14 * 60;
  for (const dayIndex of [0, 1, 2, 3, 6]) {
    blocks.push({
      id: `school-${dayIndex}`,
      title: `${gradeShort} School Classes`,
      category: "school",
      dayIndex,
      startMinutes: 8 * 60,
      endMinutes: schoolEnd,
      notes: profile.coreSubjects.join(" · "),
    });
  }

  // Outside lessons (Doroos) from Parent Profile
  const primaryLesson = profile.outsideLessons[0] ?? "Outside Math Lesson";
  const secondaryLesson = profile.outsideLessons[1];

  blocks.push({
    id: "lesson-mon",
    title: primaryLesson,
    category: "lesson",
    dayIndex: 0,
    startMinutes: 15 * 60 + 30,
    endMinutes: 17 * 60,
  });
  blocks.push({
    id: "lesson-wed",
    title: primaryLesson,
    category: "lesson",
    dayIndex: 2,
    startMinutes: 15 * 60 + 30,
    endMinutes: 17 * 60,
  });

  if (secondaryLesson) {
    blocks.push({
      id: "lesson-tue",
      title: secondaryLesson,
      category: "lesson",
      dayIndex: 1,
      startMinutes: 16 * 60,
      endMinutes: 17 * 60 + 30,
    });
  } else {
    blocks.push({
      id: "lesson-thu",
      title: primaryLesson,
      category: "lesson",
      dayIndex: 3,
      startMinutes: 15 * 60,
      endMinutes: 16 * 60,
    });
  }

  // Extracurricular Activities from Parent Profile
  const primaryActivity = profile.extracurriculars[0] ?? "Football Practice";
  const secondaryActivity = profile.extracurriculars[1];

  blocks.push({
    id: "activity-mon",
    title: primaryActivity,
    category: "extracurricular",
    dayIndex: 0,
    startMinutes: 17 * 60 + 30,
    endMinutes: 19 * 60,
  });
  blocks.push({
    id: "activity-thu",
    title: primaryActivity,
    category: "extracurricular",
    dayIndex: 3,
    startMinutes: 17 * 60 + 30,
    endMinutes: 19 * 60,
  });
  if (secondaryActivity) {
    blocks.push({
      id: "activity-sat",
      title: secondaryActivity,
      category: "extracurricular",
      dayIndex: 5,
      startMinutes: 11 * 60,
      endMinutes: 12 * 60 + 30,
    });
  }

  // Conflict-free EdMonitor Study Blocks placed in student's free gaps
  const core0 = profile.coreSubjects[0] ?? "Math";
  const core1 = profile.coreSubjects[1] ?? "Science";
  const core2 = profile.coreSubjects[2] ?? "English";

  blocks.push(
    {
      id: "study-mon",
      title: `EdMonitor: ${core0} (${sprintLabel})`,
      category: "study",
      dayIndex: 0,
      startMinutes: 19 * 60 + 30,
      endMinutes: 19 * 60 + 30 + studyDuration,
      subject: core0,
    },
    {
      id: "study-tue",
      title: `EdMonitor: ${core1} (${sprintLabel})`,
      category: "study",
      dayIndex: 1,
      startMinutes: 18 * 60,
      endMinutes: 18 * 60 + studyDuration,
      subject: core1,
    },
    {
      id: "study-wed",
      title: `EdMonitor: ${core0} Whiteboard`,
      category: "study",
      dayIndex: 2,
      startMinutes: 18 * 60,
      endMinutes: 18 * 60 + studyDuration,
      subject: core0,
    },
    {
      id: "study-fri",
      title: `EdMonitor: ${core2} Review`,
      category: "study",
      dayIndex: 4,
      startMinutes: 15 * 60,
      endMinutes: 15 * 60 + studyDuration,
      subject: core2,
    },
    {
      id: "study-sat",
      title: `EdMonitor: ${gradeShort} Weekly Recap`,
      category: "study",
      dayIndex: 5,
      startMinutes: 16 * 60,
      endMinutes: 16 * 60 + studyDuration,
      subject: core0,
    }
  );

  return blocks;
}

const PLANNER_STORAGE_PREFIX = "edmonitor:student-planner:v1:";

export function createPlannerBlockId(): string {
  return `block-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export function loadPlannerBlocks(
  profile: ParentStudentProfile
): PlannerBlock[] {
  const key = `${PLANNER_STORAGE_PREFIX}${profile.presetId}:${profile.studentName}`;
  if (typeof window === "undefined") {
    return buildSeededWeekForProfile(profile);
  }
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      return buildSeededWeekForProfile(profile);
    }
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return buildSeededWeekForProfile(profile);
    }
    return parsed as PlannerBlock[];
  } catch {
    return buildSeededWeekForProfile(profile);
  }
}

export function savePlannerBlocks(
  profile: ParentStudentProfile,
  blocks: PlannerBlock[]
): void {
  if (typeof window === "undefined") {
    return;
  }
  const key = `${PLANNER_STORAGE_PREFIX}${profile.presetId}:${profile.studentName}`;
  try {
    window.localStorage.setItem(key, JSON.stringify(blocks));
  } catch {
    // Non-blocking storage error
  }
}
