"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  CalendarClock,
  Compass,
  Flame,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useParentProfile } from "@/hooks/useParentProfile";
import { formatTailoredBadge } from "@/lib/parent-profile";
import { createClient } from "@/lib/supabase/client";
import type { UserProfile } from "@/types/domain";
import { cn } from "cn";

interface TopNavProps {
  profile: UserProfile | null;
  rightSlot?: ReactNode;
  onOpenProgress?: () => void;
  progressOpen?: boolean;
}

export function TopNav({
  profile,
  rightSlot,
  onOpenProgress,
  progressOpen,
}: TopNavProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { profile: parentProfile } = useParentProfile(profile?.id);

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  const isCampusActive = pathname.startsWith("/campus");
  const isPlannerActive =
    pathname.startsWith("/planner") || pathname.startsWith("/ta-scheduler");
  const isParentPortalActive = pathname.startsWith("/parent-profile");

  const tailoredLabel = formatTailoredBadge(parentProfile);

  return (
    <header className="sticky top-0 z-30 h-15 border-b border-slate-200/80 bg-white/90 shadow-[0_1px_2px_rgba(15,23,42,0.03)] backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-2 px-4 sm:gap-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-2 sm:gap-5">
          <Link
            href={profile ? "/campus" : "/"}
            className="flex shrink-0 items-center gap-2.5 text-slate-900 transition-opacity hover:opacity-90"
          >
            <span className="flex size-8 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-blue-600 font-mono text-xs font-bold tracking-tight text-white shadow-xs">
              EM
            </span>
            <div className="hidden flex-col sm:flex">
              <span className="text-sm font-semibold leading-none tracking-tight text-slate-900">
                EdMonitor
              </span>
              <span className="mt-0.5 text-[10px] font-medium text-slate-500">
                Middle School · Prep 1–3
              </span>
            </div>
          </Link>

          <nav aria-label="Primary" className="flex items-center gap-1">
            <Link
              href="/campus"
              className={cn(
                "inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors sm:px-3 sm:text-sm",
                isCampusActive
                  ? "bg-indigo-50/90 text-indigo-700 ring-1 ring-indigo-200/70"
                  : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
              )}
            >
              <Compass className="hidden size-4 shrink-0 sm:block" />
              <span className="sm:hidden">Rooms</span>
              <span className="hidden sm:inline">Study Rooms</span>
            </Link>
            <Link
              href="/planner"
              className={cn(
                "inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors sm:px-3 sm:text-sm",
                isPlannerActive
                  ? "bg-indigo-50/90 text-indigo-700 ring-1 ring-indigo-200/70"
                  : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
              )}
            >
              <CalendarClock className="hidden size-4 shrink-0 sm:block" />
              <span className="sm:hidden">Planner</span>
              <span className="hidden sm:inline">Time Planner</span>
            </Link>
            <Link
              href="/parent-profile"
              data-testid="nav-parent-portal-link"
              className={cn(
                "inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors sm:px-3 sm:text-sm",
                isParentPortalActive
                  ? "bg-emerald-50/90 text-emerald-800 ring-1 ring-emerald-200/80"
                  : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
              )}
            >
              <ShieldCheck className="hidden size-4 shrink-0 sm:block" />
              <span className="sm:hidden">Parent</span>
              <span className="hidden sm:inline">Parent Portal</span>
            </Link>
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
          {rightSlot}

          {profile ? (
            <>
              <Link
                href="/parent-profile"
                data-testid="tailored-profile-badge"
                title="Click to switch demo preset or edit parent settings"
                className={cn(
                  "hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap transition-colors xl:inline-flex",
                  parentProfile.focusStyle === "adhd_15"
                    ? "border-teal-200 bg-teal-50/90 text-teal-800 hover:bg-teal-100/80"
                    : "border-indigo-200 bg-indigo-50/90 text-indigo-800 hover:bg-indigo-100/80"
                )}
              >
                <span
                  className={cn(
                    "size-1.5 rounded-full",
                    parentProfile.focusStyle === "adhd_15"
                      ? "bg-teal-600"
                      : "bg-indigo-600"
                  )}
                  aria-hidden="true"
                />
                <span>{tailoredLabel}</span>
              </Link>

              {onOpenProgress ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={onOpenProgress}
                  aria-expanded={progressOpen}
                  data-testid="open-progress-button"
                  className="h-9 gap-1.5 rounded-xl border-slate-200/90 bg-white px-2.5 text-slate-800 shadow-2xs hover:border-indigo-200 hover:bg-indigo-50/50 sm:px-3"
                >
                  <Flame className="hidden size-3.5 text-amber-500 sm:block" />
                  <span className="tabular-mono hidden text-xs font-medium text-slate-700 sm:inline">
                    Streak: {profile.currentStreakDays}d
                  </span>
                  <span
                    className="hidden text-slate-200 sm:inline"
                    aria-hidden="true"
                  >
                    |
                  </span>
                  <BarChart3 className="size-3.5 text-indigo-600" />
                  <span className="text-xs font-semibold text-slate-900">
                    Progress
                  </span>
                </Button>
              ) : (
                <Badge
                  variant="secondary"
                  className="hidden gap-1.5 rounded-xl border border-slate-200/80 bg-slate-50 px-2.5 py-1 md:inline-flex"
                >
                  <Flame className="size-3.5 text-amber-500" />
                  <span className="tabular-mono text-xs font-medium text-slate-700">
                    {profile.currentStreakDays}d streak
                  </span>
                </Badge>
              )}

              <div className="flex items-center gap-2 rounded-full border border-slate-200/80 bg-slate-50/80 p-1 sm:py-1 sm:pr-3 sm:pl-1.5">
                <span
                  className="flex size-6.5 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white shadow-2xs"
                  style={{ backgroundColor: profile.avatarColor }}
                  aria-hidden="true"
                >
                  {parentProfile.studentName.charAt(0).toUpperCase()}
                </span>
                <span className="hidden max-w-24 truncate text-sm font-medium text-slate-900 sm:inline sm:max-w-32">
                  {parentProfile.studentName}
                </span>
              </div>

              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleSignOut}
                aria-label="Sign out"
                className="h-9 rounded-xl text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              >
                <LogOut data-icon="inline-start" />
                <span className="hidden lg:inline">Sign out</span>
              </Button>
            </>
          ) : (
            <Button
              variant="default"
              size="sm"
              nativeButton={false}
              render={<Link href="/" />}
              className="rounded-xl bg-indigo-600 text-white hover:bg-indigo-700"
            >
              Join studio
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
