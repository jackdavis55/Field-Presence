import { monthShift } from "./domain";
import type { Count, Origin, Reference, Target } from "./types";
export type CoverageRow = {
  id: string;
  name: string;
  target: number | null;
  actual: number;
  previous: number;
  older: number;
  next: number;
  scheduled: number;
  nextCompleted: number;
  futureScheduled: number;
  nextTarget: number | null;
  previousTarget: number | null;
  olderTarget: number | null;
};
export const percent = (count: number, target: number | null) =>
  target && target > 0 ? Math.round((1000 * count) / target) / 10 : null;
export function countFor(
  counts: Count[],
  month: string,
  group: string | null,
  series: Count["series"],
  origin?: Origin,
) {
  return counts
    .filter(
      (c) =>
        c.month === month &&
        c.group_id === group &&
        c.series === series &&
        (!origin || c.origin === origin),
    )
    .reduce((sum, c) => sum + c.total, 0);
}
export function coverageData(
  groups: Reference[],
  counts: Count[],
  targets: Target[],
  month: string,
  origin?: Origin,
) {
  const older = monthShift(month, -2),
    previous = monthShift(month, -1),
    next = monthShift(month, 1);
  const target = (group: string, m: string) =>
    targets.find((t) => t.group_id === group && t.month_start === m + "-01")
      ?.healthy_count ?? null;
  return groups
    .filter(
      (g) =>
        g.active ||
        counts.some((c) => c.group_id === g.id) ||
        targets.some((t) => t.group_id === g.id),
    )
    .map((g) => {
      const scheduled = countFor(counts, next, g.id, "scheduled");
      const nextCompleted = countFor(counts, next, g.id, "actual");
      return {
        id: g.id,
        name: g.name,
        target: target(g.id, month),
        actual: countFor(counts, month, g.id, "actual", origin),
        previous: countFor(counts, previous, g.id, "actual", origin),
        older: countFor(counts, older, g.id, "actual", origin),
        futureScheduled: countFor(counts, month, g.id, "scheduled"),
        next: scheduled + nextCompleted,
        scheduled,
        nextCompleted,
        nextTarget: target(g.id, next),
        previousTarget: target(g.id, previous),
        olderTarget: target(g.id, older),
      };
    });
}
export function mixData(
  counts: Count[],
  targets: Target[],
  month: string,
  current: string,
  groups: Reference[],
  group?: string,
) {
  return [-2, -1, 0, 1].map((offset) => {
    const m = monthShift(month, offset);
    const values = counts.filter(
      (c) => c.month === m && (!group || c.group_id === group),
    );
    const actual = (origin: Origin) =>
      values
        .filter((c) => c.series === "actual" && c.origin === origin)
        .reduce((n, c) => n + c.total, 0);
    const relevant = groups.filter((g) =>
      group
        ? g.id === group
        : g.active ||
          values.some((c) => c.group_id === g.id) ||
          targets.some(
            (t) => t.group_id === g.id && t.month_start === m + "-01",
          ),
    );
    const refs = relevant.map((g) =>
      targets.find((t) => t.group_id === g.id && t.month_start === m + "-01"),
    );
    return {
      month: m,
      planned: actual("planned"),
      unplanned: actual("unplanned"),
      scheduled:
        m >= current
          ? values
              .filter((c) => c.series === "scheduled")
              .reduce((n, c) => n + c.total, 0)
          : 0,
      target:
        refs.length && refs.every(Boolean)
          ? refs.reduce((n, t) => n + (t?.healthy_count ?? 0), 0)
          : null,
      missing: refs.filter((t) => !t).length,
    };
  });
}
