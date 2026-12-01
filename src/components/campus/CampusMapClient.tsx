"use client";

import { useState } from "react";
import Link from "next/link";
import { ShieldCheck, SlidersHorizontal } from "lucide-react";
import { ProgressSheet } from "@/components/campus/ProgressSheet";
import { SubjectZoneCard } from "@/components/campus/SubjectZoneCard";
import { TopNav } from "@/components/layout/TopNav";
import { useCampusPresence } from "@/hooks/useCampusPresence";
import { useParentProfile } from "@/hooks/useParentProfile";
import {
  CAMPUS_ROOMS,
  CAMPUS_ZONES,
  getCampusRoomsByZone,
} from "@/lib/campus-rooms";
import {
  formatDurationCompact,
  formatTailoredBadge,
} from "@/lib/parent-profile";
import type { UserProfile } from "@/types/domain";

interface CampusMapClientProps {
  profile: UserProfile;
}

export function CampusMapClient({ profile }: CampusMapClientProps) {
  const [progressOpen, setProgressOpen] = useState(false);
  const { profile: parentProfile, monitor } = useParentProfile(profile.id);

  const presence = useCampusPresence({
    userId: profile.id,
    roomSlug: null,
    halo: "green",
  });

  const tailoredBadge = formatTailoredBadge(parentProfile);
  const goalPct = Math.min(
    100,
    Math.round(
      (monitor.totalFocusedTodaySeconds /
        Math.max(1, parentProfile.dailyGoalMinutes * 60)) *
        100
    )
  );

  return (
    <div className="drafting-grid flex min-h-screen flex-col">
      <TopNav
        profile={profile}
        onOpenProgress={() => setProgressOpen(true)}
        progressOpen={progressOpen}
      />

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-5 px-4 py-6 sm:px-6 lg:py-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
                Choose a Middle School study room
              </h1>
              <Link
                href="/parent-profile"
                data-testid="campus-tailored-badge"
                className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50/90 px-3 py-0.5 text-xs font-semibold text-indigo-800 transition-colors hover:bg-indigo-100"
              >
                <ShieldCheck className="size-3.5 text-indigo-600" />
                <span>{tailoredBadge}</span>
              </Link>
            </div>
            <p className="mt-1 text-sm text-slate-600">
              Join a silent focus hall or Prep 1–3 Math room with on-device CV
              protection, focus leaderboard, and Socratic AI plotting.
            </p>
          </div>

          <div
            data-testid="campus-live-summary"
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 shadow-2xs"
          >
            <span
              className="size-2 rounded-full bg-emerald-600"
              aria-hidden="true"
            />
            <span className="tabular-mono">
              Live across campus: {presence.totalActive} studying ·{" "}
              {presence.focusedGreenCount} focused (green)
            </span>
          </div>
        </div>

        {/* Parent-Tailored Active Routine Strip */}
        <div className="studio-card flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3 text-xs">
          <div className="flex flex-wrap items-center gap-2 text-slate-700">
            <span className="font-semibold text-slate-900">
              Today&apos;s Goal:
            </span>
            <span className="tabular-mono font-semibold text-indigo-700">
              {formatDurationCompact(monitor.totalFocusedTodaySeconds)} /{" "}
              {parentProfile.dailyGoalMinutes}m ({goalPct}%)
            </span>
            <span className="text-slate-300" aria-hidden="true">
              ·
            </span>
            <span>
              {parentProfile.focusStyle === "adhd_15"
                ? "ADHD / Gentle 15m sprints"
                : "Standard 25m sprints"}
            </span>
            <span className="text-slate-300" aria-hidden="true">
              ·
            </span>
            <span
              className={
                parentProfile.peerTablesAllowed
                  ? "font-medium text-emerald-700"
                  : "font-medium text-amber-800"
              }
            >
              {parentProfile.peerTablesAllowed
                ? "Peer Tables Enabled"
                : "Solo Focus Mode (Parent Control)"}
            </span>
          </div>

          <Link
            href="/parent-profile"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-medium text-slate-700 transition-colors hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
          >
            <SlidersHorizontal className="size-3.5" />
            <span>Customize in Parent Portal</span>
          </Link>
        </div>

        <section
          aria-label="2-Wing Architectural Blueprint Map"
          className="relative flex flex-col items-center"
        >
          {/* Central Campus Quad summary badge */}
          <div
            data-testid="campus-quad-badge"
            className="studio-card relative z-10 inline-flex flex-wrap items-center justify-center gap-2 rounded-2xl px-4 py-2 text-xs font-medium text-slate-700"
          >
            <span
              className="size-2 rounded-full bg-emerald-600"
              aria-hidden="true"
            />
            <span className="font-semibold text-slate-900">Campus Quad</span>
            <span className="text-slate-300" aria-hidden="true">
              ·
            </span>
            <span className="tabular-mono">
              {CAMPUS_ZONES.length} Active Zones
            </span>
            <span className="text-slate-300" aria-hidden="true">
              ·
            </span>
            <span className="tabular-mono">{CAMPUS_ROOMS.length} Rooms</span>
            <span className="text-slate-300" aria-hidden="true">
              ·
            </span>
            <span className="tabular-mono font-semibold text-slate-900">
              {presence.totalActive} Studying
            </span>
          </div>

          {/* Non-interactive architectural blueprint walkways connecting Quad to the 2 Wings */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1000 56"
            preserveAspectRatio="none"
            className="pointer-events-none hidden h-11 w-full lg:block"
          >
            <path
              d="M 500 0 L 500 22 L 245 22 L 245 56"
              fill="none"
              stroke="#94A3B8"
              strokeWidth="1.5"
              strokeDasharray="5 4"
            />
            <path
              d="M 500 22 L 755 22 L 755 56"
              fill="none"
              stroke="#94A3B8"
              strokeWidth="1.5"
              strokeDasharray="5 4"
            />
            <circle cx="500" cy="22" r="3.5" fill="#475569" />
            <circle cx="245" cy="52" r="3.5" fill="#0D9488" />
            <circle cx="755" cy="52" r="3.5" fill="#4F46E5" />
          </svg>

          {/* 2-Wing DOM Grid (extensible for future subject wings) */}
          <div className="mt-4 grid w-full grid-cols-1 gap-6 lg:mt-0 lg:grid-cols-2">
            {CAMPUS_ZONES.map((zone) => (
              <SubjectZoneCard
                key={zone.id}
                zone={zone}
                rooms={getCampusRoomsByZone(zone.id)}
                roomCounts={presence.roomCounts}
                zoneActiveCount={presence.zoneCounts[zone.id] ?? 0}
                peerTablesAllowed={parentProfile.peerTablesAllowed}
              />
            ))}
          </div>
        </section>
      </main>

      <ProgressSheet
        open={progressOpen}
        onOpenChange={setProgressOpen}
        fallbackStreakDays={profile.currentStreakDays}
      />
    </div>
  );
}
