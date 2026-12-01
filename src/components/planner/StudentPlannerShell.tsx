"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useParentProfile } from "@/hooks/useParentProfile";
import { formatTailoredBadge } from "@/lib/parent-profile";
import {
  buildSeededWeekForProfile,
  createPlannerBlockId,
  detectPlannerConflicts,
  findConflictFreeStudySlots,
  formatMinutesHHMM,
  loadPlannerBlocks,
  parseHHMMToMinutes,
  PLANNER_CATEGORIES,
  PLANNER_CATEGORY_META,
  PLANNER_DAY_LABELS,
  PLANNER_END_MINUTES,
  PLANNER_START_MINUTES,
  savePlannerBlocks,
  type PlannerBlock,
  type PlannerCategory,
  type PlannerConflictItem,
  type PlannerSlotSuggestion,
} from "@/lib/student-planner";
import { cn } from "cn";

interface StudentPlannerShellProps {
  userId?: string;
}

const HOUR_SLOTS = Array.from({ length: 13 }, (_, idx) => 8 + idx); // 08:00..20:00

export function StudentPlannerShell({ userId }: StudentPlannerShellProps) {
  const { profile } = useParentProfile(userId);
  const profileKey = `${profile.presetId}:${profile.studentName}:${profile.gradeLevel}:${profile.focusStyle}`;

  const [blocksByProfileKey, setBlocksByProfileKey] = useState<
    Record<string, PlannerBlock[]>
  >({});
  const blocks = useMemo(
    () => blocksByProfileKey[profileKey] ?? loadPlannerBlocks(profile),
    [blocksByProfileKey, profile, profileKey]
  );

  const [activeCategoryFilter, setActiveCategoryFilter] = useState<
    PlannerCategory | "all"
  >("all");
  const [dialogOpen, setDialogOpen] = useState(false);

  // Add block form state
  const [title, setTitle] = useState("EdMonitor: Math Practice");
  const [category, setCategory] = useState<PlannerCategory>("study");
  const [dayIndex, setDayIndex] = useState<number>(0);
  const [startTime, setStartTime] = useState("16:00");
  const [endTime, setEndTime] = useState("17:00");

  // Conflict state
  const [conflicts, setConflicts] = useState<PlannerConflictItem[]>([]);
  const [suggestions, setSuggestions] = useState<PlannerSlotSuggestion[]>([]);
  const [formError, setFormError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const filteredBlocks = useMemo(
    () =>
      activeCategoryFilter === "all"
        ? blocks
        : blocks.filter((b) => b.category === activeCategoryFilter),
    [activeCategoryFilter, blocks]
  );

  const studyMinutesWeekly = useMemo(
    () =>
      blocks
        .filter((b) => b.category === "study")
        .reduce((sum, b) => sum + (b.endMinutes - b.startMinutes), 0),
    [blocks]
  );

  function showToast(msg: string) {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  }

  function openAddDialog(preset?: {
    title?: string;
    category?: PlannerCategory;
    dayIndex?: number;
    startMinutes?: number;
    endMinutes?: number;
  }) {
    setTitle(
      preset?.title ??
        `EdMonitor: ${profile.coreSubjects[0] ?? "Math"} Study Block`
    );
    setCategory(preset?.category ?? "study");
    setDayIndex(preset?.dayIndex ?? 0);
    setStartTime(formatMinutesHHMM(preset?.startMinutes ?? 16 * 60));
    setEndTime(
      formatMinutesHHMM(
        preset?.endMinutes ??
          (preset?.startMinutes ?? 16 * 60) +
            (profile.focusStyle === "adhd_15" ? 30 : 60)
      )
    );
    setConflicts([]);
    setSuggestions([]);
    setFormError(null);
    setDialogOpen(true);
  }

  function updateBlocksForActiveProfile(nextBlocks: PlannerBlock[]) {
    setBlocksByProfileKey((prev) => ({ ...prev, [profileKey]: nextBlocks }));
    savePlannerBlocks(profile, nextBlocks);
  }

  function commitBlock(
    nextDay: number,
    nextStart: number,
    nextEnd: number,
    blockTitle: string,
    blockCategory: PlannerCategory
  ) {
    const created: PlannerBlock = {
      id: createPlannerBlockId(),
      title: blockTitle.trim(),
      category: blockCategory,
      dayIndex: nextDay,
      startMinutes: nextStart,
      endMinutes: nextEnd,
    };
    const nextBlocks = [...blocks, created];
    updateBlocksForActiveProfile(nextBlocks);
    setDialogOpen(false);
    setConflicts([]);
    setSuggestions([]);
    setFormError(null);
    showToast(
      `Added "${created.title}" on ${PLANNER_DAY_LABELS[nextDay]} ${formatMinutesHHMM(
        nextStart
      )}–${formatMinutesHHMM(nextEnd)}.`
    );
  }

  function handleSubmitBlock(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    setConflicts([]);
    setSuggestions([]);

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setFormError("Enter a title for this block.");
      return;
    }

    const startMin = parseHHMMToMinutes(startTime);
    const endMin = parseHHMMToMinutes(endTime);
    if (startMin === null || endMin === null || endMin <= startMin) {
      setFormError("End time must be after start time.");
      return;
    }
    if (startMin < PLANNER_START_MINUTES || endMin > PLANNER_END_MINUTES) {
      setFormError("Blocks must stay within 08:00–21:00.");
      return;
    }

    const foundConflicts = detectPlannerConflicts(
      { dayIndex, startMinutes: startMin, endMinutes: endMin },
      blocks
    );

    if (foundConflicts.length > 0) {
      const recovered = findConflictFreeStudySlots({
        dayIndex,
        startMinutes: startMin,
        durationMinutes: endMin - startMin,
        existingBlocks: blocks,
        maxSuggestions: 3,
      });
      setConflicts(foundConflicts);
      setSuggestions(recovered);
      return;
    }

    commitBlock(dayIndex, startMin, endMin, trimmedTitle, category);
  }

  function handleApplySuggestion(slot: PlannerSlotSuggestion) {
    setDayIndex(slot.dayIndex);
    setStartTime(formatMinutesHHMM(slot.startMinutes));
    setEndTime(formatMinutesHHMM(slot.endMinutes));
    commitBlock(
      slot.dayIndex,
      slot.startMinutes,
      slot.endMinutes,
      title.trim() || "EdMonitor Study Block",
      category
    );
  }

  function handleDeleteBlock(id: string) {
    const next = blocks.filter((b) => b.id !== id);
    updateBlocksForActiveProfile(next);
  }

  function handleResetToProfile() {
    const seeded = buildSeededWeekForProfile(profile);
    updateBlocksForActiveProfile(seeded);
    showToast(`Reset weekly schedule to ${profile.studentName}'s profile routine.`);
  }

  const tailoredBadge = formatTailoredBadge(profile);

  return (
    <div className="flex flex-col gap-5">
      {/* Header Row */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
              Student Time Management Planner
            </h1>
            <Link
              href="/parent-profile"
              data-testid="planner-tailored-badge"
              className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-0.5 text-xs font-semibold text-indigo-800 hover:bg-indigo-100"
            >
              <ShieldCheck className="size-3.5 text-indigo-600" />
              <span>{tailoredBadge}</span>
            </Link>
          </div>
          <p className="text-sm text-slate-600">
            Balance school classes, outside lessons (doroos), sports, and
            EdMonitor study blocks with hard overlap blocking and 1-click free
            gap recovery.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            data-testid="planner-conflict-demo-button"
            onClick={() =>
              openAddDialog({
                title: `EdMonitor: ${profile.coreSubjects[0] ?? "Math"} Practice`,
                category: "study",
                dayIndex: 0,
                startMinutes: 16 * 60,
                endMinutes: 17 * 60,
              })
            }
            className="rounded-xl border-amber-200 bg-amber-50/80 text-xs font-medium text-amber-900 hover:bg-amber-100"
          >
            <AlertTriangle className="size-3.5 text-amber-600" />
            <span>Test Overlap Guard</span>
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={handleResetToProfile}
            className="rounded-xl border-slate-200 bg-white text-xs"
          >
            <RotateCcw className="size-3.5" />
            <span>Sync Routine</span>
          </Button>
          <Button
            type="button"
            size="sm"
            data-testid="planner-add-block-button"
            onClick={() => openAddDialog()}
            className="rounded-xl bg-indigo-600 text-xs text-white hover:bg-indigo-700"
          >
            <Plus className="size-3.5" />
            <span>Add Block</span>
          </Button>
        </div>
      </div>

      {/* Toast Notification */}
      {toastMessage ? (
        <div
          role="status"
          data-testid="planner-toast"
          className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-900"
        >
          <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />
          <span>{toastMessage}</span>
        </div>
      ) : null}

      {/* Color-Coded Category Legend & Filter Bar */}
      <div className="studio-card flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setActiveCategoryFilter("all")}
            className={cn(
              "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
              activeCategoryFilter === "all"
                ? "border-slate-900 bg-slate-900 text-white"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            )}
          >
            All ({blocks.length})
          </button>
          {PLANNER_CATEGORIES.map((cat) => {
            const meta = PLANNER_CATEGORY_META[cat];
            const count = blocks.filter((b) => b.category === cat).length;
            const active = activeCategoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                data-testid={`planner-filter-${cat}`}
                onClick={() => setActiveCategoryFilter(cat)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                  active
                    ? cn(meta.badgeClass, "ring-1 ring-current")
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                )}
              >
                <span className={cn("size-2 rounded-full", meta.dotClass)} />
                <span>{meta.label}</span>
                <span className="tabular-mono opacity-75">({count})</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-600">
          <CalendarClock className="size-3.5 text-purple-600" />
          <span>
            Planned study this week:{" "}
            <strong className="tabular-mono text-purple-800">
              {Math.round((studyMinutesWeekly / 60) * 10) / 10}h
            </strong>
          </span>
        </div>
      </div>

      {/* Weekly 7-Day Grid */}
      <section
        aria-label="Weekly Middle School Schedule"
        className="studio-card overflow-x-auto rounded-2xl p-4"
      >
        <div className="grid min-w-[780px] grid-cols-7 gap-3">
          {PLANNER_DAY_LABELS.map((dayLabel, dIdx) => {
            const dayBlocks = filteredBlocks
              .filter((b) => b.dayIndex === dIdx)
              .sort((a, b) => a.startMinutes - b.startMinutes);

            return (
              <div
                key={dayLabel}
                data-testid={`planner-day-col-${dIdx}`}
                className="flex min-h-[340px] flex-col gap-2 rounded-xl border border-slate-200/80 bg-slate-50/60 p-2.5"
              >
                <div className="flex items-center justify-between border-b border-slate-200/80 pb-2">
                  <span className="text-xs font-semibold text-slate-900">
                    {dayLabel}
                  </span>
                  <button
                    type="button"
                    aria-label={`Add block on ${dayLabel}`}
                    onClick={() =>
                      openAddDialog({
                        dayIndex: dIdx,
                        startMinutes: 16 * 60,
                        endMinutes: 17 * 60,
                      })
                    }
                    className="rounded-md p-1 text-slate-400 transition-colors hover:bg-white hover:text-indigo-600"
                  >
                    <Plus className="size-3.5" />
                  </button>
                </div>

                {dayBlocks.length === 0 ? (
                  <p className="py-8 text-center text-[11px] text-slate-400">
                    Open day
                  </p>
                ) : (
                  <div className="flex flex-col gap-2">
                    {dayBlocks.map((block) => {
                      const meta = PLANNER_CATEGORY_META[block.category];
                      return (
                        <div
                          key={block.id}
                          data-testid={`planner-block-${block.category}`}
                          className={cn(
                            "group relative flex flex-col gap-1 rounded-xl border p-2.5 text-[11px] shadow-2xs transition-shadow hover:shadow-sm",
                            meta.cardClass
                          )}
                        >
                          <div className="flex items-start justify-between gap-1">
                            <span className="tabular-mono font-semibold opacity-80">
                              {formatMinutesHHMM(block.startMinutes)}–
                              {formatMinutesHHMM(block.endMinutes)}
                            </span>
                            <button
                              type="button"
                              aria-label={`Delete ${block.title}`}
                              onClick={() => handleDeleteBlock(block.id)}
                              className="rounded p-0.5 opacity-0 transition-opacity hover:bg-black/5 group-hover:opacity-100"
                            >
                              <Trash2 className="size-3" />
                            </button>
                          </div>
                          <p className="font-semibold leading-snug">
                            {block.title}
                          </p>
                          <span className="inline-flex w-fit items-center gap-1 rounded-full bg-white/75 px-1.5 py-0.5 text-[10px] font-medium">
                            <span
                              className={cn("size-1.5 rounded-full", meta.dotClass)}
                            />
                            <span>{meta.shortLabel}</span>
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Add Block + Conflict-Blocking Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Schedule Study or Activity Block</DialogTitle>
            <DialogDescription>
              Overlaps with school classes, outside lessons, sports, or study
              blocks are automatically blocked with 1-click free gap
              suggestions.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmitBlock} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="planner-block-title"
                className="text-xs font-semibold text-slate-700"
              >
                Block Title
              </label>
              <Input
                id="planner-block-title"
                data-testid="planner-title-input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. EdMonitor: Prep 3 Quadratics Practice"
                className="bg-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="planner-block-category"
                  className="text-xs font-semibold text-slate-700"
                >
                  Category
                </label>
                <select
                  id="planner-block-category"
                  data-testid="planner-category-select"
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as PlannerCategory)
                  }
                  className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-900"
                >
                  {PLANNER_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {PLANNER_CATEGORY_META[cat].label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="planner-block-day"
                  className="text-xs font-semibold text-slate-700"
                >
                  Day
                </label>
                <select
                  id="planner-block-day"
                  data-testid="planner-day-select"
                  value={dayIndex}
                  onChange={(e) => setDayIndex(Number(e.target.value))}
                  className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-900"
                >
                  {PLANNER_DAY_LABELS.map((label, idx) => (
                    <option key={label} value={idx}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="planner-start-time"
                  className="text-xs font-semibold text-slate-700"
                >
                  Start Time (08:00–21:00)
                </label>
                <select
                  id="planner-start-time"
                  data-testid="planner-start-select"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="tabular-mono h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-900"
                >
                  {HOUR_SLOTS.flatMap((h) => [
                    `${String(h).padStart(2, "0")}:00`,
                    `${String(h).padStart(2, "0")}:30`,
                  ]).map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="planner-end-time"
                  className="text-xs font-semibold text-slate-700"
                >
                  End Time
                </label>
                <select
                  id="planner-end-time"
                  data-testid="planner-end-select"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="tabular-mono h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-900"
                >
                  {[
                    ...HOUR_SLOTS.flatMap((h) => [
                      `${String(h).padStart(2, "0")}:30`,
                      `${String(h + 1).padStart(2, "0")}:00`,
                    ]),
                  ].map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {formError ? (
              <p
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800"
              >
                {formError}
              </p>
            ) : null}

            {/* Hard Conflict Alert + 1-Click Free Gap Recovery */}
            {conflicts.length > 0 ? (
              <div
                role="alert"
                data-testid="planner-conflict-alert"
                className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50/90 p-3.5 text-xs text-red-950"
              >
                <div className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 size-4 shrink-0 text-red-600" />
                  <div className="flex flex-col gap-1">
                    <span className="font-semibold text-red-900">
                      Schedule Clash Blocked!
                    </span>
                    <ul className="space-y-1 text-[11px] text-red-800">
                      {conflicts.map((c) => (
                        <li key={c.blockId}>
                          Overlaps with{" "}
                          <strong>
                            {PLANNER_CATEGORY_META[c.category].label}
                          </strong>{" "}
                          — <em>{c.title}</em> ({PLANNER_DAY_LABELS[c.dayIndex]}{" "}
                          {formatMinutesHHMM(c.startMinutes)}–
                          {formatMinutesHHMM(c.endMinutes)})
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {suggestions.length > 0 ? (
                  <div className="flex flex-col gap-1.5 border-t border-red-200/80 pt-2.5">
                    <span className="flex items-center gap-1 text-[11px] font-semibold text-slate-900">
                      <Sparkles className="size-3.5 text-indigo-600" />
                      <span>
                        One-click conflict-free study slots in{" "}
                        {profile.studentName}&apos;s free gaps:
                      </span>
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {suggestions.map((slot, idx) => (
                        <Button
                          key={`${slot.dayIndex}-${slot.startMinutes}`}
                          type="button"
                          size="xs"
                          variant="outline"
                          data-testid={`planner-suggestion-${idx}`}
                          onClick={() => handleApplySuggestion(slot)}
                          className="tabular-mono h-7 rounded-lg border-indigo-200 bg-white px-2.5 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-50"
                        >
                          {PLANNER_DAY_LABELS[slot.dayIndex]}{" "}
                          {formatMinutesHHMM(slot.startMinutes)}–
                          {formatMinutesHHMM(slot.endMinutes)}
                        </Button>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            ) : null}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
                className="rounded-xl"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                data-testid="planner-submit-block"
                className="rounded-xl bg-indigo-600 text-white hover:bg-indigo-700"
              >
                Save Block
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
