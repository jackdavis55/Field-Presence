import Link from "next/link";
import { BookOpen } from "lucide-react";
import { Button, Card, Empty, Header, Input, Select } from "@/components/ui";
import { evidence, guideVersion, reviewDate, topics } from "@/lib/guide";
import type { Query } from "@/lib/types";
export default async function Guide({
  searchParams,
}: {
  searchParams: Promise<Query>;
}) {
  const q = await searchParams;
  const term = q.q?.trim().toLowerCase() ?? "";
  const results = topics.filter(
    (t) =>
      (!q.category || t.category === q.category) &&
      (!term || Object.values(t).flat().join(" ").toLowerCase().includes(term)),
  );
  return (
    <>
      <Header
        title="Manager’s Field Guide"
        description="Practical guidance for preparing, listening, reflecting and following through."
      />
      <div className="stack">
        <Card>
          <p>
            Version {guideVersion} · Review date {reviewDate}. Generic guidance
            requires local approval before operational use.
          </p>
        </Card>
        <Card className="no-print">
          <form className="filters">
            <Input
              label="Search the guide"
              name="q"
              type="search"
              defaultValue={q.q ?? ""}
              placeholder="Try evidence, feedback or coaching"
            />
            <Select
              label="Topic area"
              name="category"
              defaultValue={q.category ?? ""}
              options={[...new Set(topics.map((t) => t.category))].map(
                (id) => ({ id, name: id }),
              )}
            />
            <Button>Search</Button>
          </form>
        </Card>
        <div className="guide-grid">
          {results.map((t) => (
            <Link key={t.slug} href={"/guide/" + t.slug} className="card">
              <BookOpen size={19} />
              <h2>{t.title}</h2>
              <p>{t.summary}</p>
            </Link>
          ))}
        </div>
        {!results.length && (
          <Card>
            <Empty>No topics match. Try another term or category.</Empty>
          </Card>
        )}
        <Card>
          <h2>Evidence and local review</h2>
          <p>
            This locally authored practical advice draws on the following
            publications. For operational rollout, nominate a guidance owner and
            arrange periodic review with safety, operations and workforce
            representatives.
          </p>
          <ul>
            {evidence.map(([title, href]) => (
              <li key={title}>
                <a
                  className="text-link"
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                >
                  {title}
                </a>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}
