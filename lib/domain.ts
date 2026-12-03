import { formatInTimeZone, fromZonedTime } from "date-fns-tz";
import type { Engagement, ActionStatus, EngagementStatus } from "./types";
export const purposes = [
  "Strategy and policy communication",
  "Listening",
  "Recognition",
  "Coaching",
  "Condition identification",
  "Process learning",
  "Role modelling",
] as const;
export const observationTypes = [
  "good practice",
  "adverse condition",
  "behaviour/coaching",
  "organisational barrier",
  "workforce suggestion",
  "neutral learning",
] as const;
export const routes = [
  "local improvement",
  "condition report",
  "work request",
  "corrective action",
  "recognition",
  "other",
] as const;
export const externalRoutes: readonly string[] = [
  "condition report",
  "work request",
  "corrective action",
];
export const statusLabel = (value: string) =>
  value.replaceAll("_", " ").replace(/^./, (c) => c.toUpperCase());
export function localTime(value: string, tz: string) {
  const date = fromZonedTime(value, tz);
  if (
    !Number.isFinite(+date) ||
    formatInTimeZone(date, tz, "yyyy-MM-dd'T'HH:mm") !== value
  )
    throw new Error(
      "Enter a valid local date and time. Times in the clock-change gap are unavailable.",
    );
  return date.toISOString();
}
export function localInput(iso: string | null | undefined, tz: string) {
  return iso ? formatInTimeZone(iso, tz, "yyyy-MM-dd'T'HH:mm") : "";
}
export function localDate(iso: string | Date, tz: string) {
  return formatInTimeZone(iso, tz, "yyyy-MM-dd");
}
export function showTime(
  iso: string | null | undefined,
  tz: string,
  pattern = "d MMM yyyy, HH:mm",
) {
  return iso ? formatInTimeZone(iso, tz, pattern) : "—";
}
export function monthShift(month: string, delta: number) {
  const [year, index] = month.split("-").map(Number);
  return new Date(Date.UTC(year, index - 1 + delta, 1))
    .toISOString()
    .slice(0, 7);
}
export function dateShift(day: string, delta: number) {
  const date = new Date(day + "T12:00:00Z");
  date.setUTCDate(date.getUTCDate() + delta);
  return date.toISOString().slice(0, 10);
}
export function monthName(month: string) {
  return new Intl.DateTimeFormat("en-GB", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(month + "-01T12:00:00Z"));
}
export function validDay(value: string | undefined) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
  const parsed = new Date(value + "T12:00:00Z");
  return Number.isFinite(+parsed) && parsed.toISOString().slice(0, 10) === value
    ? value
    : undefined;
}
export function validMonth(value: string | undefined) {
  return value && validDay(value + "-01") ? value : undefined;
}
export function occurrence(e: Engagement) {
  return e.status === "completed" || e.engagement_origin === "unplanned"
    ? e.actual_start
    : e.planned_start;
}
export function overlaps(
  start: string,
  end: string,
  otherStart: string | null,
  otherEnd: string | null,
) {
  return !!otherStart && !!otherEnd && start < otherEnd && end > otherStart;
}
export const engagementTransitions: Record<
  EngagementStatus,
  EngagementStatus[]
> = {
  planned: ["planned", "in_progress", "completed", "cancelled"],
  in_progress: ["in_progress", "completed", "cancelled"],
  completed: ["completed", "in_progress"],
  cancelled: [],
};
export const followUpTransitions: Record<ActionStatus, ActionStatus[]> = {
  open: ["open", "in_progress"],
  in_progress: ["in_progress", "referred", "closed"],
  referred: ["referred", "closed"],
  closed: ["closed", "open"],
};
export function findOverlaps(
  records: Engagement[],
  start: string,
  end: string,
  managers: string[],
  group: string,
  area: string,
  exclude?: string,
) {
  return records.filter(
    (e) =>
      e.id !== exclude &&
      (e.status === "planned" || e.status === "in_progress") &&
      overlaps(start, end, e.planned_start, e.planned_end) &&
      ([
        e.lead_manager_id,
        ...(e.engagement_participants ?? []).map((p) => p.manager_id),
      ].some((id) => managers.includes(id)) ||
        (group && e.group_id === group) ||
        (area && e.area_id === area)),
  );
}
