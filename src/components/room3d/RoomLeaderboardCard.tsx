"use client";

import { useMemo, useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Flame,
  ShieldCheck,
  Sparkles,
  Trophy,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  formatDurationCompact,
  GRADE_LEVEL_META,
  type ParentMonitorState,
  type ParentStudentProfile,
} from "@/lib/parent-profile";
import type { RoomPresenceState } from "@/types/domain";
import { cn } from "cn";

interface LeaderboardEntry {
  id: string;
  name: string;
  gradeLabel: string;
  focusedMinutes: number;
  streakDays: number;
  focusScorePct: number;
  xp: number;
  isSelf: boolean;
}

interface RoomLeaderboardCardProps {
  parentProfile: ParentStudentProfile;
  monitor: ParentMonitorState;
  selfUserId: string;
  selfStreakDays: number;
  liveSessionFocusedSeconds: number;
  liveFocusScorePct: number;
  remoteMembers: RoomPresenceState[];
}

const SEEDED_PEERS: ReadonlyArray<Omit<LeaderboardEntry, "isSelf">> = [
  {
    id: "peer-omar",
    name: "Omar",
    gradeLabel: "Prep 3",
    focusedMinutes: 42,
    streakDays: 6,
    focusScorePct: 97,
    xp: 120,
  },
  {
    id: "peer-salma",
    name: "Salma",
    gradeLabel: "Prep 2",
    focusedMinutes: 35,
    streakDays: 4,
    focusScorePct: 95,
    xp: 95,
  },
  {
    id: "peer-karim",
    name: "Karim",
    gradeLabel: "Prep 3",
    focusedMinutes: 28,
    streakDays: 3,
    focusScorePct: 92,
    xp: 75,
  },
  {
    id: "peer-nour",
    name: "Nour",
    gradeLabel: "Prep 1",
    focusedMinutes: 19,
    streakDays: 5,
    focusScorePct: 98,
    xp: 60,
  },
];

function getRankBadgeStyle(rank: number): string {
  if (rank === 1) {
    return "border-amber-300 bg-amber-50 text-amber-800";
  }
  if (rank === 2) {
    return "border-slate-300 bg-slate-100 text-slate-700";
  }
  if (rank === 3) {
    return "border-orange-300 bg-orange-50 text-orange-800";
  }
  return "border-slate-200 bg-white text-slate-600";
}

