import Link from "next/link";
import {
  CalendarDays,
  MessageCircle,
  PenLine,
  BookOpenCheck,
  ListChecks,
} from "lucide-react";
import { RadarCard } from "@/components/charts";
import { EntryPoints, EventRow, Setup } from "@/components/shared";
import { Card, Empty } from "@/components/ui";
import { getCoverage } from "@/lib/coverage";
import { configured, db, references, rows } from "@/lib/db";
import type { Engagement, Query } from "@/lib/types";
const flow = [
  ["Plan", CalendarDays],
  ["Engage", MessageCircle],
  ["Reflect", PenLine],
  ["Share", BookOpenCheck],
  ["Follow through", ListChecks],
] as const;
export default async function Home({
  searchParams,
}: {
  searchParams: Promise<Query>;
}) {
  const query = await searchParams;
  const hero = (
    <Card className="hero">
      <div>
        <h1>Field engagement overview</h1>
        <p>
          Make time to listen, recognise what works and understand what makes
          reliable work harder. Share what you learn and follow through on
          commitments.
        </p>
        <EntryPoints />
        <Link className="text-link" href="/guide">
          How to engage effectively
        </Link>
      </div>
      <div className="flow" aria-label="Engagement process">
        {flow.map(([label, Icon]) => (
          <span key={label}>
            <Icon />
            {label}
          </span>
        ))}
      </div>
    </Card>
  );
  if (!configured())
    return (
      <div className="stack">
        {hero}
        <Setup>{null}</Setup>
      </div>
    );
  const refs = await references();
  const [coverage, bookings, learning] = await Promise.all([
    getCoverage(
      query,
      refs.items.filter((r) => r.kind === "group"),
    ),
    db()
      .from("engagements")
      .select("*")
      .in("status", ["planned", "in_progress"])
      .gte("planned_start", new Date().toISOString())
      .order("planned_start")
      .limit(4),
    db()
      .from("engagements")
      .select("*")
      .eq("status", "completed")
      .order("actual_start", { ascending: false })
      .limit(3),
  ]);
  return (
    <div className="stack">
      {hero}
      <div className="two-columns">
        <RadarCard {...coverage} path="/" query={query} />
        <div className="stack">
          <Card>
            <div className="section-heading">
              <h2>Upcoming engagements</h2>
              <Link className="text-link small" href="/diary">
                Open diary
              </Link>
            </div>
            {rows<Engagement[]>(bookings).map((e) => (
              <EventRow key={e.id} record={e} refs={refs} />
            ))}
            {!bookings.data?.length && <Empty>No upcoming bookings.</Empty>}
          </Card>
          <Card>
            <div className="section-heading">
              <h2>Recent learning</h2>
              <Link className="text-link small" href="/learning">
                View learning
              </Link>
            </div>
            {rows<Engagement[]>(learning).map((e) => (
              <EventRow key={e.id} record={e} refs={refs} />
            ))}
            {!learning.data?.length && (
              <Empty>No completed engagements yet.</Empty>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
