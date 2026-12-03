"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { BookOpen, Plus } from "lucide-react";
import { checkOverlap, saveEngagement } from "@/app/actions";
import {
  engagementTransitions,
  localInput,
  observationTypes,
  purposes,
  statusLabel,
} from "@/lib/domain";
import type { Engagement, Observation, Origin, References } from "@/lib/types";
import { Area, Button, Card, Input, Select } from "./ui";
import { Mutation } from "./mutation";

const options = (values: readonly string[]) =>
  values.map((id) => ({ id, name: statusLabel(id) }));
function Guidance({
  slug,
  children,
}: {
  slug: string;
  children: React.ReactNode;
}) {
  return (
    <p className="field-guide">
      <BookOpen size={15} />
      {children}{" "}
      <a
        href={"/guide/" + slug}
        className="text-link"
        target="_blank"
        rel="noreferrer"
      >
        Field guide <span className="sr-only">(opens in a new tab)</span>
      </a>
    </p>
  );
}
function NoteForm({
  note,
  index,
  remove,
  refs,
}: {
  note?: Observation;
  index: number;
  remove?: () => void;
  refs: References;
}) {
  const [urgency, setUrgency] = useState(note?.urgency ?? "routine");
  const [escalation, setEscalation] = useState(note?.escalation_note ?? "");
  const n = (key: string) => "note_" + index + "_" + key;
  return (
    <fieldset className="note form-grid">
      <legend>Observation {index + 1}</legend>
      <input type="hidden" name={n("id")} value={note?.id ?? ""} />
      <Select
        label="Observation type"
        name={n("type")}
        options={options(observationTypes)}
        defaultValue={note?.type ?? "neutral learning"}
        placeholder={null}
      />
      <Select
        label="Theme"
        name={n("theme_id")}
        options={refs.items.filter(
          (r) => r.kind === "theme" && (r.active || r.id === note?.theme_id),
        )}
        defaultValue={note?.theme_id ?? ""}
        placeholder="Unassigned"
      />
      <Area
        label="Observed facts or reported experience"
        required
        name={n("facts")}
        defaultValue={note?.facts ?? ""}
      />
      <Area
        label="Context"
        name={n("context")}
        defaultValue={note?.context ?? ""}
      />
      <Area
        label="Interpretation or hypothesis"
        name={n("interpretation")}
        defaultValue={note?.interpretation ?? ""}
      />
      <Area
        label="Immediate response"
        name={n("response")}
        defaultValue={note?.response ?? ""}
      />
      <Select
        label="Urgency"
        name={n("urgency")}
        options={options(["routine", "prompt", "immediate"])}
        value={urgency}
        onChange={(e) => setUrgency(e.target.value as Observation["urgency"])}
        placeholder={null}
      />
      <Input
        label="Escalation reference"
        name={n("escalation_reference")}
        defaultValue={note?.escalation_reference ?? ""}
      />
      {urgency === "immediate" && (
        <p
          className={
            "full notice " + (escalation.trim() ? "attention" : "danger")
          }
          role="status"
        >
          Follow site escalation procedures immediately.{" "}
          {escalation.trim()
            ? "Check that your note records what happened."
            : "Escalation is unresolved until you document what happened or why it was inapplicable."}
        </p>
      )}
      <Area
        label="Escalation confirmation or rationale"
        name={n("escalation_note")}
        value={escalation}
        onChange={(e) => setEscalation(e.target.value)}
      />
      {remove && (
        <div>
          <Button variant="outline" type="button" onClick={remove}>
            Remove unsaved observation
          </Button>
        </div>
      )}
    </fieldset>
  );
}
export function EngagementForm({
  record,
  refs,
  related,
  initialOrigin,
  manager,
  tz,
  localNow,
}: {
  record?: Engagement;
  refs: References;
  related: Engagement[];
  initialOrigin: Origin;
  manager: string;
  tz: string;
  localNow: string;
}) {
  const router = useRouter();
  const formRef = useRef<HTMLDivElement>(null);
  const serial = useRef(0);
  const [origin, setOrigin] = useState<Origin>(
    record?.engagement_origin ?? initialOrigin,
  );
  const [newNotes, setNewNotes] = useState<number[]>([]);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [checking, setChecking] = useState(false);
  const [baseStatus, setBaseStatus] = useState(record?.status);
  const savedNotes = record?.observations ?? [];
  const choices = baseStatus
    ? engagementTransitions[baseStatus]
    : origin === "planned"
      ? ["planned", "in_progress", "completed"]
      : ["in_progress", "completed"];
  const statuses = choices.filter(
    (s) => s !== "planned" || origin === "planned",
  );
  const choiceKey = origin + "-" + baseStatus;
  const managerOptions = refs.managers.filter(
    (m) =>
      m.active ||
      record?.lead_manager_id === m.id ||
      record?.engagement_participants?.some((p) => p.manager_id === m.id),
  );
  async function verify() {
    const form = formRef.current?.querySelector("form");
    if (!form) return;
    const f = new FormData(form);
    setChecking(true);
    try {
      setWarnings(
        await checkOverlap(
          String(f.get("planned_start") ?? ""),
          String(f.get("planned_end") ?? ""),
          [
            String(f.get("lead_manager_id") ?? ""),
            ...f.getAll("participants").map(String),
          ],
          String(f.get("group_id") ?? ""),
          String(f.get("area_id") ?? ""),
          record?.id,
        ),
      );
    } finally {
      setChecking(false);
    }
  }
  return (
    <div ref={formRef}>
      <Mutation
        save={saveEngagement}
        className="stack"
        confirm={(f) =>
          f.get("status") === "cancelled"
            ? "Cancel this engagement?"
            : baseStatus === "completed" && f.get("status") === "in_progress"
              ? "Reopen this engagement and withdraw it from shared learning?"
              : undefined
        }
        onSaved={(r) => {
          setNewNotes([]);
          setWarnings([]);
          if (!record && r.id) router.push("/engagements/" + r.id);
          else {
            const form = formRef.current?.querySelector("form");
            if (form)
              setBaseStatus(
                new FormData(form).get("status") as Engagement["status"],
              );
          }
          router.refresh();
        }}
      >
        {(pending) => (
          <>
            <input name="id" type="hidden" value={record?.id ?? ""} />
            <input
              name="version"
              type="hidden"
              value={record?.updated_at ?? ""}
            />
            <input
              name="note_count"
              type="hidden"
              value={savedNotes.length + newNotes.length}
            />
            <Card className="stack">
              <h2>Purpose and participants</h2>
              <div className="form-grid">
                <Input
                  className="full"
                  label="Engagement title"
                  name="title"
                  maxLength={180}
                  required
                  defaultValue={record?.title ?? ""}
                />
                <Select
                  label="Engagement origin"
                  name="engagement_origin"
                  value={origin}
                  onChange={(e) => {
                    const value = e.target.value as Origin;
                    setOrigin(value);
                    const actual = formRef.current?.querySelector<HTMLInputElement>('input[name="actual_start"]');
                    if (value === "unplanned" && !record && actual && !actual.value)
                      actual.value = localNow;
                    setWarnings([]);
                  }}
                  options={options(["planned", "unplanned"])}
                  placeholder={null}
                />
                <Select
                  label="Host notified"
                  name="host_notified"
                  options={[
                    { id: "yes", name: "Yes — announced" },
                    { id: "no", name: "No — unannounced" },
                  ]}
                  placeholder="Unknown"
                  defaultValue={
                    record?.host_notified == null
                      ? ""
                      : record.host_notified
                        ? "yes"
                        : "no"
                  }
                />
                <Select
                  label="Lead manager"
                  name="lead_manager_id"
                  options={managerOptions}
                  defaultValue={record?.lead_manager_id ?? manager}
                  placeholder="Select a manager"
                  required
                />
                <details>
                  <summary>Co-managers</summary>
                  {managerOptions.map((m) => (
                    <label className="check" key={m.id}>
                      <input
                        type="checkbox"
                        name="participants"
                        value={m.id}
                        defaultChecked={record?.engagement_participants?.some(
                          (p) => p.manager_id === m.id,
                        )}
                      />
                      {m.name}
                    </label>
                  ))}
                </details>
                <fieldset className="full">
                  <legend className="field">
                    Purpose · choose one or more
                  </legend>
                  <div className="form-grid three">
                    {purposes.map((p) => (
                      <label className="check" key={p}>
                        <input
                          type="checkbox"
                          name="purposes"
                          value={p}
                          defaultChecked={record?.purposes.includes(p)}
                        />
                        {p}
                      </label>
                    ))}
                  </div>
                </fieldset>
              </div>
            </Card>
            <Card className="stack">
              <h2>Where and when</h2>
              <p>Choose at least one target. All times use {tz}.</p>
              <div className="form-grid">
                {(["group", "area", "process"] as const).map((kind) => (
                  <Select
                    key={kind}
                    label={kind === "group" ? "Work group" : statusLabel(kind)}
                    name={kind + "_id"}
                    options={refs.items.filter(
                      (r) =>
                        r.kind === kind &&
                        (r.active || r.id === record?.[`${kind}_id`]),
                    )}
                    placeholder="Unassigned"
                    defaultValue={record?.[`${kind}_id`] ?? ""}
                  />
                ))}
                <Input
                  label="Activity"
                  name="activity"
                  defaultValue={record?.activity ?? ""}
                />
                <div className="form-grid full" hidden={origin === "unplanned"}>
                  <Input
                    label="Planned start"
                    name="planned_start"
                    type="datetime-local"
                    defaultValue={localInput(record?.planned_start, tz)}
                    disabled={origin === "unplanned"}
                    required={origin === "planned"}
                  />
                  <Input
                    label="Planned end"
                    name="planned_end"
                    type="datetime-local"
                    defaultValue={localInput(record?.planned_end, tz)}
                    disabled={origin === "unplanned"}
                    required={origin === "planned"}
                  />
                  <div className="full toolbar">
                    <Button
                      type="button"
                      variant="outline"
                      disabled={checking}
                      onClick={verify}
                    >
                      {checking
                        ? "Checking…"
                        : "Check for overlapping bookings"}
                    </Button>
                    <label className="check">
                      <input type="checkbox" name="overlap_ack" />
                      Allow intentional overlap
                    </label>
                  </div>
                  {warnings.length > 0 && (
                    <p className="full notice attention" role="status">
                      Overlapping bookings for a manager, group or area:{" "}
                      {warnings.join(", ")}.
                    </p>
                  )}
                </div>
              </div>
              <Guidance slug="prepare">
                What is my purpose? What previous learning matters? Is this a
                suitable time and place?
              </Guidance>
              <div className="form-grid">
                <Area
                  label="Preparation notes"
                  name="preparation"
                  defaultValue={record?.preparation ?? ""}
                />
                <Area
                  label="Expected standards"
                  name="expectations"
                  defaultValue={record?.expectations ?? ""}
                />
                <Select
                  label="Prior engagement"
                  name="prior_engagement_id"
                  options={related.map((e) => ({ id: e.id, name: e.title }))}
                  placeholder="No link"
                  defaultValue={record?.prior_engagement_id ?? ""}
                />
              </div>
            </Card>
            <Card className="stack">
              <h2>Interaction and outcomes</h2>
              <Guidance
                slug={origin === "unplanned" ? "spontaneous" : "listen"}
              >
                What is going well? What makes reliable work difficult? What can
                leadership do to help?
              </Guidance>
              <div className="form-grid">
                <Input
                  label="Actual start"
                  name="actual_start"
                  type="datetime-local"
                  defaultValue={localInput(record?.actual_start,tz) || (!record && initialOrigin === "unplanned" ? localNow : "")}
                  required={origin === "unplanned"}
                />
                <Input
                  label="Actual end"
                  name="actual_end"
                  type="datetime-local"
                  defaultValue={localInput(record?.actual_end, tz)}
                />
                <label className="check full">
                  <input
                    type="checkbox"
                    name="actual_time_approximate"
                    defaultChecked={record?.actual_time_approximate}
                  />
                  Actual time is approximate
                </label>
                <Area
                  label="Factual description"
                  name="description"
                  defaultValue={record?.description ?? ""}
                />
                <Area
                  label="Outcomes"
                  name="outcomes"
                  defaultValue={record?.outcomes ?? ""}
                />
                <Area
                  label="Workforce feedback"
                  name="workforce_feedback"
                  defaultValue={record?.workforce_feedback ?? ""}
                />
                <Area
                  label="Immediate intervention or escalation"
                  name="intervention"
                  defaultValue={record?.intervention ?? ""}
                />
              </div>
            </Card>
            <Card className="stack">
              <h2>Observations and reflection</h2>
              <Guidance slug="observe">
                What did I directly see or hear? What am I inferring?
              </Guidance>
              {savedNotes.map((note, i) => (
                <NoteForm key={note.id} note={note} index={i} refs={refs} />
              ))}
              {newNotes.map((key, i) => (
                <NoteForm
                  key={"new" + key}
                  index={savedNotes.length + i}
                  refs={refs}
                  remove={() =>
                    setNewNotes((previous) => previous.filter((k) => k !== key))
                  }
                />
              ))}
              <div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    const key = serial.current++;
                    setNewNotes((old) => [...old, key]);
                  }}
                >
                  <Plus size={17} />
                  Add observation
                </Button>
              </div>
              <Guidance slug="reflect">
                What surprised me? What did I learn about my leadership? What
                should change?
              </Guidance>
              <div className="form-grid">
                <Area
                  label="Reflection"
                  name="reflection"
                  defaultValue={record?.reflection ?? ""}
                />
                <Area
                  label="Recommendations"
                  name="recommendations"
                  defaultValue={record?.recommendations ?? ""}
                />
                <Area
                  label="No further action rationale"
                  name="no_action_reason"
                  defaultValue={record?.no_action_reason ?? ""}
                />
              </div>
            </Card>
            <Card className="stack">
              <h2>Save and share</h2>
              <p>
                Completion shares the engagement with colleagues. Drafts remain
                available in the shared diary.
              </p>
              <div className="form-grid">
                <Select
                  key={choiceKey}
                  label="Save as"
                  name="status"
                  options={options(statuses)}
                  defaultValue={
                    statuses.includes(baseStatus ?? "")
                      ? baseStatus
                      : statuses[0]
                  }
                  placeholder={null}
                />
                <Input
                  label="Reason for origin correction, reopening or completed edit"
                  name="change_reason"
                />
                <Area
                  label="Cancellation reason"
                  name="cancel_reason"
                  defaultValue={record?.cancel_reason ?? ""}
                />
              </div>
              <div className="toolbar">
                <Button disabled={pending}>
                  {pending ? "Saving…" : "Save engagement"}
                </Button>
                <Button variant="outline" asChild>
                  <Link href="/diary">Back to diary</Link>
                </Button>
              </div>
            </Card>
          </>
        )}
      </Mutation>
    </div>
  );
}