export function RoomLeaderboardCard({
  parentProfile,
  monitor,
  selfUserId,
  selfStreakDays,
  liveSessionFocusedSeconds,
  liveFocusScorePct,
  remoteMembers,
}: RoomLeaderboardCardProps) {
  const [expanded, setExpanded] = useState(true);

  const totalSelfFocusedSeconds =
    monitor.totalFocusedTodaySeconds + liveSessionFocusedSeconds;
  const selfFocusedMinutes = Math.max(
    1,
    Math.round(totalSelfFocusedSeconds / 60)
  );
  const selfXp =
    monitor.xp + Math.floor(liveSessionFocusedSeconds / 180) * 10;
  const selfScore =
    liveSessionFocusedSeconds > 0 ? liveFocusScorePct : monitor.focusScorePct;
  const selfGradeShort = GRADE_LEVEL_META[parentProfile.gradeLevel].shortLabel;

  const isPersonalOnly = parentProfile.leaderboardMode === "personal_only";

  const rankedEntries = useMemo<LeaderboardEntry[]>(() => {
    const selfEntry: LeaderboardEntry = {
      id: selfUserId,
      name: parentProfile.studentName,
      gradeLabel: selfGradeShort,
      focusedMinutes: selfFocusedMinutes,
      streakDays: Math.max(1, selfStreakDays),
      focusScorePct: selfScore,
      xp: selfXp,
      isSelf: true,
    };

    const livePeers: LeaderboardEntry[] = remoteMembers
      .filter((m) => m.userId !== selfUserId)
      .slice(0, 3)
      .map((m, idx) => ({
        id: m.userId,
        name: m.displayName,
        gradeLabel: idx % 2 === 0 ? "Prep 2" : "Prep 3",
        focusedMinutes: 22 + idx * 6,
        streakDays: 2 + idx,
        focusScorePct: 94,
        xp: 65 + idx * 15,
        isSelf: false,
      }));

    const existingNames = new Set(
      [selfEntry, ...livePeers].map((e) => e.name.toLowerCase())
    );
    const seeded = SEEDED_PEERS.filter(
      (p) => !existingNames.has(p.name.toLowerCase())
    ).map((p) => ({ ...p, isSelf: false }));

    return [selfEntry, ...livePeers, ...seeded]
      .sort((a, b) => b.focusedMinutes - a.focusedMinutes || b.xp - a.xp)
      .slice(0, 5);
  }, [
    parentProfile.studentName,
    remoteMembers,
    selfFocusedMinutes,
    selfGradeShort,
    selfScore,
    selfStreakDays,
    selfUserId,
    selfXp,
  ]);

  const selfRank =
    rankedEntries.findIndex((entry) => entry.isSelf) + 1 || 1;
  const goalPct = Math.min(
    100,
    Math.round(
      (totalSelfFocusedSeconds /
        Math.max(1, parentProfile.dailyGoalMinutes * 60)) *
        100
    )
  );

  return (
    <aside
      data-testid="room-leaderboard-card"
      aria-label="Room Focus Leaderboard"
      className="pointer-events-auto fixed bottom-5 left-4 z-20 hidden w-72 flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white/92 text-slate-800 shadow-lg backdrop-blur-md md:flex"
    >
      {/* Collapsible Header */}
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
        data-testid="leaderboard-toggle-button"
        className="flex items-center justify-between gap-2 px-3.5 py-2.5 text-left transition-colors hover:bg-slate-50/80"
      >
        <div className="flex items-center gap-2">
          <span className="flex size-6 items-center justify-center rounded-lg bg-amber-50 text-amber-600 ring-1 ring-amber-200/80">
            <Trophy className="size-3.5" />
          </span>
          <div className="flex flex-col">
            <span className="text-xs font-semibold leading-none text-slate-900">
              {isPersonalOnly ? "Personal Focus Progress" : "Room Focus Leaderboard"}
            </span>
            <span className="mt-0.5 text-[10px] font-medium text-slate-500">
              {isPersonalOnly
                ? `${formatDurationCompact(totalSelfFocusedSeconds)} · ${selfXp} XP`
                : `You are #${selfRank} · ${selfXp} Focus XP`}
            </span>
          </div>
        </div>
        {expanded ? (
          <ChevronDown className="size-4 text-slate-400" />
        ) : (
          <ChevronUp className="size-4 text-slate-400" />
        )}
      </button>

      {expanded ? (
        <div className="flex flex-col gap-2 border-t border-slate-100 px-3 py-2.5">
          {isPersonalOnly ? (
            <div
              data-testid="leaderboard-personal-only-view"
              className="flex flex-col gap-2.5 rounded-xl border border-teal-200/80 bg-teal-50/60 p-3 text-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-teal-950">
                  {parentProfile.studentName} · {selfGradeShort}
                </span>
                <Badge
                  variant="outline"
                  className="gap-1 rounded-full border-teal-200 bg-white px-2 py-0 text-[10px] text-teal-800"
                >
                  <ShieldCheck className="size-3" />
                  <span>Personal Mode</span>
                </Badge>
              </div>
              <div className="grid grid-cols-3 gap-1.5 text-center">
                <div className="rounded-lg bg-white/90 p-1.5 ring-1 ring-teal-100">
                  <p className="tabular-mono text-xs font-bold text-slate-900">
                    {selfFocusedMinutes}m
                  </p>
                  <p className="text-[10px] text-slate-500">Focused</p>
                </div>
                <div className="rounded-lg bg-white/90 p-1.5 ring-1 ring-teal-100">
                  <p className="tabular-mono text-xs font-bold text-slate-900">
                    {Math.max(1, selfStreakDays)}d
                  </p>
                  <p className="text-[10px] text-slate-500">Streak</p>
                </div>
                <div className="rounded-lg bg-white/90 p-1.5 ring-1 ring-teal-100">
                  <p className="tabular-mono text-xs font-bold text-emerald-700">
                    {selfScore}%
                  </p>
                  <p className="text-[10px] text-slate-500">Score</p>
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between text-[10px] font-medium text-teal-900">
                  <span>Daily Goal ({parentProfile.dailyGoalMinutes}m)</span>
                  <span className="tabular-mono">{goalPct}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-teal-100">
                  <div
                    className="h-full rounded-full bg-teal-600 transition-all duration-300"
                    style={{ width: `${goalPct}%` }}
                  />
                </div>
              </div>
            </div>
          ) : (
            <>
              <div className="flex flex-col gap-1.5">
                {rankedEntries.map((entry, idx) => {
                  const rank = idx + 1;
                  return (
                    <div
                      key={entry.id}
                      data-testid={
                        entry.isSelf
                          ? "leaderboard-self-row"
                          : `leaderboard-peer-row-${rank}`
                      }
                      className={cn(
                        "flex items-center justify-between gap-2 rounded-xl border px-2.5 py-1.5 text-[11px] transition-colors",
                        entry.isSelf
                          ? "border-indigo-300 bg-indigo-50/90 text-indigo-950 ring-1 ring-indigo-500/20"
                          : "border-slate-100 bg-slate-50/70 text-slate-700"
                      )}
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          className={cn(
                            "tabular-mono inline-flex h-5 min-w-6 shrink-0 items-center justify-center rounded-md border px-1 text-[10px] font-bold",
                            getRankBadgeStyle(rank)
                          )}
                        >
                          #{rank}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-semibold leading-tight text-slate-900">
                            {entry.name}
                            {entry.isSelf ? " (You)" : ""}
                          </p>
                          <p className="text-[10px] text-slate-500">
                            {entry.gradeLabel} ·{" "}
                            <span className="inline-flex items-center gap-0.5 text-amber-700">
                              <Flame className="inline size-2.5" />
                              {entry.streakDays}d
                            </span>
                          </p>
                        </div>
                      </div>

                      <div className="shrink-0 text-right">
                        <p className="tabular-mono font-bold text-slate-900">
                          {entry.focusedMinutes}m
                        </p>
                        <p className="tabular-mono text-[10px] font-medium text-emerald-700">
                          {entry.focusScorePct}% focus
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 pt-1.5 text-[10px] text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <Sparkles className="size-3 text-indigo-500" />
                  <span>Positive metrics only</span>
                </span>
                <span className="tabular-mono font-semibold text-indigo-700">
                  {selfXp} XP
                </span>
              </div>
            </>
          )}
        </div>
      ) : null}
    </aside>
  );
}
