import Link from "next/link";
import { MixChart, RadarCard } from "@/components/charts";
import { Setup, url } from "@/components/shared";
import { Button, Card, Empty, Header, Input, Select } from "@/components/ui";
import { getCoverage } from "@/lib/coverage";
import {
  configured,
  db,
  engagementSelect,
  filterId,
  nameOf,
  references,
  rows,
  timezone,
  today,
} from "@/lib/db";
import { dateShift, localTime, showTime, validDay } from "@/lib/domain";
import type { Engagement, Query } from "@/lib/types";
export default async function Insights({
  searchParams,
}: {
  searchParams: Promise<Query>;
}) {
  const query = await searchParams;
  const header = (
    <Header
      title="Engagement insights"
      description="Review coverage, themes and follow-through across the organisation."
    />
  );
  if (!configured())
    return (
      <>
        {header}
        <Setup>{null}</Setup>
      </>
    );
  const client = db(),
    refs = await references();
  const groups = refs.items.filter((r) => r.kind === "group"),
    areas = refs.items.filter((r) => r.kind === "area");
  const from = validDay(query.from) ?? today().slice(0, 7) + "-01",
    to = validDay(query.to) ?? today();
  const start = localTime(from + "T00:00", timezone()),
    end = localTime(dateShift(to, 1) + "T00:00", timezone());
  const origin =
    query.origin === "planned" || query.origin === "unplanned"
      ? query.origin
      : undefined;
  const group = filterId(query.group),
    area = filterId(query.area);
  const actual = client
    .from("engagements")
    .select(engagementSelect)
    .eq("status", "completed")
    .gte("actual_start", start)
    .lt("actual_start", end)
    .order("actual_start", { ascending: false });
  const planned = client
    .from("engagements")
    .select("id", { count: "exact", head: true })
    .neq("status", "cancelled")
    .gte("planned_start", start)
    .lt("planned_start", end);
  if (origin) {
    actual.eq("engagement_origin", origin);
    planned.eq("engagement_origin", origin);
  }
  if (group) {
    actual.eq("group_id", group);
    planned.eq("group_id", group);
  }
  if (area) {
    actual.eq("area_id", area);
    planned.eq("area_id", area);
  }
  const [coverage, actualResult, plannedResult, overdueResult, openResult] =
    await Promise.all([
      getCoverage(query, groups),
      actual,
      planned,
      client
        .from("follow_ups")
        .select("id", { count: "exact", head: true })
        .neq("status", "closed")
        .lt("due_date", today()),
      client
        .from("follow_ups")
        .select("id", { count: "exact", head: true })
        .neq("status", "closed"),
    ]);
  const records = rows<Engagement[]>(actualResult);
  for (const r of [plannedResult, overdueResult, openResult]) rows(r);
  const notes = records.flatMap((e) => e.observations ?? []);
  const groupCount = new Set(
    records
      .filter((e) => groups.some((g) => g.active && g.id === e.group_id))
      .map((e) => e.group_id),
  ).size;
  const areaCount = new Set(
    records
      .filter((e) => areas.some((a) => a.active && a.id === e.area_id))
      .map((e) => e.area_id),
  ).size;
  const filters = {
    from,
    to,
    origin,
    group: group ?? undefined,
    area: area ?? undefined,
  };
  const collections = [
    { label: "Work groups", items: groups, field: "group" },
    { label: "Areas", items: areas, field: "area" },
    { label: "Disciplines", items: refs.disciplines, field: "discipline" },
  ];
  return (
    <>
      {header}
      <div className="stack">
        <Card>
          <h2>Observation themes</h2>
          <p className="small">
            A repeated theme appears in at least two distinct engagements.
            Sampling and reporting choices affect what appears here.
          </p>
          {!notes.length ? (
            <Empty>No observations in this selection.</Empty>
          ) : (
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th scope="col">Theme</th>
                    <th scope="col">Observations</th>
                    <th scope="col">Engagements</th>
                  </tr>
                </thead>
                <tbody>
                  {refs.items
                    .filter((r) => r.kind === "theme")
                    .map((t) => {
                      const n = notes.filter((o) => o.theme_id === t.id),
                        distinct = new Set(n.map((o) => o.engagement_id)).size;
                      return n.length ? (
                        <tr key={t.id}>
                          <th scope="row">
                            <Link
                              className="text-link"
                              href={url("/learning", filters, {
                                theme: t.id,
                              })}
                            >
                              {nameOf(refs.items, t.id)}
                            </Link>
                          </th>
                          <td>{n.length}</td>
                          <td>
                            {distinct}
                            {distinct >= 2 ? " · repeated" : ""}
                          </td>
                        </tr>
                      ) : null;
                    })}
                </tbody>
              </table>
            </div>
          )}
        </Card>
        <RadarCard {...coverage} path="/insights" query={query} />
        <MixChart
          mix={coverage.mix}
          groups={groups}
          query={query}
          current={coverage.current}
        />
        <Card className="stack">
          <h2>Coverage and learning review</h2>
          <form className="filters">
            {Object.entries(query)
              .filter(
                ([key, value]) =>
                  value &&
                  !["from", "to", "group", "area", "origin"].includes(key),
              )
              .map(([key, value]) => (
                <input key={key} type="hidden" name={key} value={value} />
              ))}
            <Input label="From" type="date" name="from" defaultValue={from} />
            <Input label="To" type="date" name="to" defaultValue={to} />
            <Select
              label="Origin"
              name="origin"
              options={[
                { id: "planned", name: "Planned" },
                { id: "unplanned", name: "Unplanned" },
              ]}
              defaultValue={origin ?? ""}
            />
            <Select
              label="Work group"
              name="group"
              options={groups}
              defaultValue={group ?? ""}
            />
            <Select
              label="Area"
              name="area"
              options={areas}
              defaultValue={area ?? ""}
            />
            <Button>Apply period filters</Button>
          </form>
          {from > to && (
            <p role="alert" className="notice attention">
              Choose an end date on or after the start date.
            </p>
          )}
          <div className="metrics">
            {[
              ["Completed", records.length, url("/learning", filters)],
              [
                "Booked in period",
                plannedResult.count ?? 0,
                url("/diary", {
                  date: from,
                  group: group ?? undefined,
                  area: area ?? undefined,
                  origin,
                }),
              ],
              [
                "Active groups covered",
                groupCount + " / " + groups.filter((g) => g.active).length,
              ],
              [
                "Active areas covered",
                areaCount + " / " + areas.filter((a) => a.active).length,
              ],
              [
                "Good practices",
                notes.filter((n) => n.type === "good practice").length,
                url("/learning", { ...filters, type: "good practice" }),
              ],
              [
                "Outstanding actions · all dates",
                openResult.count ?? 0,
                "/follow-ups?status=open",
              ],
              [
                "Overdue actions · all dates",
                overdueResult.count ?? 0,
                "/follow-ups?status=overdue",
              ],
            ].map(([label, value, href]) => (
              <div className="metric" key={label}>
                {href ? (
                  <Link href={String(href)} className="text-link">
                    <strong>{value}</strong>
                    <span>{label}</span>
                  </Link>
                ) : (
                  <>
                    <strong>{value}</strong>
                    <span>{label}</span>
                  </>
                )}
              </div>
            ))}
          </div>
          <p className="small">
            Bookings are counted by planned start and may overlap completed
            records. Missing classification:{" "}
            {records.filter((e) => !e.group_id).length} work group,{" "}
            {records.filter((e) => !e.area_id).length} area and{" "}
            {notes.filter((n) => !n.theme_id).length} observation theme.
          </p>
        </Card>
        <Card>
          <h2>Coverage by target and discipline</h2>
          {collections.map((c) => (
            <details key={c.field}>
              <summary>{c.label}</summary>
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th scope="col">{c.label}</th>
                      <th scope="col">Completed</th>
                      <th scope="col">Last actual date in period</th>
                    </tr>
                  </thead>
                  <tbody>
                    {c.items.map((item) => {
                      const matching = records.filter(
                        (e) =>
                          (c.field === "group"
                            ? e.group_id
                            : c.field === "area"
                              ? e.area_id
                              : refs.managers.find(
                                  (m) => m.id === e.lead_manager_id,
                                )?.discipline_id) === item.id,
                      );
                      return (
                        <tr key={item.id}>
                          <th scope="row">
                            <Link
                              href={url("/learning", filters, {
                                [c.field]: item.id,
                              })}
                              className="text-link"
                            >
                              {item.name}
                            </Link>
                            {!item.active ? " · inactive" : ""}
                          </th>
                          <td>{matching.length}</td>
                          <td>
                            {showTime(
                              matching[0]?.actual_start,
                              timezone(),
                              "d MMM yyyy",
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </details>
          ))}
        </Card>
        <Card>
          <h2>Weekly team review</h2>
          <p>
            Review upcoming coverage, positive practices, recurring barriers,
            referral progress and feedback to the workforce. Consider the
            quality of dialogue and outcomes alongside engagement volume.
          </p>
        </Card>
      </div>
    </>
  );
}
