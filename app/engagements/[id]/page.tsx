import { HistoryList } from "@/components/history";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EngagementForm } from "@/components/engagement-form";
import { Button, Card, Empty, Header } from "@/components/ui";
import { EventRow, OriginBadge, Setup, Status } from "@/components/shared";
import {
  configured,
  db,
  engagement,
  nameOf,
  recentHistory,
  references,
  rows,
  timezone,
  uuidPattern,
} from "@/lib/db";
import { showTime } from "@/lib/domain";
import type { Engagement, FollowUp } from "@/lib/types";
export default async function EngagementDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!configured()) return <Setup>{null}</Setup>;
  if (!uuidPattern.test(id)) notFound();
  const client = db();
  const [e, refs, history, actions, previous] = await Promise.all([
    engagement(id),
    references(),
    recentHistory("engagement", id),
    client
      .from("follow_ups")
      .select("*")
      .eq("engagement_id", id)
      .order("due_date"),
    client
      .from("engagements")
      .select("*")
      .eq("status", "completed")
      .neq("id", id)
      .order("actual_start", { ascending: false })
      .limit(100),
  ]);
  if (!e) notFound();
  const allPrior = rows<Engagement[]>(previous);
  const linked =
    e.prior_engagement_id &&
    !allPrior.some((r) => r.id === e.prior_engagement_id)
      ? await engagement(e.prior_engagement_id)
      : null;
  const related = allPrior
    .filter(
      (r) =>
        (e.group_id && r.group_id === e.group_id) ||
        (e.area_id && r.area_id === e.area_id) ||
        (e.process_id && r.process_id === e.process_id),
    )
    .slice(0, 5);
  return (
    <>
      <Header
        title={e.title}
        description={
          "Recorded " +
          showTime(e.created_at, timezone()) +
          " · " +
          nameOf(refs.managers, e.lead_manager_id)
        }
      >
        <div className="toolbar">
          <OriginBadge origin={e.engagement_origin} />
          <Status value={e.status} />
        </div>
      </Header>
      <div className="stack">
        <Card className="stack">
          <div className="form-grid">
            <div>
              <h3>Planned timing</h3>
              <p>
                {showTime(e.planned_start, timezone())} →{" "}
                {showTime(e.planned_end, timezone())}
              </p>
            </div>
            <div>
              <h3>
                Actual timing{e.actual_time_approximate ? " · approximate" : ""}
              </h3>
              <p>
                {showTime(e.actual_start, timezone())} →{" "}
                {showTime(e.actual_end, timezone())}
              </p>
            </div>
            <div>
              <h3>Target</h3>
              <p>
                {[e.group_id, e.area_id, e.process_id]
                  .filter(Boolean)
                  .map((k) => nameOf(refs.items, k))
                  .join(" · ")}{" "}
                {e.activity}
              </p>
            </div>
            <div>
              <h3>Host notification</h3>
              <p>
                {e.host_notified === null
                  ? "Unknown"
                  : e.host_notified
                    ? "Announced"
                    : "Unannounced"}
              </p>
            </div>
          </div>
          {e.completed_at && (
            <p>First published {showTime(e.completed_at, timezone())}</p>
          )}
          {e.cancel_reason && (
            <p className="notice">Cancellation reason: {e.cancel_reason}</p>
          )}
          {e.prior_engagement_id && (
            <Link
              className="text-link"
              href={"/engagements/" + e.prior_engagement_id}
            >
              Open prior engagement
            </Link>
          )}
        </Card>
        <div className="two-columns">
          <Card>
            <div className="section-heading">
              <h2>Follow-ups</h2>
              <Link
                className="text-link"
                href={"/follow-ups/new?engagement=" + id}
              >
                Add follow-up
              </Link>
            </div>
            {rows<FollowUp[]>(actions).map((f) => (
              <p key={f.id}>
                <Link className="text-link" href={"/follow-ups/" + f.id}>
                  {f.description}
                </Link>{" "}
                <Status value={f.status} />
              </p>
            ))}
            {!actions.data?.length && (
              <Empty>No follow-ups for this engagement.</Empty>
            )}
          </Card>
          <Card>
            <h2>Recent related learning</h2>
            {related.length ? (
              related.map((r) => <EventRow key={r.id} record={r} refs={refs} />)
            ) : (
              <Empty>No recent completed engagements share this target.</Empty>
            )}
          </Card>
        </div>
        {e.observations?.length ? (
          <Card>
            <h2>Recorded observations</h2>
            {e.observations.map((n) => (
              <p key={n.id}>
                <strong>{n.type}</strong> · {n.facts}{" "}
                <Link
                  className="text-link"
                  href={
                    "/follow-ups/new?engagement=" + id + "&observation=" + n.id
                  }
                >
                  Add observation follow-up
                </Link>
              </p>
            ))}
          </Card>
        ) : null}
        {e.status !== "cancelled" && (
          <EngagementForm
            key={e.updated_at}
            record={e}
            refs={refs}
            related={linked ? [linked, ...allPrior] : allPrior}
            initialOrigin={e.engagement_origin}
            manager={e.lead_manager_id}
            tz={timezone()}
            localNow=""
          />
        )}
        <Card>
          <h2>Record history</h2>
          <HistoryList history={history} refs={refs} />
        </Card>
        <Button variant="outline" asChild>
          <Link href="/diary">Back to diary</Link>
        </Button>
      </div>
    </>
  );
}
