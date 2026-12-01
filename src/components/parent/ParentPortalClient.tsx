"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  Bell,
  BellRing,
  CheckCircle2,
  Clock,
  Eye,
  Plus,
  Radio,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Target,
  Trash2,
  Users,
  VideoOff,
} from "lucide-react";
import { TopNav } from "@/components/layout/TopNav";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useParentProfile } from "@/hooks/useParentProfile";
import {
  CORE_SUBJECT_OPTIONS,
  formatDurationCompact,
  formatTailoredBadge,
  GRADE_LEVEL_META,
  type DailyGoalMinutes,
  type FocusStyle,
  type GradeLevel,
  type MonitorSessionStatus,
} from "@/lib/parent-profile";
import type { UserProfile } from "@/types/domain";
import { cn } from "cn";

interface ParentPortalClientProps {
  userProfile: UserProfile;
}

const DAILY_GOALS: readonly DailyGoalMinutes[] = [60, 90, 120] as const;

const STATUS_BADGE_META: Record<
  MonitorSessionStatus,
  { label: string; dotClass: string; badgeClass: string }
> = {
  focusing: {
    label: "Focusing",
    dotClass: "bg-emerald-500 animate-pulse",
    badgeClass: "border-emerald-200 bg-emerald-50 text-emerald-800",
  },
  paused_distraction: {
    label: "Paused — Distraction Detected",
    dotClass: "bg-red-600 animate-pulse",
    badgeClass: "border-red-200 bg-red-50 text-red-800",
  },
  paused_manual: {
    label: "Paused (Manual Break)",
    dotClass: "bg-amber-500",
    badgeClass: "border-amber-200 bg-amber-50 text-amber-800",
  },
  completed: {
    label: "Completed",
    dotClass: "bg-indigo-600",
    badgeClass: "border-indigo-200 bg-indigo-50 text-indigo-800",
  },
  idle: {
    label: "Ready · Waiting for Study Block",
    dotClass: "bg-slate-400",
    badgeClass: "border-slate-200 bg-slate-50 text-slate-700",
  },
};

function formatTimeShort(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  return new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(date);
}

