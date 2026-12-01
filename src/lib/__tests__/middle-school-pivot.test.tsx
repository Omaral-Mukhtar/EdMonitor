import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { StudentPlannerShell } from "@/components/planner/StudentPlannerShell";
import { RoomLeaderboardCard } from "@/components/room3d/RoomLeaderboardCard";
import { buildWhiteboardSystemInstruction } from "@/lib/ai/prompts";
import { getMathSyllabusTopic } from "@/lib/ai/math-syllabus";
import {
  buildSeededMonitorState,
  formatTailoredBadge,
  LAILA_DEMO_PRESET,
  loadParentMonitorState,
  recordDistractionParentAlert,
  recordSessionSummaryParentUpdate,
  saveParentProfile,
  YOUSSEF_DEMO_PRESET,
} from "@/lib/parent-profile";
import {
  buildSeededWeekForProfile,
  detectPlannerConflicts,
  findConflictFreeStudySlots,
} from "@/lib/student-planner";

vi.mock("@/lib/supabase/client", () => ({
  createClient: vi.fn(() => ({
    channel: vi.fn(() => ({
      on: vi.fn().mockReturnThis(),
      subscribe: vi.fn().mockReturnThis(),
      send: vi.fn(),
    })),
    removeChannel: vi.fn(),
  })),
}));

