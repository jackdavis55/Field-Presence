import Link from "next/link";
import {
  CopyTargets,
  ReferenceForm,
  TargetForm,
} from "@/components/settings-forms";
import { HistoryList } from "@/components/history";
import { Setup } from "@/components/shared";
import { Button, Card, Header, Input } from "@/components/ui";
import {
  configured,
  db,
  references,
  rows,
  selectedManager,
  today,
  timezone,
} from "@/lib/db";
import { monthName, statusLabel, validMonth } from "@/lib/domain";
import type { History, Kind, Lookup, Query, Target } from "@/lib/types";
export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<Query>;
}) {
  const query = await searchParams;
  const header = (
    <Header
      title="Settings"
      description="Manage demo attribution, reference lists and monthly healthy engagement levels."
    />
  );
  if (!configured())
    return (
      <>
        {header}
        <Setup>{null}</Setup>
      </>
    );
  const month = validMonth(query.month) ?? today().slice(0, 7);
  const [refs, raw] = await Promise.all([
    references(),
    db()
      .from("group_engagement_targets")
      .select("*")
      .eq("month_start", month + "-01"),
  ]);
  const targets = rows<Target[]>(raw);
  const history = targets.length
    ? rows<History[]>(
        await db()
          .from("history")
          .select(
            "id,entity_type,entity_id,actor_manager_id,event,reason,created_at",
          )
          .eq("entity_type", "target")
          .in(
            "entity_id",
            targets.map((t) => t.id),
          )
          .order("created_at", { ascending: false })
          .limit(250),
      )
    : [];
  const active = await selectedManager(refs.managers);
  const sections: {
    label: string;
    table: string;
    kind?: Kind;
    records: Lookup[];
  }[] = [
    { label: "Managers", table: "managers", records: refs.managers },
    { label: "Disciplines", table: "disciplines", records: refs.disciplines },
    ...(["group", "area", "process", "theme"] as const).map((kind) => ({
      label: kind === "process" ? "Processes" : statusLabel(kind) + "s",
      kind,
      table: "reference_items",
      records: refs.items.filter((r) => r.kind === kind),
    })),
  ];
  return (
    <>
      {header}
      <div className="stack">
        <Card>
          <h2>Demo identity</h2>
          <p>
            Changes are attributed to{" "}
            <strong>{active?.name ?? "no active manager"}</strong>. Use the
            manager selector in the header to change attribution. Anyone with
            access to this demo can edit shared records.
          </p>
          <p>
            Calendar timezone: {timezone()}. Configure FIELD_TIMEZONE in
            .env.local.
          </p>
        </Card>
        <Card className="stack">
          <div>
            <h2>Healthy engagement references</h2>
            <p>
              Monthly work-group references guide planning. Use an explicit edit
              to change a historical month.
            </p>
          </div>
          <form className="filters">
            <Input
              label="Reference month"
              name="month"
              type="month"
              defaultValue={month}
            />
            <Button>View month</Button>
            <Button variant="outline" asChild>
              <Link href="/settings">Current month</Link>
            </Button>
          </form>
          <h3>{monthName(month)}</h3>
          <CopyTargets month={month} />
          <div className="form-grid">
            {refs.items
              .filter(
                (r) =>
                  r.kind === "group" &&
                  (r.active || targets.some((t) => t.group_id === r.id)),
              )
              .map((group) => {
                const target = targets.find((t) => t.group_id === group.id);
                return (
                  <div key={group.id} className="note">
                    <h3>
                      {group.name}
                      {group.active ? "" : " · inactive"}
                    </h3>
                    <p>
                      {target
                        ? target.healthy_count + " engagements"
                        : "No reference set"}
                    </p>
                    <details>
                      <summary>Edit monthly reference</summary>
                      <TargetForm group={group} month={month} target={target} />
                    </details>
                    {target && (
                      <details>
                        <summary>Reference history</summary>
                        <HistoryList
                          history={history.filter(
                            (h) => h.entity_id === target.id,
                          )}
                          refs={refs}
                        />
                      </details>
                    )}
                  </div>
                );
              })}
          </div>
        </Card>
        <Card className="stack">
          <h2>Reference data</h2>
          <p>Deactivate entries to retain their historical links.</p>
          {sections.map((s) => (
            <details key={s.label}>
              <summary>
                {s.label} · {s.records.filter((r) => r.active).length} active
              </summary>
              <div className="form-grid">
                <div className="note">
                  <h3>Add entry</h3>
                  <ReferenceForm
                    table={s.table}
                    kind={s.kind}
                    disciplines={refs.disciplines.filter((d) => d.active)}
                  />
                </div>
                {s.records.map((record) => (
                  <details key={record.id} className="note">
                    <summary>
                      {record.name}
                      {record.active ? "" : " · inactive"}
                    </summary>
                    <ReferenceForm
                      table={s.table}
                      kind={s.kind}
                      record={record}
                      disciplines={refs.disciplines}
                    />
                  </details>
                ))}
              </div>
            </details>
          ))}
        </Card>
      </div>
    </>
  );
}
