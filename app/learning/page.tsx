import Link from "next/link";
import { BookOpenCheck } from "lucide-react";
import { Button, Card, Empty, Header, Input, Select } from "@/components/ui";
import { OriginBadge, Setup, url } from "@/components/shared";
import {
  configured,
  db,
  filterId,
  nameOf,
  references,
  rows,
  timezone,
} from "@/lib/db";
import {
  dateShift,
  localTime,
  observationTypes,
  showTime,
  statusLabel,
  validDay,
} from "@/lib/domain";
import type { Engagement, Observation, Query } from "@/lib/types";
export default async function Learning({
  searchParams,
}: {
  searchParams: Promise<Query>;
}) {
  const q = await searchParams;
  const header = (
    <Header
      title="Shared learning"
      description="Explore completed engagements for strengths, barriers and workforce perspectives."
    />
  );
  if (!configured())
    return (
      <>
        {header}
        <Setup>{null}</Setup>
      </>
    );
  const page = Math.max(1, Math.min(10000, Math.floor(Number(q.page) || 1)));
  const since = validDay(q.from),
    until = validDay(q.to);
  const observationType = observationTypes.find((t) => t === q.type) ?? null;
  const client = db();
  const [refs, result] = await Promise.all([
    references(),
    client.rpc("search_learning", {
      term: q.q?.trim().slice(0, 200) ?? "",
      since: since ? localTime(since + "T00:00", timezone()) : null,
      until_date: until
        ? localTime(dateShift(until, 1) + "T00:00", timezone())
        : null,
      discipline: filterId(q.discipline),
      work_group: filterId(q.group),
      area: filterId(q.area),
      origin:
        q.origin === "planned" || q.origin === "unplanned" ? q.origin : null,
      theme: filterId(q.theme),
      observation_type: observationType,
      page_number: page,
    }),
  ]);
  const records = rows<Engagement[]>(result);
  const visible = records.slice(0, 25);
  const notes = visible.length
    ? rows<Observation[]>(
        await client
          .from("observations")
          .select("*")
          .in(
            "engagement_id",
            visible.map((e) => e.id),
          ),
      )
    : [];
  const options = (values: readonly string[]) =>
    values.map((id) => ({ id, name: statusLabel(id) }));
  return (
    <>
      {header}
      <div className="stack">
        <Card>
          <form className="filters">
            <Input
              label="Search learning"
              name="q"
              type="search"
              placeholder="Search titles, observations and reflections"
              defaultValue={q.q ?? ""}
              maxLength={200}
            />
            <Input label="From" name="from" type="date" defaultValue={since} />
            <Input label="To" name="to" type="date" defaultValue={until} />
            <Select
              label="Discipline"
              options={refs.disciplines}
              name="discipline"
              defaultValue={q.discipline ?? ""}
            />
            {(["group", "area", "theme"] as const).map((k) => (
              <Select
                key={k}
                label={statusLabel(k)}
                options={refs.items.filter((r) => r.kind === k)}
                name={k}
                defaultValue={q[k] ?? ""}
              />
            ))}
            <Select
              label="Origin"
              options={options(["planned", "unplanned"])}
              name="origin"
              defaultValue={q.origin ?? ""}
            />
            <Select
              label="Observation type"
              options={options(observationTypes)}
              name="type"
              defaultValue={q.type ?? ""}
            />
            <Button>Search</Button>
            <Button asChild variant="ghost">
              <Link href="/learning">Clear filters</Link>
            </Button>
          </form>
        </Card>
        {visible.map((e) => (
          <Card key={e.id} className="stack">
            <div className="section-heading">
              <div>
                <p className="small">
                  {showTime(e.actual_start, timezone(), "d MMM yyyy")} ·{" "}
                  {nameOf(refs.items, e.group_id)}
                </p>
                <h2>
                  <Link href={"/engagements/" + e.id} className="text-link">
                    {e.title}
                  </Link>
                </h2>
              </div>
              <OriginBadge origin={e.engagement_origin} />
            </div>
            <p>{e.description}</p>
            {e.workforce_feedback && (
              <p>
                <strong>Workforce feedback</strong> · {e.workforce_feedback}
              </p>
            )}
            {notes
              .filter((n) => n.engagement_id === e.id)
              .map((n) => (
                <div key={n.id} className="notice">
                  <strong>{statusLabel(n.type)}</strong> · {n.facts}
                  {n.interpretation && (
                    <p>
                      <strong>Interpretation</strong> · {n.interpretation}
                    </p>
                  )}
                </div>
              ))}
            {e.recommendations && (
              <p>
                <strong>Recommendation</strong> · {e.recommendations}
              </p>
            )}
          </Card>
        ))}
        {!visible.length && (
          <Card>
            <BookOpenCheck size={21} />
            <Empty>No completed engagements match these filters.</Empty>
          </Card>
        )}
        <div className="toolbar">
          {page > 1 && (
            <Button variant="outline" asChild>
              <Link href={url("/learning", q, { page: String(page - 1) })}>
                Previous page
              </Link>
            </Button>
          )}
          <span className="small">Page {page}</span>
          {records.length > 25 && (
            <Button variant="outline" asChild>
              <Link href={url("/learning", q, { page: String(page + 1) })}>
                Next page
              </Link>
            </Button>
          )}
        </div>
      </div>
    </>
  );
}
