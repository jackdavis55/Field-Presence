import Link from "next/link";
import { CalendarDays, MessageCircle } from "lucide-react";
import { Button, Card, Empty, Header, Input, Select } from "@/components/ui";
import { EntryPoints, EventRow, Setup, url } from "@/components/shared";
import {
  configured,
  db,
  engagementSelect,
  filterId,
  nameOf,
  references,
  rows,
  selectedManager,
  timezone,
  today,
} from "@/lib/db";
import {
  dateShift,
  localDate,
  localTime,
  monthName,
  monthShift,
  occurrence,
  showTime,
  statusLabel,
  validDay,
} from "@/lib/domain";
import type { Engagement, Query } from "@/lib/types";
const options = (values: string[]) =>
  values.map((id) => ({ id, name: statusLabel(id) }));
export default async function Diary({
  searchParams,
}: {
  searchParams: Promise<Query>;
}) {
  const q = await searchParams;
  const header = (
    <Header
      title="Shared diary"
      description="Coordinate bookings and see engagements on the day they took place."
    >
      <EntryPoints />
    </Header>
  );
  if (!configured())
    return (
      <>
        {header}
        <Setup>{null}</Setup>
      </>
    );
  const refs = await references();
  const current = today();
  const day = validDay(q.date) ?? current;
  const view = q.view === "week" || q.view === "month" ? q.view : "list";
  const month = day.slice(0, 7);
  const monthStart = month + "-01";
  const weekOffset = (d: string) =>
    (new Date(d + "T12:00:00Z").getUTCDay() + 6) % 7;
  const first =
    view === "week"
      ? dateShift(day, -weekOffset(day))
      : view === "month"
        ? dateShift(monthStart, -weekOffset(monthStart))
        : monthStart;
  const end =
    view === "week"
      ? dateShift(first, 7)
      : view === "month"
        ? dateShift(first, 42)
        : monthShift(month, 1) + "-01";
  const startUTC = localTime(first + "T00:00", timezone()),
    endUTC = localTime(end + "T00:00", timezone());
  const data = await db()
    .from("engagements")
    .select(engagementSelect)
    .or(
      "and(actual_start.gte." +
        startUTC +
        ",actual_start.lt." +
        endUTC +
        "),and(planned_start.gte." +
        startUTC +
        ",planned_start.lt." +
        endUTC +
        ")",
    );
  const manager =
    q.scope === "own"
      ? (await selectedManager(refs.managers))?.id
      : filterId(q.manager);
  const records = rows<Engagement[]>(data)
    .filter((e) => {
      const when = occurrence(e);
      const discipline = refs.managers.find(
        (m) => m.id === e.lead_manager_id,
      )?.discipline_id;
      return (
        when &&
        new Date(when) >= new Date(startUTC) &&
        new Date(when) < new Date(endUTC) &&
        (!manager ||
          e.lead_manager_id === manager ||
          e.engagement_participants?.some((p) => p.manager_id === manager)) &&
        (!filterId(q.discipline) || discipline === q.discipline) &&
        (!filterId(q.area) || e.area_id === q.area) &&
        (!filterId(q.group) || e.group_id === q.group) &&
        (!q.status || e.status === q.status) &&
        (!q.origin || e.engagement_origin === q.origin)
      );
    })
    .sort((a, b) => String(occurrence(a)).localeCompare(String(occurrence(b))));
  const prev =
    view === "week" ? dateShift(day, -7) : monthShift(month, -1) + "-01";
  const next =
    view === "week" ? dateShift(day, 7) : monthShift(month, 1) + "-01";
  const list = records.length ? (
    records.map((e) => <EventRow key={e.id} record={e} refs={refs} />)
  ) : (
    <Empty>No engagements match this period and filters.</Empty>
  );
  return (
    <>
      {header}
      <div className="stack">
        <Card>
          <form className="filters">
            <input type="hidden" name="view" value={view} />
            <Input label="Date" name="date" type="date" defaultValue={day} />
            <Select
              label="Show"
              name="scope"
              options={[
                { id: "all", name: "All engagements" },
                { id: "own", name: "My engagements" },
              ]}
              placeholder={null}
              defaultValue={q.scope ?? "all"}
            />
            <Select
              label="Manager"
              name="manager"
              options={refs.managers}
              defaultValue={q.manager ?? ""}
            />
            <Select
              label="Discipline"
              name="discipline"
              options={refs.disciplines}
              defaultValue={q.discipline ?? ""}
            />
            <Select
              label="Area"
              name="area"
              options={refs.items.filter((r) => r.kind === "area")}
              defaultValue={q.area ?? ""}
            />
            <Select
              label="Work group"
              name="group"
              options={refs.items.filter((r) => r.kind === "group")}
              defaultValue={q.group ?? ""}
            />
            <Select
              label="Status"
              name="status"
              options={options([
                "planned",
                "in_progress",
                "completed",
                "cancelled",
              ])}
              defaultValue={q.status ?? ""}
            />
            <Select
              label="Origin"
              name="origin"
              options={options(["planned", "unplanned"])}
              defaultValue={q.origin ?? ""}
            />
            <Button>Apply filters</Button>
          </form>
        </Card>
        <Card className="stack">
          <div className="section-heading">
            <h2>
              {view === "week"
                ? "Week of " + showTime(startUTC, timezone(), "d MMM yyyy")
                : monthName(month)}
            </h2>
            <div className="toolbar">
              {["list", "week", "month"].map((v) => (
                <Button
                  key={v}
                  variant={v === view ? "primary" : "outline"}
                  asChild
                >
                  <Link
                    href={url("/diary", q, { view: v })}
                    aria-current={v === view ? "true" : undefined}
                  >
                    {statusLabel(v)}
                  </Link>
                </Button>
              ))}
            </div>
          </div>
          <div className="toolbar">
            {[
              ["Previous", prev],
              ["Today", current],
              ["Next", next],
            ].map(([label, date]) => (
              <Button key={label} variant="outline" asChild>
                <Link href={url("/diary", q, { date })}>{label}</Link>
              </Button>
            ))}
          </div>
          {view === "list" ? (
            <div>{list}</div>
          ) : (
            <>
              <div className="calendar" aria-label={view + " calendar"}>
                {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((w) => (
                  <div className="calendar-label" key={w}>
                    {w}
                  </div>
                ))}
                {Array.from({ length: view === "week" ? 7 : 42 }, (_, i) =>
                  dateShift(first, i),
                ).map((d) => (
                  <div
                    key={d}
                    className={
                      "calendar-cell " +
                      (d.slice(0, 7) !== month ? "outside" : "")
                    }
                  >
                    <time dateTime={d}>
                      {Number(d.slice(-2))}
                      {d === current ? " · today" : ""}
                    </time>
                    {records
                      .filter(
                        (e) => localDate(occurrence(e)!, timezone()) === d,
                      )
                      .map((e) => (
                        <Link
                          className="calendar-link"
                          href={"/engagements/" + e.id}
                          key={e.id}
                        >
                          {e.engagement_origin === "planned" ? (
                            <CalendarDays size={12} />
                          ) : (
                            <MessageCircle size={12} />
                          )}{" "}
                          {showTime(occurrence(e), timezone(), "HH:mm")}{" "}
                          {e.title}
                          <br />
                          {nameOf(refs.managers, e.lead_manager_id)} ·{" "}
                          {nameOf(refs.items, e.area_id, "Area unassigned")}
                        </Link>
                      ))}
                  </div>
                ))}
              </div>
              <div className="calendar-fallback">{list}</div>
            </>
          )}
        </Card>
      </div>
    </>
  );
}
