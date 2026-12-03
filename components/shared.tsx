import Link from "next/link";
import {
  CalendarPlus,
  MessageSquarePlus,
  CalendarDays,
  MessageCircle,
} from "lucide-react";
import { Button, Card } from "./ui";
import { configured, nameOf, timezone } from "@/lib/db";
import { occurrence, showTime, statusLabel } from "@/lib/domain";
import type { Engagement, References, Query } from "@/lib/types";
export function Setup({ children }: { children: React.ReactNode }) {
  if (configured()) return children;
  return (
    <Card>
      <h2>Connect local Supabase</h2>
      <p>
        Start Supabase, apply the migration and seed, then set SUPABASE_URL and
        SUPABASE_SERVICE_ROLE_KEY in .env.local. Restart Next.js to load the
        configuration.
      </p>
    </Card>
  );
}
export function EntryPoints() {
  return (
    <div className="entry-points">
      <Button asChild>
        <Link href="/engagements/new?origin=planned">
          <CalendarPlus size={19} />
          Plan an engagement
        </Link>
      </Button>
      <Button asChild>
        <Link href="/engagements/new?origin=unplanned">
          <MessageSquarePlus size={19} />
          Log an unplanned engagement
        </Link>
      </Button>
    </div>
  );
}
export function OriginBadge({ origin }: { origin: string }) {
  const Icon = origin === "planned" ? CalendarDays : MessageCircle;
  return (
    <span className={"pill " + origin}>
      <Icon size={13} />
      {statusLabel(origin)}
    </span>
  );
}
export function Status({ value }: { value: string }) {
  return <span className={"pill state-" + value}>{statusLabel(value)}</span>;
}
export function EventRow({
  record,
  refs,
}: {
  record: Engagement;
  refs: References;
}) {
  const date = occurrence(record);
  return (
    <Link className="event-row" href={"/engagements/" + record.id}>
      <span className="date-tile">
        <strong>{showTime(date, timezone(), "dd")}</strong>
        <span>{showTime(date, timezone(), "MMM")}</span>
      </span>
      <span className="event-title">
        <strong>{record.title}</strong>
        <small>
          {nameOf(refs.managers, record.lead_manager_id)} ·{" "}
          {nameOf(refs.items, record.area_id, "Area unassigned")}
        </small>
        <small>
          {record.status === "completed" ||
          record.engagement_origin === "unplanned"
            ? "Actual"
            : "Planned"}{" "}
          {record.actual_time_approximate ? "approximately " : ""}
          {showTime(date, timezone(), "HH:mm")}
        </small>
      </span>
      <span className="row-badges">
        <OriginBadge origin={record.engagement_origin} />
        {record.status !== "planned" && <Status value={record.status} />}
      </span>
    </Link>
  );
}
export function url(path: string, query: Query, changes: Query = {}) {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries({ ...query, ...changes }))
    if (v) params.set(k, v);
  return path + (params.size ? "?" + params : "");
}
