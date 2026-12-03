import Link from "next/link";
import { notFound } from "next/navigation";
import { FollowForm } from "@/components/follow-form";
import { HistoryList } from "@/components/history";
import { Card, Header } from "@/components/ui";
import { Setup, Status } from "@/components/shared";
import {
  configured,
  db,
  engagement,
  recentHistory,
  references,
  rows,
  today,
  uuidPattern,
} from "@/lib/db";
import type { FollowUp } from "@/lib/types";
export default async function FollowDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  if (!configured()) return <Setup>{null}</Setup>;
  const { id } = await params;
  if (!uuidPattern.test(id)) notFound();
  const [data, refs, history] = await Promise.all([
    db().from("follow_ups").select("*").eq("id", id).maybeSingle(),
    references(),
    recentHistory("follow_up", id),
  ]);
  const record = rows<FollowUp | null>(data);
  if (!record) notFound();
  const source = await engagement(record.engagement_id);
  if (!source) notFound();
  return (
    <div className="stack">
      <Header title="Follow-up details" description={record.description}>
        <Status value={record.status} />
      </Header>
      <p>
        <Link href={"/engagements/" + source.id} className="text-link">
          {source.title}
        </Link>
        {record.observation_id &&
          " · " +
            (source.observations?.find((n) => n.id === record.observation_id)
              ?.facts ?? "Linked observation")}
      </p>
      <FollowForm
        key={record.updated_at}
        record={record}
        source={source}
        managers={refs.managers}
        manager={record.owner_id}
        day={today()}
      />
      <Card>
        <h2>Action history</h2>
        <HistoryList refs={refs} history={history} />
      </Card>
    </div>
  );
}