describe("Middle School Pivot (Grades 7–9 / Prep 1–3)", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    cleanup();
  });

  it("formats tailored badges and persists Youssef vs Laila demo presets", () => {
    expect(formatTailoredBadge(YOUSSEF_DEMO_PRESET)).toBe(
      "Tailored for Youssef · Prep 3 · 25m"
    );
    expect(formatTailoredBadge(LAILA_DEMO_PRESET)).toBe(
      "Tailored for Laila · Prep 1 · 15m"
    );

    saveParentProfile(LAILA_DEMO_PRESET, { resetMonitorForPreset: true });
    const monitor = loadParentMonitorState(LAILA_DEMO_PRESET);
    expect(monitor.studentName).toBe("Laila");
    expect(monitor.dailyGoalMinutes).toBe(60);
    expect(monitor.notifications[0]?.videoFramesUploaded).toBe(0);
  });

  it("records metadata-only distraction pause alerts and session summaries with 0 frames", () => {
    saveParentProfile(YOUSSEF_DEMO_PRESET, { resetMonitorForPreset: true });
    const initial = loadParentMonitorState(YOUSSEF_DEMO_PRESET);

    const { monitor, event, alertSentToParent } = recordDistractionParentAlert({
      profile: YOUSSEF_DEMO_PRESET,
      reason: "cell_phone",
      roomName: "Prep 3 · Quadratics & Parabolas",
      sessionFocusedSeconds: 320,
      focusScorePct: 84,
    });

    expect(alertSentToParent).toBe(true);
    expect(event.videoFramesUploaded).toBe(0);
    expect(event.reason).toBe("cell_phone");
    expect(event.sessionFocusedSeconds).toBe(320);
    expect(event.totalFocusedTodaySeconds).toBe(
      initial.totalFocusedTodaySeconds + 320
    );
    expect(monitor.currentSessionStatus).toBe("paused_distraction");
    expect(monitor.notifications[0]?.type).toBe("distraction_pause");

    const summary = recordSessionSummaryParentUpdate({
      profile: YOUSSEF_DEMO_PRESET,
      roomName: "Prep 3 · Quadratics & Parabolas",
      sessionFocusedSeconds: 600,
      focusScorePct: 92,
      completedSprint: true,
    });

    expect(summary.monitor.currentSessionStatus).toBe("completed");
    expect(summary.monitor.totalFocusedTodaySeconds).toBe(
      initial.totalFocusedTodaySeconds + 600
    );
    expect(summary.monitor.xp).toBeGreaterThan(initial.xp);
  });

  it("blocks overlapping planner blocks and returns 1-click conflict-free study gaps", () => {
    const seeded = buildSeededWeekForProfile(YOUSSEF_DEMO_PRESET);
    // Monday 16:00-17:00 overlaps seeded Outside Math Lesson (15:30-17:00)
    const conflicts = detectPlannerConflicts(
      { dayIndex: 0, startMinutes: 16 * 60, endMinutes: 17 * 60 },
      seeded
    );
    expect(conflicts.length).toBeGreaterThan(0);
    expect(conflicts[0]?.category).toBe("lesson");

    const suggestions = findConflictFreeStudySlots({
      dayIndex: 0,
      startMinutes: 16 * 60,
      durationMinutes: 60,
      existingBlocks: seeded,
      maxSuggestions: 3,
    });
    expect(suggestions.length).toBe(3);

    for (const slot of suggestions) {
      expect(
        detectPlannerConflicts(
          {
            dayIndex: slot.dayIndex,
            startMinutes: slot.startMinutes,
            endMinutes: slot.endMinutes,
          },
          seeded
        )
      ).toHaveLength(0);
    }
  });

  it("renders StudentPlannerShell clash alert and recovers via one-click suggested slot", () => {
    saveParentProfile(YOUSSEF_DEMO_PRESET, { resetMonitorForPreset: true });
    render(<StudentPlannerShell />);

    expect(screen.getByTestId("planner-tailored-badge")).toHaveTextContent(
      "Tailored for Youssef · Prep 3 · 25m"
    );

    fireEvent.click(screen.getByTestId("planner-conflict-demo-button"));
    fireEvent.click(screen.getByTestId("planner-submit-block"));

    expect(screen.getByTestId("planner-conflict-alert")).toHaveTextContent(
      "Schedule Clash Blocked!"
    );

    fireEvent.click(screen.getByTestId("planner-suggestion-0"));
    expect(screen.getByTestId("planner-toast")).toHaveTextContent("Added");
  });

  it("renders positive-only RoomLeaderboardCard and respects Laila Personal Progress Only mode", () => {
    const youssefMonitor = buildSeededMonitorState(YOUSSEF_DEMO_PRESET);
    const { rerender } = render(
      <RoomLeaderboardCard
        parentProfile={YOUSSEF_DEMO_PRESET}
        monitor={youssefMonitor}
        selfUserId="u-1"
        selfStreakDays={4}
        liveSessionFocusedSeconds={120}
        liveFocusScorePct={95}
        remoteMembers={[]}
      />
    );

    expect(screen.getByTestId("room-leaderboard-card")).toHaveTextContent(
      "Positive metrics only"
    );
    expect(screen.getByTestId("leaderboard-self-row")).toHaveTextContent(
      "Youssef (You)"
    );
    expect(screen.getByTestId("room-leaderboard-card")).not.toHaveTextContent(
      /distraction/i
    );

    const lailaMonitor = buildSeededMonitorState(LAILA_DEMO_PRESET);
    rerender(
      <RoomLeaderboardCard
        parentProfile={LAILA_DEMO_PRESET}
        monitor={lailaMonitor}
        selfUserId="u-1"
        selfStreakDays={3}
        liveSessionFocusedSeconds={60}
        liveFocusScorePct={98}
        remoteMembers={[]}
      />
    );

    expect(
      screen.getByTestId("leaderboard-personal-only-view")
    ).toBeInTheDocument();
    expect(screen.queryByTestId("leaderboard-peer-row-1")).toBeNull();
  });

  it("enforces Prep 3 derivative ban and adapts prompt tone for ADHD-friendly profiles", () => {
    const prep3Topic = getMathSyllabusTopic("prep3-quadratics-parabola");
    expect(prep3Topic.forbiddenMethods.join(" ")).toMatch(/derivatives/i);
    expect(prep3Topic.allowedFormulas.join(" ")).toContain("-b / (2*a)");

    const systemPrompt = buildWhiteboardSystemInstruction(
      "explain_topic",
      "prep3-quadratics-parabola",
      {
        hasDiagnosticAnswers: true,
        studentProfile: {
          gradeLevel: "prep_1",
          focusStyle: "adhd_15",
          studentName: "Laila",
        },
      }
    );
    expect(systemPrompt).toContain("Prep 1 / Grade 7");
    expect(systemPrompt).toContain("ADHD / Short-Focus Mode");
    expect(systemPrompt).toContain("x = -b/(2a)");
  });
});
