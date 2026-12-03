"use client";
import { useState } from "react";
import Link from "next/link";
import { CalendarRange, Info, Radar as RadarIcon } from "lucide-react";
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { dateShift, monthName, monthShift } from "@/lib/domain";
import { percent, type CoverageRow } from "@/lib/metrics";
import type { Origin, Query, Reference } from "@/lib/types";
import { Button, Card, Input, Select } from "./ui";
const colours = {
  actual: "#087f83",
  target: "#102b46",
  previous: "#3876a5",
  older: "#61778c",
  next: "#9a5a08",
};
function queryUrl(path: string, q: Query, changes: Query) {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries({ ...q, ...changes }))
    if (v) sp.set(k, v);
  return path + "?" + sp.toString();
}
function Hidden({ query, omit }: { query: Query; omit: string[] }) {
  return (
    <>
      {Object.entries(query)
        .filter(([k, v]) => v && !omit.includes(k))
        .map(([k, v]) => (
          <input key={k} type="hidden" name={k} value={v} />
        ))}
    </>
  );
}
const val = (value: number | null) => value ?? "N/A";
function GroupLabel({
  x,
  y,
  payload,
  textAnchor,
}: {
  x?: number;
  y?: number;
  payload?: { value?: string };
  textAnchor?: "start" | "middle" | "end";
}) {
  const name = payload?.value ?? "";
  const words = name.length > 13 ? name.split(" ") : [name];
  return (
    <text
      x={x}
      y={y}
      textAnchor={textAnchor}
      fontSize={11}
      fill="#29495f"
      dominantBaseline="middle"
    >
      {words.map((word, index) => (
        <tspan key={index} x={x} dy={index ? 12 : words.length > 1 ? -6 : 0}>
          {word}
        </tspan>
      ))}
    </text>
  );
}
export function RadarCard({
  rows,
  month,
  current,
  origin,
  unassigned,
  raw,
  path,
  query,
}: {
  rows: CoverageRow[];
  month: string;
  current: string;
  origin?: Origin;
  unassigned: number;
  raw: boolean;
  path: string;
  query: Query;
}) {
  const [prior, setPrior] = useState(true),
    [older, setOlder] = useState(false),
    [next, setNext] = useState(true);
  const previousMonth = monthShift(month, -1),
    olderMonth = monthShift(month, -2),
    nextMonth = monthShift(month, 1);
  const future = month > current;
  const showScheduled = origin !== "unplanned";
  const chart = rows
    .filter((r) => raw || (r.target ?? 0) > 0)
    .map((r) => ({
      ...r,
      shown: future ? (showScheduled ? r.futureScheduled : null) : r.actual,
      actual: raw
        ? future
          ? showScheduled
            ? r.futureScheduled
            : null
          : r.actual
        : future && !showScheduled
          ? null
          : percent(future ? r.futureScheduled : r.actual, r.target),
      target: raw ? r.target : 100,
      previous:
        previousMonth <= current
          ? raw
            ? r.previous
            : percent(r.previous, r.previousTarget)
          : null,
      older:
        olderMonth <= current
          ? raw
            ? r.older
            : percent(r.older, r.olderTarget)
          : null,
      next: raw ? r.next : percent(r.next, r.nextTarget),
    }));
  const measuredMax = Math.max(
    raw ? 1 : 100,
    ...chart
      .flatMap((r) => [
        r.actual,
        r.target,
        prior ? r.previous : 0,
        older ? r.older : 0,
        next && showScheduled ? r.next : 0,
      ])
      .map((n) => n ?? 0),
  );
  const step = raw
    ? Math.max(1, Math.ceil(measuredMax / 5))
    : measuredMax > 250
      ? Math.ceil(measuredMax / 500) * 100
      : 50;
  const max = Math.ceil(measuredMax / step) * step;
  const ticks = Array.from(
    { length: max / step + 1 },
    (_, index) => index * step,
  );
  const missing = rows.filter((r) => r.target === null).length;
  const zeroes = rows.filter((r) => r.target === 0).length;
  const meeting = rows.filter(
    (r) =>
      r.target !== null &&
      r.target > 0 &&
      (future ? r.futureScheduled : r.actual) >= r.target,
  ).length;
  const gaps = rows.filter(
    (r) => r.nextTarget !== null && r.next < r.nextTarget,
  ).length;
  const series = [
    {
      key: "actual",
      label: (future ? "Scheduled · " : "Actual · ") + monthName(month),
      dash: future ? "6 4" : undefined,
      on: !future || showScheduled,
    },
    {
      key: "target",
      label: "Healthy reference · " + monthName(month),
      dash: "5 3",
      on: true,
    },
    {
      key: "previous",
      label: "Actual · " + monthName(previousMonth),
      dash: "2 3",
      on: prior && previousMonth <= current,
    },
    {
      key: "older",
      label: "Actual · " + monthName(olderMonth),
      dash: "8 4 2 4",
      on: older && olderMonth <= current,
    },
    {
      key: "next",
      label: "Forward plan · " + monthName(nextMonth),
      dash: "7 5",
      on: next && showScheduled,
    },
  ] as const;
  return (
    <Card className="stack">
      <div className="section-heading">
        <div>
          <h2 className="icon-heading">
            <RadarIcon size={21} />
            Engagement coverage
          </h2>
          <p className="small">
            {monthName(month)}
            {month === current
              ? " · actuals to date against a full-month reference"
              : future
                ? " · scheduled coverage"
                : ""}
          </p>
        </div>
      </div>
      <form className="filters" action={path}>
        <Hidden query={query} omit={["month", "radarOrigin", "mode"]} />
        <Input
          label="Coverage month"
          type="month"
          name="month"
          defaultValue={month}
        />
        <Select
          label="Origin"
          name="radarOrigin"
          defaultValue={origin ?? ""}
          options={[
            { id: "planned", name: "Planned" },
            { id: "unplanned", name: "Unplanned" },
          ]}
        />
        <Select
          label="Scale"
          name="mode"
          defaultValue={raw ? "counts" : "percentage"}
          placeholder={null}
          options={[
            { id: "percentage", name: "% of reference" },
            { id: "counts", name: "Engagement counts" },
          ]}
        />
        <Button>Apply</Button>
      </form>
      <div className="toolbar">
        <CalendarRange size={17} />
        {[
          ["Previous month", previousMonth],
          ["Current month", current],
          ["Next month", nextMonth],
        ].map(([label, m]) => (
          <Button key={label} variant="outline" asChild>
            <Link href={queryUrl(path, query, { month: m })}>{label}</Link>
          </Button>
        ))}
      </div>
      <div className="metrics">
        <div className="metric">
          <strong>{future && !showScheduled ? "—" : meeting}</strong>
          <span>At or above reference</span>
        </div>
        <div className="metric">
          <strong>
            {future && !showScheduled
              ? "—"
              : rows.length - missing - zeroes - meeting}
          </strong>
          <span>Below reference</span>
        </div>
        <div className="metric">
          <strong>{missing}</strong>
          <span>No target{zeroes ? " · " + zeroes + " zero" : ""}</span>
        </div>
        <div className="metric">
          <strong>{showScheduled ? gaps : "—"}</strong>
          <span>Next-month gaps</span>
        </div>
      </div>
      {origin && (
        <p className="small">
          The origin filter shows a subset of actual engagements against the
          overall reference. Forward coverage includes both completed origins
          and outstanding planned bookings.
        </p>
      )}
      {!showScheduled && (
        <p className="small">
          Future spontaneous activity is unknown. Scheduled coverage is hidden
          in this view.
        </p>
      )}
      <div className="toolbar chart-controls">
        <label className="check">
          <input
            type="checkbox"
            checked={prior}
            onChange={(e) => setPrior(e.target.checked)}
          />
          Previous month
        </label>
        <label className="check">
          <input
            type="checkbox"
            checked={older}
            onChange={(e) => setOlder(e.target.checked)}
          />
          Two months prior
        </label>
        {showScheduled && (
          <label className="check">
            <input
              type="checkbox"
              checked={next}
              onChange={(e) => setNext(e.target.checked)}
            />
            Forward plan
          </label>
        )}
      </div>
      {chart.length >= 3 ? (
        <>
          <div
            className="chart-box"
            role="img"
            aria-label={
              "Coverage radar for " +
              monthName(month) +
              "; exact values in the coverage data table"
            }
          >
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <RadarChart
                data={chart}
                outerRadius="70%"
                margin={{ top: 12, right: 12, bottom: 12, left: 12 }}
              >
                <PolarGrid stroke="#c6d8e3" />
                <PolarAngleAxis dataKey="name" tick={<GroupLabel />} />
                <PolarRadiusAxis
                  angle={90}
                  domain={[0, max]}
                  ticks={ticks}
                  tick={{ fill: "#526779", fontSize: 10 }}
                  tickFormatter={(n) => (raw ? String(n) : n + "%")}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    const point = payload?.[0]?.payload as
                      | (CoverageRow & { shown: number | null })
                      | undefined;
                    if (!active || !point) return null;
                    return (
                      <div className="chart-tooltip">
                        <strong>{point.name}</strong>
                        <div>
                          {future ? "Scheduled" : "Completed"} ·{" "}
                          {val(point.shown)} /{" "}
                          {val(
                            rows.find((r) => r.id === point.id)?.target ?? null,
                          )}
                        </div>
                        {showScheduled && next && (
                          <>
                            <div>Next scheduled · {point.scheduled}</div>
                            <div>Next completed · {point.nextCompleted}</div>
                            <div>Next target · {val(point.nextTarget)}</div>
                          </>
                        )}
                      </div>
                    );
                  }}
                />
                {series
                  .filter((s) => s.on)
                  .map((s) => (
                    <Radar
                      key={s.key}
                      dataKey={s.key}
                      name={s.label}
                      stroke={colours[s.key]}
                      strokeWidth={2}
                      strokeDasharray={s.dash}
                      fill={colours[s.key]}
                      fillOpacity={s.key === "actual" && !future ? 0.14 : 0}
                      isAnimationActive={false}
                    />
                  ))}
              </RadarChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-key">
            {series
              .filter((s) => s.on)
              .map((s) => (
                <span key={s.key}>
                  <i
                    style={{
                      color: colours[s.key],
                      borderTopStyle: s.dash ? "dashed" : "solid",
                    }}
                  />
                  {s.label}
                </span>
              ))}
          </div>
        </>
      ) : (
        <p className="notice">
          Coverage data below includes all groups. The radar requires at least
          three groups with plottable reference values.
        </p>
      )}
      <p className="small">
        <Info size={15} className="inline" /> Healthy references guide local
        planning. Unassigned completed engagements in {monthName(month)}:{" "}
        {unassigned}.
      </p>
      <details open={chart.length < 3 ? true : undefined}>
        <summary>Coverage data and group records</summary>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                {[
                  "Work group",
                  future ? "Scheduled" : "Actual",
                  "Target",
                  raw ? "Count" : "% of target",
                  monthName(previousMonth),
                  monthName(olderMonth),
                  "Next scheduled",
                  "Next completed",
                  "Next target",
                  "Next gap",
                ].map((h) => (
                  <th key={h} scope="col">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const measured = future
                  ? showScheduled
                    ? r.futureScheduled
                    : null
                  : r.actual;
                return (
                  <tr key={r.id}>
                    <th scope="row">
                      <Link
                        className="text-link"
                        href={
                          future
                            ? queryUrl(
                                "/diary",
                                {},
                                { date: month + "-01", group: r.id },
                              )
                            : queryUrl(
                                "/learning",
                                {},
                                {
                                  group: r.id,
                                  from: month + "-01",
                                  to: dateShift(nextMonth + "-01", -1),
                                  origin,
                                },
                              )
                        }
                      >
                        {r.name}
                      </Link>
                    </th>
                    <td>{val(measured)}</td>
                    <td>{val(r.target)}</td>
                    <td>
                      {measured === null
                        ? "N/A"
                        : raw
                          ? measured
                          : percent(measured, r.target) === null
                            ? "N/A"
                            : percent(measured, r.target) + "%"}
                    </td>
                    <td>
                      {previousMonth > current
                        ? "N/A"
                        : r.previous + " / " + val(r.previousTarget)}
                    </td>
                    <td>
                      {olderMonth > current
                        ? "N/A"
                        : r.older + " / " + val(r.olderTarget)}
                    </td>
                    <td>{showScheduled ? r.scheduled : "N/A"}</td>
                    <td>{showScheduled ? r.nextCompleted : "N/A"}</td>
                    <td>{val(r.nextTarget)}</td>
                    <td>
                      {!showScheduled || r.nextTarget === null
                        ? "N/A"
                        : Math.max(0, r.nextTarget - r.next)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </details>
    </Card>
  );
}
type MixRow = {
  month: string;
  planned: number;
  unplanned: number;
  scheduled: number;
  target: number | null;
  missing: number;
};
export function MixChart({
  mix,
  groups,
  query,
  current,
}: {
  mix: MixRow[];
  groups: Reference[];
  query: Query;
  current: string;
}) {
  const display = mix.map((r) => ({
    ...r,
    label: monthName(r.month),
    planned: r.month > current ? null : r.planned,
    unplanned: r.month > current ? null : r.unplanned,
  }));
  return (
    <Card className="stack">
      <div>
        <h2>Monthly engagement mix</h2>
        <p className="small">
          Completed engagements by origin. The current month is partial and
          future spontaneous activity is unknown.
        </p>
      </div>
      <form className="filters" action="/insights">
        <Hidden query={query} omit={["mixGroup"]} />
        <Select
          label="Work group"
          name="mixGroup"
          defaultValue={query.mixGroup ?? ""}
          options={groups}
        />
        <Button>Apply group</Button>
      </form>
      <div
        className="chart-box"
        role="img"
        aria-label="Monthly planned and unplanned engagements, bookings and reference"
      >
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <ComposedChart
            data={display}
            margin={{ left: 0, right: 10, top: 10, bottom: 10 }}
          >
            <CartesianGrid vertical={false} stroke="#dce5ec" />
            <XAxis dataKey="label" tick={{ fontSize: 11 }} />
            <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
            <Tooltip />
            <Legend />
            <Bar
              dataKey="planned"
              name="Completed planned"
              stackId="actual"
              fill="#3876a5"
              isAnimationActive={false}
            />
            <Bar
              dataKey="unplanned"
              name="Completed unplanned"
              stackId="actual"
              fill="#087f83"
              isAnimationActive={false}
            />
            <Bar
              dataKey="scheduled"
              name="Outstanding scheduled"
              fill="#fff9ed"
              stroke="#9a5a08"
              strokeDasharray="4 3"
              isAnimationActive={false}
            />
            <Line
              dataKey="target"
              name="Healthy reference"
              type="step"
              stroke="#102b46"
              strokeWidth={2}
              isAnimationActive={false}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              {[
                "Month",
                "Planned",
                "Unplanned",
                "Total",
                "Scheduled",
                "Reference",
              ].map((h) => (
                <th key={h} scope="col">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {mix.map((r) => {
              const total = r.planned + r.unplanned;
              const filter = {
                group: query.mixGroup,
                from: r.month + "-01",
                to: dateShift(monthShift(r.month, 1) + "-01", -1),
              };
              const cell = (n: number, origin: Origin) =>
                r.month > current ? (
                  "N/A"
                ) : (
                  <Link
                    className="text-link"
                    href={queryUrl("/learning", filter, { origin })}
                  >
                    {n} · {total ? Math.round((n / total) * 100) + "%" : "N/A"}
                  </Link>
                );
              return (
                <tr key={r.month}>
                  <th scope="row">
                    {monthName(r.month)}
                    {r.month === current ? " · partial" : ""}
                  </th>
                  <td>{cell(r.planned, "planned")}</td>
                  <td>{cell(r.unplanned, "unplanned")}</td>
                  <td>{r.month > current ? "N/A" : total}</td>
                  <td>
                    {r.month < current ? (
                      "—"
                    ) : (
                      <Link
                        className="text-link"
                        href={queryUrl(
                          "/diary",
                          {},
                          {
                            date: r.month + "-01",
                            group: query.mixGroup,
                            origin: "planned",
                          },
                        )}
                      >
                        {r.scheduled}
                      </Link>
                    )}
                  </td>
                  <td>
                    {r.target ?? "N/A"}
                    {r.missing > 0 ? " · " + r.missing + " missing" : ""}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
