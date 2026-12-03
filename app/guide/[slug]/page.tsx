import Link from "next/link";
import { notFound } from "next/navigation";
import { Card, Header } from "@/components/ui";
import { guideVersion, reviewDate, topics } from "@/lib/guide";
export default async function GuideTopic({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params,
    t = topics.find((topic) => topic.slug === slug);
  if (!t) notFound();
  return (
    <div className="guide-body stack">
      <Link href="/guide" className="text-link no-print">
        Back to Field guide
      </Link>
      <Header title={t.title} description={t.summary} />
      <Card className="stack">
        <p>
          Version {guideVersion} · Review date {reviewDate}. Generic guidance
          requires local approval before operational use.
        </p>
        <section>
          <h2>In practice</h2>
          {t.guidance.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </section>
        <details open>
          <summary>Questions to ask</summary>
          <ul>
            {t.questions.map((question) => (
              <li key={question}>{question}</li>
            ))}
          </ul>
        </details>
        <details open>
          <summary>Example scenario</summary>
          <p>{t.scenario}</p>
        </details>
        <details open>
          <summary>Pitfalls to avoid</summary>
          <ul>
            {t.pitfalls.map((pitfall) => (
              <li key={pitfall}>{pitfall}</li>
            ))}
          </ul>
        </details>
        <div className="no-print">
          <h2>Related topics</h2>
          <ul>
            {t.related.map((id) => (
              <li key={id}>
                <Link className="text-link" href={"/guide/" + id}>
                  {topics.find((topic) => topic.slug === id)?.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Card>
    </div>
  );
}
