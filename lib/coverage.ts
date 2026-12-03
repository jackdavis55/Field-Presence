import "server-only";
import { db, rows, timezone, today } from "./db";
import { localTime, monthShift, validMonth } from "./domain";
import type { Count, Origin, Query, Reference, Target } from "./types";
import { countFor, coverageData, mixData } from "./metrics";
export async function getCoverage(query: Query, groups: Reference[]) {
  const current = today().slice(0, 7);
  const month = validMonth(query.month) ?? current;
  const older = monthShift(month, -2);
  const next = monthShift(month, 1);
  const origin: Origin | undefined =
    query.radarOrigin === "planned" || query.radarOrigin === "unplanned"
      ? query.radarOrigin
      : undefined;
  const [countsResult, targetResult] = await Promise.all([
    db().rpc("coverage_counts", {
      since: localTime(older + "-01T00:00", timezone()),
      until_date: localTime(monthShift(next, 1) + "-01T00:00", timezone()),
      tz: timezone(),
    }),
    db()
      .from("group_engagement_targets")
      .select("*")
      .gte("month_start", older + "-01")
      .lte("month_start", next + "-01"),
  ]);
  const counts = rows<Count[]>(countsResult),
    targets = rows<Target[]>(targetResult);
  return {
    month,
    current,
    origin,
    rows: coverageData(groups, counts, targets, month, origin),
    unassigned: countFor(counts, month, null, "actual", origin),
    raw: query.mode === "counts",
    mix: mixData(
      counts,
      targets,
      month,
      current,
      groups,
      groups.some((g) => g.id === query.mixGroup) ? query.mixGroup : undefined,
    ),
  };
}
