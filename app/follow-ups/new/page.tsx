import Link from "next/link";
import { notFound } from "next/navigation";
import { FollowForm } from "@/components/follow-form";
import { Header } from "@/components/ui";
import { Setup } from "@/components/shared";
import {
  configured,
  engagement,
  filterId,
  references,
  selectedManager,
  today,
} from "@/lib/db";
import type { Query } from "@/lib/types";
export default async function NewFollowUp({
  searchParams,
}: {
  searchParams: Promise<Query>;
}) {
  if (!configured()) return <Setup>{null}</Setup>;
  const q = await searchParams,
    id = filterId(q.engagement);
  if (!id) notFound();
  const [source, refs] = await Promise.all([engagement(id), references()]);
  if (!source) notFound();
  return (
    <>
      <Header title="Add follow-up" description={source.title}>
        <Link href={"/engagements/" + id} className="text-link">
          Back to engagement
        </Link>
      </Header>
      <FollowForm
        source={source}
        managers={refs.managers}
        manager={(await selectedManager(refs.managers))?.id ?? ""}
        day={today()}
        observation={q.observation}
      />
    </>
  );
}
