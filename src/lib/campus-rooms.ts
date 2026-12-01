import type {
  CampusSubject,
  CampusZoneAccent,
  RoomModeBadge,
} from "@/types/domain";

export interface CampusZoneConfig {
  id: CampusSubject;
  codePrefix: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  description: string;
  accent: CampusZoneAccent;
  accentHex: string;
  barClass: string;
  badgeClass: string;
  dotActiveClass: string;
  allowAudioVideo: boolean;
  modeBadge: RoomModeBadge;
}

export interface CampusRoomConfig {
  slug: string;
  code: string;
  name: string;
  description: string;
  subject: CampusSubject;
  allowAudioVideo: boolean;
  modeBadge: RoomModeBadge;
  tableCount: number;
  seatsPerTable: number;
  capacity: number;
}

export interface SubjectProgressMeta {
  key: string;
  label: string;
  accentHex: string;
  barClass: string;
  badgeClass: string;
}

export const CAMPUS_ZONES: readonly CampusZoneConfig[] = [
  {
    id: "general",
    codePrefix: "G",
    title: "General Study Wing",
    shortTitle: "Silent Focus Halls",
    subtitle: "Silent Focus · Prep 1–3",
    description:
      "Calm, distraction-free study halls for Prep 1–3 homework, reading, and solo focus sprints with browser-local CV protection.",
    accent: "slate",
    accentHex: "#0D9488",
    barClass: "bg-teal-600",
    badgeClass: "border-teal-200/80 bg-teal-50/90 text-teal-800",
    dotActiveClass: "bg-teal-600",
    allowAudioVideo: false,
    modeBadge: "Silent · No A/V",
  },
  {
    id: "math",
    codePrefix: "M",
    title: "Math Wing",
    shortTitle: "Prep 1–3 Math Rooms",
    subtitle: "Peer Tables & Math AI",
    description:
      "Parent-gated peer study tables with focus leaderboards and our Prep 1–3 Socratic AI Math whiteboard & plotter.",
    accent: "cobalt",
    accentHex: "#4F46E5",
    barClass: "bg-indigo-600",
    badgeClass: "border-indigo-200/80 bg-indigo-50/90 text-indigo-700",
    dotActiveClass: "bg-indigo-600",
    allowAudioVideo: true,
    modeBadge: "Topic · A/V",
  },
] as const;

export const CAMPUS_ROOMS: readonly CampusRoomConfig[] = [
  {
    slug: "general-quiet-hall",
    code: "G-101",
    name: "Quiet Homework Hall",
    description:
      "Silent individual focus for Prep 1–3 Math, Science, English, and Arabic study.",
    subject: "general",
    allowAudioVideo: false,
    modeBadge: "Silent · No A/V",
    tableCount: 3,
    seatsPerTable: 4,
    capacity: 12,
  },
  {
    slug: "general-deep-focus",
    code: "G-102",
    name: "Gentle Focus Hall (ADHD-Friendly)",
    description:
      "Structured 15m or 25m calm focus blocks with opt-in on-device CV Focus Guard.",
    subject: "general",
    allowAudioVideo: false,
    modeBadge: "Silent · No A/V",
    tableCount: 3,
    seatsPerTable: 4,
    capacity: 12,
  },
  {
    slug: "math-calculus",
    code: "M-101",
    name: "Prep 1 · Linear Equations & Graphs",
    description:
      "Grade 7 coordinate plane, slope-intercept lines (y = 2x - 3), and guided practice.",
    subject: "math",
    allowAudioVideo: true,
    modeBadge: "Topic · A/V",
    tableCount: 3,
    seatsPerTable: 4,
    capacity: 12,
  },
  {
    slug: "math-2-integrals",
    code: "M-102",
    name: "Prep 2 · Slope & Linear Systems",
    description:
      "Grade 8 slope, intercepts, and simultaneous linear equation intersections.",
    subject: "math",
    allowAudioVideo: true,
    modeBadge: "Topic · A/V",
    tableCount: 3,
    seatsPerTable: 4,
    capacity: 12,
  },
  {
    slug: "math-linear-algebra",
    code: "M-103",
    name: "Prep 3 · Quadratics & Parabolas",
    description:
      "Grade 9 quadratic functions, parabola vertex x = -b/(2a), and factoring roots.",
    subject: "math",
    allowAudioVideo: true,
    modeBadge: "Topic · A/V",
    tableCount: 3,
    seatsPerTable: 4,
    capacity: 12,
  },
] as const;

export const SUBJECT_PROGRESS_META: Record<string, SubjectProgressMeta> = {
  math: {
    key: "math",
    label: "Math",
    accentHex: "#2563EB",
    barClass: "bg-blue-600",
    badgeClass: "border-blue-200 bg-blue-50 text-blue-700",
  },
  general: {
    key: "general",
    label: "General Study",
    accentHex: "#475569",
    barClass: "bg-slate-600",
    badgeClass: "border-slate-200 bg-slate-100 text-slate-700",
  },
  science: {
    key: "science",
    label: "Science",
    accentHex: "#0D9488",
    barClass: "bg-teal-600",
    badgeClass: "border-teal-200 bg-teal-50 text-teal-700",
  },
  english: {
    key: "english",
    label: "English",
    accentHex: "#7C3AED",
    barClass: "bg-violet-600",
    badgeClass: "border-violet-200 bg-violet-50 text-violet-700",
  },
  arabic: {
    key: "arabic",
    label: "Arabic",
    accentHex: "#D97706",
    barClass: "bg-amber-600",
    badgeClass: "border-amber-200 bg-amber-50 text-amber-700",
  },
  physics: {
    key: "physics",
    label: "Physics",
    accentHex: "#0D9488",
    barClass: "bg-teal-600",
    badgeClass: "border-teal-200 bg-teal-50 text-teal-700",
  },
  chemistry: {
    key: "chemistry",
    label: "Chemistry",
    accentHex: "#7C3AED",
    barClass: "bg-violet-600",
    badgeClass: "border-violet-200 bg-violet-50 text-violet-700",
  },
};

export function getCampusZoneById(
  zoneId: CampusSubject
): CampusZoneConfig | undefined {
  return CAMPUS_ZONES.find((zone) => zone.id === zoneId);
}

export function getCampusRoomsByZone(
  zoneId: CampusSubject
): CampusRoomConfig[] {
  return CAMPUS_ROOMS.filter((room) => room.subject === zoneId);
}

export function getCampusRoomBySlug(slug: string): CampusRoomConfig | undefined {
  return CAMPUS_ROOMS.find((room) => room.slug === slug);
}

export function getSubjectProgressMeta(subject: string): SubjectProgressMeta {
  const normalized = subject.trim().toLowerCase();
  const known = SUBJECT_PROGRESS_META[normalized];
  if (known) {
    return known;
  }

  const label = normalized
    ? normalized.charAt(0).toUpperCase() + normalized.slice(1)
    : "Other";

  return {
    key: normalized || "other",
    label,
    accentHex: "#0284C7",
    barClass: "bg-sky-600",
    badgeClass: "border-sky-200 bg-sky-50 text-sky-700",
  };
}
