import { EngagementForm } from "@/components/engagement-form";
import { Header } from "@/components/ui";
import { Setup } from "@/components/shared";
import {
  configured,
  db,
  references,
  rows,
  selectedManager,
  timezone,
} from "@/lib/db";
import { localInput } from "@/lib/domain";
import type { Engagement, Query } from "@/lib/types";
export default async function NewEngagement({
  searchParams,
}: {
  searchParams: Promise<Query>;
}) {
  const q = await searchParams;
  const origin = q.origin === "unplanned" ? "unplanned" : "planned";
  const header = (
    <Header
      title={
        origin === "unplanned"
          ? "Log an unplanned engagement"
          : "Plan an engagement"
      }
      description="Record meaningful dialogue, learning and commitments from the field."
    />
  );
  if (!configured())
    return (
      <>
        {header}
        <Setup>{null}</Setup>
      </>
    );
  const [refs, prior] = await Promise.all([
    references(),
    db()
      .from("engagements")
      .select("id,title")
      .eq("status", "completed")
      .order("actual_start", { ascending: false })
      .limit(80),
  ]);
  return (
    <>
      {header}
      <EngagementForm
        refs={refs}
        initialOrigin={origin}
        related={rows<Engagement[]>(prior)}
        manager={(await selectedManager(refs.managers))?.id ?? ""}
        tz={timezone()}
        localNow={localInput(new Date().toISOString(), timezone())}
      />
    </>
  );
}
