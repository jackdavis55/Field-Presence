import Link from "next/link";
import { Button, Card, Empty, Header } from "@/components/ui";
import { Setup, Status, url } from "@/components/shared";
import { configured, db, nameOf, references, rows, today } from "@/lib/db";
import { statusLabel } from "@/lib/domain";
import type { FollowUp, Query } from "@/lib/types";
export default async function FollowUps({
  searchParams,
}: {
  searchParams: Promise<Query>;
}) {
  const q = await searchParams;
  const header = (
    <Header
      title="Follow-ups"
      description="Track commitments, external referrals and feedback to the originating group."
    />
  );
  if (!configured())
    return (
      <>
        {header}
        <Setup>{null}</Setup>
      </>
    );
  const page = Math.max(1, Math.min(10000, Math.floor(Number(q.page) || 1))),
    offset = (page - 1) * 25;
  const base = db()
    .from("follow_ups")
    .select("*,engagements(title)")
    .order("due_date")
    .order("id")
    .range(offset, offset + 25);
  if (q.status === "closed") base.eq("status", "closed");
  if (q.status === "open" || q.status === "overdue")
    base.neq("status", "closed");
  if (q.status === "overdue") base.lt("due_date", today());
  const [refs, result] = await Promise.all([references(), base]);
  const records = rows<FollowUp[]>(result);
  return (
    <>
      {header}
      <Card className="stack">
        <div className="toolbar">
          {["all", "open", "overdue", "closed"].map((s) => (
            <Button
              key={s}
              asChild
              variant={(q.status ?? "all") === s ? "primary" : "outline"}
            >
              <Link
                href={url("/follow-ups", {}, s === "all" ? {} : { status: s })}
              >
                {statusLabel(s)}
              </Link>
            </Button>
          ))}
        </div>
        {records.length ? (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  {[
                    "Action and source",
                    "Owner",
                    "Due date",
                    "Status",
                    "Route and reference",
                    "Feedback",
                    "Verification",
                  ].map((h) => (
                    <th key={h} scope="col">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {records.slice(0, 25).map((f) => (
                  <tr key={f.id}>
                    <td>
                      <Link className="text-link" href={"/follow-ups/" + f.id}>
                        {f.description}
                      </Link>
                      <br />
                      <Link href={"/engagements/" + f.engagement_id}>
                        {f.engagements?.title ?? "Open engagement"}
                      </Link>
                    </td>
                    <td>{nameOf(refs.managers, f.owner_id)}</td>
                    <td>
                      {f.due_date}
                      {f.status !== "closed" && f.due_date < today() && (
                        <>
                          <br />
                          <strong>Overdue</strong>
                        </>
                      )}
                    </td>
                    <td>
                      <Status value={f.status} />
                    </td>
                    <td>
                      {statusLabel(f.route)}
                      {f.external_reference && (
                        <>
                          <br />
                          {f.external_system} · {f.external_reference}
                        </>
                      )}
                    </td>
                    <td>{f.feedback ?? "—"}</td>
                    <td>{f.verification ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty>
            No follow-ups match this filter. Create a follow-up from an
            engagement.
          </Empty>
        )}
        <div className="toolbar">
          {page > 1 && (
            <Button variant="outline" asChild>
              <Link href={url("/follow-ups", q, { page: String(page - 1) })}>
                Previous page
              </Link>
            </Button>
          )}
          {records.length > 25 && (
            <Button variant="outline" asChild>
              <Link href={url("/follow-ups", q, { page: String(page + 1) })}>
                Next page
              </Link>
            </Button>
          )}
        </div>
      </Card>
    </>
  );
}
