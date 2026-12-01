import {
  CalendarClock,
  Eye,
  MailCheck,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { AuthGateForm } from "@/components/auth/AuthGateForm";
import { Badge } from "@/components/ui/badge";
import { getVerifiedProfile } from "@/lib/profile-server";

export const dynamic = "force-dynamic";

const STUDIO_PILLARS = [
  {
    code: "PARENT · LIVE",
    name: "Parent-Tailored Profiles & Live Alerts",
    detail:
      "Configure Grade 7–9 focus style (25m Standard or 15m ADHD-Friendly), child-safety toggles, and receive metadata-only distraction alerts (0 video frames).",
    barClass: "bg-emerald-600",
    badgeClass: "text-emerald-800 bg-emerald-50/90 border-emerald-200/80",
    icon: ShieldCheck,
  },
  {
    code: "G-101 · G-102",
    name: "3D Focus Rooms, On-Device CV & Leaderboard",
    detail:
      "Silent & peer study tables with browser-local phone/gaze protection and positive-only Focus XP leaderboards.",
    barClass: "bg-teal-600",
    badgeClass: "text-teal-800 bg-teal-50/90 border-teal-200/80",
    icon: Eye,
  },
  {
    code: "PREP 1–3 MATH",
    name: "Syllabus-Locked Socratic Math Whiteboard",
    detail:
      "2-phase SOLID/GAP diagnostics with exact mathjs plots for Prep 1 linear graphs, Prep 2 systems, and Prep 3 parabolas.",
    barClass: "bg-indigo-600",
    badgeClass: "text-indigo-700 bg-indigo-50/90 border-indigo-200/80",
    icon: Sparkles,
  },
  {
    code: "PLANNER",
    name: "Conflict-Free Student Time Planner",
    detail:
      "Balance school classes, outside lessons (doroos), sports, and study blocks with automatic clash blocking and 1-click free slots.",
    barClass: "bg-blue-600",
    badgeClass: "text-blue-700 bg-blue-50/90 border-blue-200/80",
    icon: CalendarClock,
  },
] as const;

interface LandingPageProps {
  searchParams?: Promise<{ authError?: string }>;
}

export default async function LandingPage({ searchParams }: LandingPageProps) {
  const params = searchParams ? await searchParams : undefined;
  const initialAuthError =
    params?.authError === "verification_failed"
      ? "Email verification link is invalid or expired. Request a new verification email."
      : null;

  const existingProfile = await getVerifiedProfile(false);

  return (
    <div className="drafting-grid flex min-h-screen flex-col">
      <header className="h-15 border-b border-slate-200/80 bg-white/90 shadow-[0_1px_2px_rgba(15,23,42,0.03)] backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between px-6">
          <div className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-blue-600 font-mono text-xs font-bold tracking-tight text-white shadow-xs">
              EM
            </span>
            <div className="flex flex-col">
              <span className="text-sm font-semibold leading-none tracking-tight text-slate-900">
                EdMonitor
              </span>
              <span className="mt-0.5 text-[10px] font-medium text-slate-500">
                Middle School Focus Studio · Prep 1–3
              </span>
            </div>
          </div>

          <Badge
            variant="outline"
            className="gap-1.5 rounded-full border-slate-200/90 bg-white px-3 py-1 text-xs font-medium text-slate-700 shadow-2xs"
          >
            <MailCheck className="size-3.5 text-indigo-600" />
            <span>Grades 7–9 · Child-Safe Verified Access</span>
          </Badge>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 items-center px-6 py-10 lg:py-14">
        <div className="grid w-full grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <section className="flex flex-col gap-6 lg:col-span-6">
            <div className="flex flex-col gap-3">
              <Badge
                variant="outline"
                className="w-fit rounded-full border-indigo-200 bg-indigo-50/80 px-3 py-0.5 text-xs font-medium text-indigo-700"
              >
                Middle School Edition · Grades 7–9 (Prep 1–3)
              </Badge>
              <h1 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl sm:leading-[1.15]">
                Parent-tailored focus rooms &amp; smart study planning for
                Middle School.
              </h1>
              <p className="max-w-xl text-[15px] leading-relaxed text-slate-600">
                Help Prep 1–3 students build calm, distraction-free study habits
                around school, outside lessons, and sports—with browser-local CV
                Focus Guard, live parent alerts (0 video frames), and a
                syllabus-locked Socratic Math AI whiteboard.
              </p>
            </div>

            <div className="flex flex-col gap-3">
              {STUDIO_PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div
                    key={pillar.code}
                    className="studio-card flex items-start gap-3.5 rounded-2xl px-4 py-3.5 transition-colors hover:border-slate-300/90"
                  >
                    <span
                      className={`mt-0.5 h-9 w-1 shrink-0 rounded-full ${pillar.barClass}`}
                      aria-hidden="true"
                    />
                    <div className="flex min-w-0 flex-1 items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <Icon className="size-3.5 shrink-0 text-slate-500" />
                          <p className="text-sm font-semibold text-slate-900">
                            {pillar.name}
                          </p>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-slate-500">
                          {pillar.detail}
                        </p>
                      </div>
                      <span
                        className={`tabular-mono shrink-0 rounded-lg border px-2 py-0.5 text-[11px] font-medium ${pillar.badgeClass}`}
                      >
                        {pillar.code}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="lg:col-span-6 lg:pl-6">
            <AuthGateForm
              existingProfile={existingProfile}
              initialAuthError={initialAuthError}
            />
          </section>
        </div>
      </main>
    </div>
  );
}