export function ParentPortalClient({ userProfile }: ParentPortalClientProps) {
  const {
    profile,
    monitor,
    updateProfile,
    applyDemoPreset,
    resetTodayMonitor,
  } = useParentProfile(userProfile.id);

  const [activeTab, setActiveTab] = useState<"setup" | "monitor">("setup");
  const [newLessonDraft, setNewLessonDraft] = useState("");
  const [newActivityDraft, setNewActivityDraft] = useState("");
  const [savedFeedback, setSavedFeedback] = useState<string | null>(null);
  const [notifPermission, setNotifPermission] = useState<string>(() =>
    typeof window !== "undefined" && typeof Notification !== "undefined"
      ? Notification.permission
      : "default"
  );

  const tailoredBadge = formatTailoredBadge(profile);
  const liveTotalSeconds =
    monitor.totalFocusedTodaySeconds +
    (monitor.currentSessionStatus === "focusing" ||
    monitor.currentSessionStatus === "paused_distraction" ||
    monitor.currentSessionStatus === "paused_manual"
      ? monitor.currentSessionFocusedSeconds
      : 0);
  const goalSeconds = Math.max(1, profile.dailyGoalMinutes * 60);
  const goalPct = Math.min(100, Math.round((liveTotalSeconds / goalSeconds) * 100));
  const statusMeta = STATUS_BADGE_META[monitor.currentSessionStatus];

  function flashSaved(msg: string) {
    setSavedFeedback(msg);
    setTimeout(() => {
      setSavedFeedback((prev) => (prev === msg ? null : prev));
    }, 2800);
  }

  function handleSelectPreset(preset: "youssef" | "laila") {
    applyDemoPreset(preset);
    flashSaved(
      preset === "laila"
        ? "Applied Laila (Prep 1 · ADHD-Friendly 15m · Solo Focus) across the entire app."
        : "Applied Youssef (Prep 3 · Standard 25m · Peer Tables ON) across the entire app."
    );
  }

  function handleToggleSubject(subject: string) {
    updateProfile((prev) => {
      const exists = prev.coreSubjects.includes(subject);
      const nextSubjects = exists
        ? prev.coreSubjects.filter((s) => s !== subject)
        : [...prev.coreSubjects, subject];
      return {
        ...prev,
        presetId: "custom",
        coreSubjects: nextSubjects.length > 0 ? nextSubjects : ["Math"],
      };
    });
  }

  function handleAddLesson() {
    const trimmed = newLessonDraft.trim();
    if (!trimmed) return;
    updateProfile((prev) => ({
      ...prev,
      presetId: "custom",
      outsideLessons: prev.outsideLessons.includes(trimmed)
        ? prev.outsideLessons
        : [...prev.outsideLessons, trimmed],
    }));
    setNewLessonDraft("");
  }

  function handleRemoveLesson(lesson: string) {
    updateProfile((prev) => ({
      ...prev,
      presetId: "custom",
      outsideLessons: prev.outsideLessons.filter((l) => l !== lesson),
    }));
  }

  function handleAddActivity() {
    const trimmed = newActivityDraft.trim();
    if (!trimmed) return;
    updateProfile((prev) => ({
      ...prev,
      presetId: "custom",
      extracurriculars: prev.extracurriculars.includes(trimmed)
        ? prev.extracurriculars
        : [...prev.extracurriculars, trimmed],
    }));
    setNewActivityDraft("");
  }

  function handleRemoveActivity(activity: string) {
    updateProfile((prev) => ({
      ...prev,
      presetId: "custom",
      extracurriculars: prev.extracurriculars.filter((a) => a !== activity),
    }));
  }

  async function handleEnableBrowserNotifications() {
    if (typeof window === "undefined" || typeof Notification === "undefined") {
      return;
    }
    try {
      const perm = await Notification.requestPermission();
      setNotifPermission(perm);
    } catch {
      // Ignore unsupported browser permission API errors
    }
  }

  return (
    <div className="drafting-grid flex min-h-screen flex-col">
      <TopNav profile={userProfile} />

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 lg:py-8">
        {/* Page Header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
                Parent Portal
              </h1>
              <Badge
                variant="outline"
                data-testid="parent-portal-tailored-badge"
                className="gap-1.5 rounded-full border-indigo-200 bg-indigo-50 px-3 py-0.5 text-xs font-semibold text-indigo-800"
              >
                <ShieldCheck className="size-3.5 text-indigo-600" />
                <span>{tailoredBadge}</span>
              </Badge>
            </div>
            <p className="max-w-2xl text-sm text-slate-600">
              Tailor EdMonitor for your Middle School student (Grades 7–9 / Prep
              1–3) and monitor verified study time and distraction pauses in
              real time—with zero webcam uploads.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              nativeButton={false}
              render={<Link href="/planner" />}
              className="rounded-xl border-slate-200 bg-white"
            >
              Open Time Planner
            </Button>
            <Button
              size="sm"
              nativeButton={false}
              render={<Link href="/campus" />}
              className="rounded-xl bg-indigo-600 text-white hover:bg-indigo-700"
            >
              Open Study Rooms
            </Button>
          </div>
        </div>

        {/* One-Click Demo Presets Bar */}
        <section
          aria-label="One-Click Demo Presets"
          className="studio-card flex flex-col gap-3 rounded-2xl p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="size-4 text-indigo-600" />
              <h2 className="text-sm font-semibold text-slate-900">
                One-Click Demo Student Presets
              </h2>
              <span className="text-xs text-slate-500">
                Instantly updates badge, focus timer, planner, room permissions
                &amp; AI whiteboard tone
              </span>
            </div>
            {savedFeedback ? (
              <span
                role="status"
                data-testid="parent-saved-feedback"
                className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-800"
              >
                <CheckCircle2 className="size-3.5 text-emerald-600" />
                <span>{savedFeedback}</span>
              </span>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <button
              type="button"
              data-testid="preset-youssef-button"
              onClick={() => handleSelectPreset("youssef")}
              className={cn(
                "flex flex-col gap-1.5 rounded-xl border p-3.5 text-left transition-all",
                profile.presetId === "youssef"
                  ? "border-indigo-500 bg-indigo-50/70 ring-2 ring-indigo-500/20"
                  : "border-slate-200 bg-white hover:border-indigo-300 hover:bg-slate-50"
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-slate-900">
                  Youssef · Prep 3 / Grade 9 (Standard)
                </span>
                <Badge
                  variant="outline"
                  className="rounded-full border-indigo-200 bg-white text-[11px] font-semibold text-indigo-700"
                >
                  25m · 90m goal
                </Badge>
              </div>
              <p className="text-xs text-slate-600">
                Math, Science &amp; English · Football Practice + Outside Math
                &amp; Science Lessons · Peer Tables &amp; Leaderboard ON
              </p>
            </button>

            <button
              type="button"
              data-testid="preset-laila-button"
              onClick={() => handleSelectPreset("laila")}
              className={cn(
                "flex flex-col gap-1.5 rounded-xl border p-3.5 text-left transition-all",
                profile.presetId === "laila"
                  ? "border-teal-500 bg-teal-50/70 ring-2 ring-teal-500/20"
                  : "border-slate-200 bg-white hover:border-teal-300 hover:bg-slate-50"
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-slate-900">
                  Laila · Prep 1 / Grade 7 (ADHD-Friendly)
                </span>
                <Badge
                  variant="outline"
                  className="rounded-full border-teal-200 bg-white text-[11px] font-semibold text-teal-800"
                >
                  15m gentle · 60m goal
                </Badge>
              </div>
              <p className="text-xs text-slate-600">
                Math, Science &amp; Arabic · Swimming + Art Club + Outside
                English Lesson · Solo Focus Mode &amp; Personal Progress Only
              </p>
            </button>
          </div>
        </section>

        {/* Main 2-Tab Parent Portal */}
        <Tabs
          value={activeTab}
          onValueChange={(val) => setActiveTab(val as "setup" | "monitor")}
          className="flex flex-col gap-5"
        >
          <TabsList className="w-full max-w-md rounded-xl bg-slate-100/90 p-1">
            <TabsTrigger
              value="setup"
              data-testid="parent-tab-setup"
              className="flex-1 gap-1.5 rounded-lg"
            >
              <ShieldCheck className="size-4" />
              <span>Student Profile Setup</span>
            </TabsTrigger>
            <TabsTrigger
              value="monitor"
              data-testid="parent-tab-monitor"
              className="flex-1 gap-1.5 rounded-lg"
            >
              <Activity className="size-4" />
              <span>Parent Live Monitor</span>
              {monitor.notifications.length > 0 ? (
                <span className="tabular-mono ml-1 rounded-full bg-indigo-600 px-1.5 py-0.2 text-[10px] font-semibold text-white">
                  {monitor.notifications.length}
                </span>
              ) : null}
            </TabsTrigger>
          </TabsList>

          {/* TAB 1: STUDENT PROFILE SETUP */}
          <TabsContent value="setup" className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left Column: Core Student Details & Routine */}
            <div className="flex flex-col gap-5 lg:col-span-7">
              <Card className="studio-card rounded-2xl border-slate-200/80 bg-white">
                <CardHeader className="border-b border-slate-100 pb-4">
                  <CardTitle className="text-base font-semibold text-slate-900">
                    Student Identity &amp; Focus Style
                  </CardTitle>
                  <CardDescription>
                    Controls timer sprint length, AI whiteboard tone, and
                    grade-level math syllabus.
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-5 pt-5">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="parent-student-name"
                        className="text-xs font-semibold text-slate-700"
                      >
                        Student Name
                      </label>
                      <Input
                        id="parent-student-name"
                        data-testid="parent-student-name-input"
                        value={profile.studentName}
                        maxLength={32}
                        onChange={(e) =>
                          updateProfile((prev) => ({
                            ...prev,
                            presetId: "custom",
                            studentName: e.target.value,
                          }))
                        }
                        className="h-10 bg-white"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="parent-grade-level"
                        className="text-xs font-semibold text-slate-700"
                      >
                        Grade Level (Middle School)
                      </label>
                      <select
                        id="parent-grade-level"
                        data-testid="parent-grade-select"
                        value={profile.gradeLevel}
                        onChange={(e) =>
                          updateProfile((prev) => ({
                            ...prev,
                            presetId: "custom",
                            gradeLevel: e.target.value as GradeLevel,
                          }))
                        }
                        className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                      >
                        {(Object.keys(GRADE_LEVEL_META) as GradeLevel[]).map(
                          (key) => (
                            <option key={key} value={key}>
                              {GRADE_LEVEL_META[key].label}
                            </option>
                          )
                        )}
                      </select>
                    </div>
                  </div>

                  {/* Focus Style */}
                  <div className="flex flex-col gap-2">
                    <span className="text-xs font-semibold text-slate-700">
                      Attention &amp; Focus Style
                    </span>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {(
                        [
                          {
                            id: "standard_25" as FocusStyle,
                            title: "Standard 25m Sprints",
                            desc: "Classic 25m focus / 5m break cadence for steady study blocks.",
                          },
                          {
                            id: "adhd_15" as FocusStyle,
                            title: "ADHD / Gentle 15m Sprints",
                            desc: "Shorter 15m sprints, gentler nudges, and bite-sized AI explanations.",
                          },
                        ] as const
                      ).map((opt) => {
                        const selected = profile.focusStyle === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            data-testid={`focus-style-${opt.id}`}
                            onClick={() =>
                              updateProfile((prev) => ({
                                ...prev,
                                presetId: "custom",
                                focusStyle: opt.id,
                                sprintMinutes: opt.id === "adhd_15" ? 15 : 25,
                              }))
                            }
                            className={cn(
                              "flex flex-col gap-1 rounded-xl border p-3 text-left transition-colors",
                              selected
                                ? "border-indigo-500 bg-indigo-50/70 ring-1 ring-indigo-500/20"
                                : "border-slate-200 bg-white hover:bg-slate-50"
                            )}
                          >
                            <span className="text-xs font-semibold text-slate-900">
                              {opt.title}
                            </span>
                            <span className="text-[11px] leading-relaxed text-slate-600">
                              {opt.desc}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Daily Study Goal */}
                  <div className="flex flex-col gap-2">
                    <span className="text-xs font-semibold text-slate-700">
                      Daily Verified Study Goal
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {DAILY_GOALS.map((mins) => {
                        const active = profile.dailyGoalMinutes === mins;
                        return (
                          <button
                            key={mins}
                            type="button"
                            data-testid={`daily-goal-${mins}`}
                            onClick={() =>
                              updateProfile((prev) => ({
                                ...prev,
                                presetId: "custom",
                                dailyGoalMinutes: mins,
                              }))
                            }
                            className={cn(
                              "tabular-mono rounded-xl border px-4 py-2 text-xs font-semibold transition-colors",
                              active
                                ? "border-indigo-600 bg-indigo-600 text-white shadow-2xs"
                                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                            )}
                          >
                            {mins} min / day
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Core Subjects */}
                  <div className="flex flex-col gap-2">
                    <span className="text-xs font-semibold text-slate-700">
                      Core Subjects
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {CORE_SUBJECT_OPTIONS.map((subj) => {
                        const active = profile.coreSubjects.includes(subj);
                        return (
                          <button
                            key={subj}
                            type="button"
                            onClick={() => handleToggleSubject(subj)}
                            className={cn(
                              "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                              active
                                ? "border-blue-300 bg-blue-50 text-blue-800"
                                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                            )}
                          >
                            {active ? "✓ " : "+ "}
                            {subj}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Outside Lessons & Extracurricular Activities */}
              <Card className="studio-card rounded-2xl border-slate-200/80 bg-white">
                <CardHeader className="border-b border-slate-100 pb-4">
                  <CardTitle className="text-base font-semibold text-slate-900">
                    Outside Lessons (Doroos) &amp; Extracurriculars
                  </CardTitle>
                  <CardDescription>
                    Synced into the weekly Student Time Planner to protect free
                    study slots from overlaps.
                  </CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-1 gap-5 pt-5 sm:grid-cols-2">
                  {/* Outside Lessons */}
                  <div className="flex flex-col gap-2.5">
                    <span className="text-xs font-semibold text-amber-800">
                      Outside Lessons (Amber in Planner)
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {profile.outsideLessons.map((lesson) => (
                        <span
                          key={lesson}
                          className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-900"
                        >
                          <span>{lesson}</span>
                          <button
                            type="button"
                            aria-label={`Remove ${lesson}`}
                            onClick={() => handleRemoveLesson(lesson)}
                            className="rounded-full p-0.5 text-amber-700 hover:bg-amber-200/60"
                          >
                            <Trash2 className="size-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                    <div className="flex gap-1.5">
                      <Input
                        value={newLessonDraft}
                        onChange={(e) => setNewLessonDraft(e.target.value)}
                        placeholder="Add lesson (e.g. Math Tutoring)"
                        className="h-8 bg-white text-xs"
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleAddLesson();
                          }
                        }}
                      />
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={handleAddLesson}
                        className="h-8 px-2.5"
                      >
                        <Plus className="size-3.5" />
                      </Button>
                    </div>
                  </div>

                  {/* Extracurriculars */}
                  <div className="flex flex-col gap-2.5">
                    <span className="text-xs font-semibold text-emerald-800">
                      Extracurricular Activities (Green in Planner)
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {profile.extracurriculars.map((act) => (
                        <span
                          key={act}
                          className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-900"
                        >
                          <span>{act}</span>
                          <button
                            type="button"
                            aria-label={`Remove ${act}`}
                            onClick={() => handleRemoveActivity(act)}
                            className="rounded-full p-0.5 text-emerald-700 hover:bg-emerald-200/60"
                          >
                            <Trash2 className="size-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                    <div className="flex gap-1.5">
                      <Input
                        value={newActivityDraft}
                        onChange={(e) => setNewActivityDraft(e.target.value)}
                        placeholder="Add activity (e.g. Robotics)"
                        className="h-8 bg-white text-xs"
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleAddActivity();
                          }
                        }}
                      />
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={handleAddActivity}
                        className="h-8 px-2.5"
                      >
                        <Plus className="size-3.5" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Right Column: Child-Safety Controls */}
            <div className="flex flex-col gap-5 lg:col-span-5">
              <Card className="studio-card rounded-2xl border-slate-200/80 bg-white">
                <CardHeader className="border-b border-slate-100 pb-4">
                  <CardTitle className="flex items-center gap-2 text-base font-semibold text-slate-900">
                    <ShieldCheck className="size-4 text-emerald-600" />
                    <span>Child-Safety &amp; Privacy Toggles</span>
                  </CardTitle>
                  <CardDescription>
                    Every toggle takes effect immediately across open study room
                    tabs.
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-4 pt-5">
                  <div className="flex items-start justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                        <Eye className="size-3.5 text-teal-600" />
                        <span>Opt-in Browser-Local CV Focus Guard</span>
                      </div>
                      <p className="text-[11px] leading-relaxed text-slate-600">
                        Runs TensorFlow.js &amp; MediaPipe locally at 4 FPS.{" "}
                        <strong>0 video frames</strong> ever leave the device.
                      </p>
                    </div>
                    <Switch
                      checked={profile.cvFocusGuardOptIn}
                      data-testid="toggle-cv-guard"
                      onCheckedChange={(checked) =>
                        updateProfile((prev) => ({
                          ...prev,
                          presetId: "custom",
                          cvFocusGuardOptIn: checked,
                        }))
                      }
                    />
                  </div>

                  <div className="flex items-start justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                        <BellRing className="size-3.5 text-indigo-600" />
                        <span>Parent Distraction Alerts</span>
                      </div>
                      <p className="text-[11px] leading-relaxed text-slate-600">
                        Notify this Parent Live Monitor whenever a phone pickup
                        or look-away pauses the student&apos;s timer (&gt;3s).
                      </p>
                    </div>
                    <Switch
                      checked={profile.parentDistractionAlerts}
                      data-testid="toggle-parent-alerts"
                      onCheckedChange={(checked) =>
                        updateProfile((prev) => ({
                          ...prev,
                          presetId: "custom",
                          parentDistractionAlerts: checked,
                        }))
                      }
                    />
                  </div>

                  <div className="flex items-start justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                        <Users className="size-3.5 text-blue-600" />
                        <span>Collaborative Peer Tables</span>
                      </div>
                      <p className="text-[11px] leading-relaxed text-slate-600">
                        Allow peer audio/video &amp; chat in Math Topic Rooms.
                        Turn OFF for Solo Silent Focus Only.
                      </p>
                    </div>
                    <Switch
                      checked={profile.peerTablesAllowed}
                      data-testid="toggle-peer-tables"
                      onCheckedChange={(checked) =>
                        updateProfile((prev) => ({
                          ...prev,
                          presetId: "custom",
                          peerTablesAllowed: checked,
                        }))
                      }
                    />
                  </div>

                  <div className="flex items-start justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                        <Target className="size-3.5 text-amber-600" />
                        <span>Room Leaderboard: Peer Rankings</span>
                      </div>
                      <p className="text-[11px] leading-relaxed text-slate-600">
                        ON shows positive-only nickname rankings. OFF switches
                        to Personal Progress Only (no peer comparison).
                      </p>
                    </div>
                    <Switch
                      checked={profile.leaderboardMode === "nickname_ranking"}
                      data-testid="toggle-leaderboard-mode"
                      onCheckedChange={(checked) =>
                        updateProfile((prev) => ({
                          ...prev,
                          presetId: "custom",
                          leaderboardMode: checked
                            ? "nickname_ranking"
                            : "personal_only",
                        }))
                      }
                    />
                  </div>

                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs text-emerald-950">
                    <div className="flex items-center gap-1.5 font-semibold text-emerald-800">
                      <VideoOff className="size-3.5" />
                      <span>Zero Child Surveillance Guarantee</span>
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-emerald-900/90">
                      EdMonitor transmits only session duration and pause reason
                      metadata. Zero webcam frames and zero screenshots ever
                      leave the student&apos;s browser.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* TAB 2: PARENT LIVE MONITOR */}
          <TabsContent value="monitor" className="flex flex-col gap-5">
            {/* Live Sync Header Banner */}
            <div className="studio-card flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-semibold text-emerald-800">
                  <Radio className="size-3.5 animate-pulse text-emerald-600" />
                  <span>Live Cross-Tab Sync Active</span>
                </span>
                <span className="text-slate-600">
                  Monitoring{" "}
                  <strong className="text-slate-900">
                    {profile.studentName}
                  </strong>{" "}
                  ({GRADE_LEVEL_META[profile.gradeLevel].label}) ·{" "}
                  <strong className="text-emerald-700">
                    0 video frames uploaded
                  </strong>
                </span>
              </div>

              <div className="flex items-center gap-2">
                {notifPermission !== "granted" ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => void handleEnableBrowserNotifications()}
                    className="h-8 gap-1.5 rounded-xl border-indigo-200 bg-indigo-50/70 text-xs text-indigo-800 hover:bg-indigo-100"
                  >
                    <Bell className="size-3.5" />
                    <span>Enable Browser Alerts</span>
                  </Button>
                ) : (
                  <Badge
                    variant="outline"
                    className="gap-1 rounded-full border-emerald-200 bg-emerald-50 text-[11px] text-emerald-800"
                  >
                    <BellRing className="size-3" />
                    <span>Browser Alerts ON</span>
                  </Badge>
                )}

                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={resetTodayMonitor}
                  className="h-8 gap-1 rounded-xl border-slate-200 text-xs text-slate-600"
                >
                  <RotateCcw className="size-3" />
                  <span>Reset Today</span>
                </Button>
              </div>
            </div>

            {/* 3-Card Live Monitor KPI Strip */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {/* Total Focused Time Studied Today */}
              <Card
                data-testid="monitor-total-focused-card"
                className="studio-card rounded-2xl border-slate-200/80 bg-white"
              >
                <CardContent className="flex flex-col gap-3 p-5">
                  <div className="flex items-center justify-between text-xs font-medium text-slate-600">
                    <span className="flex items-center gap-1.5">
                      <Clock className="size-4 text-indigo-600" />
                      <span>Total Focused Time Studied Today</span>
                    </span>
                    <span className="tabular-mono font-semibold text-indigo-700">
                      {goalPct}%
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span
                      data-testid="monitor-total-focused-value"
                      className="tabular-mono text-2xl font-bold tracking-tight text-slate-900"
                    >
                      {formatDurationCompact(liveTotalSeconds)}
                    </span>
                    <span className="tabular-mono text-xs text-slate-500">
                      / {profile.dailyGoalMinutes}m goal
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-blue-500 transition-all duration-300"
                      style={{ width: `${goalPct}%` }}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Current Session Status */}
              <Card
                data-testid="monitor-session-status-card"
                className="studio-card rounded-2xl border-slate-200/80 bg-white"
              >
                <CardContent className="flex flex-col gap-3 p-5">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                    <Activity className="size-4 text-teal-600" />
                    <span>Current Session Status</span>
                  </div>
                  <div>
                    <span
                      data-testid="monitor-session-status-badge"
                      className={cn(
                        "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold",
                        statusMeta.badgeClass
                      )}
                    >
                      <span
                        className={cn("size-2 rounded-full", statusMeta.dotClass)}
                      />
                      <span>{statusMeta.label}</span>
                    </span>
                  </div>
                  <p className="tabular-mono text-xs text-slate-500">
                    {monitor.currentRoomName
                      ? `${monitor.currentRoomName} · Current session: ${formatDurationCompact(
                          monitor.currentSessionFocusedSeconds
                        )}`
                      : "Open a Study Room in another tab to watch live updates."}
                  </p>
                </CardContent>
              </Card>

              {/* Focus Score % */}
              <Card
                data-testid="monitor-focus-score-card"
                className="studio-card rounded-2xl border-slate-200/80 bg-white"
              >
                <CardContent className="flex flex-col gap-3 p-5">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                    <Target className="size-4 text-emerald-600" />
                    <span>Focus Score %</span>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span
                      data-testid="monitor-focus-score-value"
                      className="tabular-mono text-2xl font-bold tracking-tight text-slate-900"
                    >
                      {monitor.focusScorePct}%
                    </span>
                    <span className="text-xs text-slate-500">
                      · {monitor.xp} Focus XP
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    {profile.parentDistractionAlerts
                      ? "Live distraction pause alerts enabled."
                      : "Distraction alerts muted by parent."}
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Live Timestamped Parent Notification Feed */}
            <Card className="studio-card rounded-2xl border-slate-200/80 bg-white">
              <CardHeader className="border-b border-slate-100 pb-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <CardTitle className="text-base font-semibold text-slate-900">
                      Live Parent Notification Feed
                    </CardTitle>
                    <CardDescription>
                      Metadata-only distraction pauses &amp; verified session
                      summaries updated instantaneously across tabs.
                    </CardDescription>
                  </div>
                  <Badge
                    variant="outline"
                    className="rounded-full border-emerald-200 bg-emerald-50 text-[11px] font-medium text-emerald-800"
                  >
                    Metadata only · 0 video frames
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="pt-4">
                {monitor.notifications.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-8 text-center text-xs text-slate-500">
                    No notifications yet today. Start a focus sprint in any
                    Study Room to see live updates here.
                  </div>
                ) : (
                  <div
                    data-testid="parent-notification-feed"
                    className="flex flex-col gap-2.5"
                  >
                    {monitor.notifications.map((item) => {
                      const isDistraction = item.type === "distraction_pause";
                      return (
                        <div
                          key={item.id}
                          data-testid={`parent-notification-item-${item.type}`}
                          className={cn(
                            "flex flex-col gap-1.5 rounded-xl border p-3.5 text-xs sm:flex-row sm:items-center sm:justify-between",
                            isDistraction
                              ? "border-red-200 bg-red-50/70 text-red-950"
                              : "border-emerald-200 bg-emerald-50/60 text-emerald-950"
                          )}
                        >
                          <div className="flex items-start gap-2.5">
                            {isDistraction ? (
                              <AlertTriangle className="mt-0.5 size-4 shrink-0 text-red-600" />
                            ) : (
                              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                            )}
                            <div className="flex flex-col gap-0.5">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="font-semibold">
                                  {isDistraction
                                    ? `Timer Paused — ${item.reasonLabel ?? "Distraction detected"}`
                                    : `Session Summary — ${item.roomName}`}
                                </span>
                                <Badge
                                  variant="outline"
                                  className="h-4.5 rounded-full bg-white/80 px-1.5 text-[10px] font-medium"
                                >
                                  {item.studentName} · {item.gradeLabel}
                                </Badge>
                              </div>
                              <p className="text-[11px] opacity-90">
                                Session focused:{" "}
                                <strong className="tabular-mono">
                                  {formatDurationCompact(
                                    item.sessionFocusedSeconds
                                  )}
                                </strong>{" "}
                                · Total studied today:{" "}
                                <strong className="tabular-mono">
                                  {formatDurationCompact(
                                    item.totalFocusedTodaySeconds
                                  )}{" "}
                                  / {item.dailyGoalMinutes}m
                                </strong>{" "}
                                · Focus score: {item.focusScorePct}%
                              </p>
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
                            <span className="rounded-full bg-white/80 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                              0 frames
                            </span>
                            <span className="tabular-mono text-[11px] text-slate-500">
                              {formatTimeShort(item.timestamp)}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
