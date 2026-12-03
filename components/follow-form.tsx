"use client";
import { useRouter } from "next/navigation";
import { saveFollowUp } from "@/app/actions";
import { followUpTransitions, routes, statusLabel } from "@/lib/domain";
import type { Engagement, FollowUp, Manager } from "@/lib/types";
import { Mutation, SaveButton } from "./mutation";
import { Area, Card, Input, Select } from "./ui";
const options = (values: readonly string[]) =>
  values.map((id) => ({ id, name: statusLabel(id) }));
export function FollowForm({
  record,
  source,
  managers,
  manager,
  day,
  observation,
}: {
  record?: FollowUp;
  source: Engagement;
  managers: Manager[];
  manager: string;
  day: string;
  observation?: string;
}) {
  const router = useRouter();
  const notes = (source.observations ?? []).map((n) => ({
    id: n.id,
    name: statusLabel(n.type) + " · " + n.facts.slice(0, 80),
  }));
  return (
    <Mutation
      save={saveFollowUp}
      onSaved={(r) => {
        if (!record) router.push("/follow-ups/" + r.id);
        router.refresh();
      }}
      confirm={(f) =>
        f.get("status") === "closed" && record?.status !== "closed"
          ? "Close this follow-up with the recorded evidence?"
          : undefined
      }
      className="stack"
    >
      {(pending) => (
        <Card className="stack">
          <h2>Action and ownership</h2>
          <p className="notice">
            Record a referral after making it in the relevant management system.
            Formal verification and closure remain with that system.
          </p>
          <p className="field-guide">
            What did I commit to? Who owns the next step? How will the group
            hear what changed?{" "}
            <a
              className="text-link"
              target="_blank"
              rel="noreferrer"
              href="/guide/follow-through"
            >
              Field guide <span className="sr-only">(opens in a new tab)</span>
            </a>
          </p>
          <input type="hidden" name="engagement_id" value={source.id} />
          <input type="hidden" name="id" value={record?.id ?? ""} />
          <input
            type="hidden"
            name="version"
            value={record?.updated_at ?? ""}
          />
          <div className="form-grid">
            {record ? (
              <input
                type="hidden"
                name="observation_id"
                value={record.observation_id ?? ""}
              />
            ) : (
              <Select
                label="Source observation"
                name="observation_id"
                defaultValue={observation ?? ""}
                options={notes}
                placeholder="Whole engagement"
              />
            )}
            <Select
              label="Owner"
              name="owner_id"
              defaultValue={record?.owner_id ?? manager}
              options={managers.filter(
                (m) => m.active || m.id === record?.owner_id,
              )}
              required
              placeholder="Select manager"
            />
            <Input
              label="Due date"
              name="due_date"
              type="date"
              required
              defaultValue={record?.due_date ?? day}
            />
            <Select
              label="Route"
              name="route"
              defaultValue={record?.route ?? routes[0]}
              options={options(routes)}
              placeholder={null}
            />
            <Select
              label="Status"
              name="status"
              defaultValue={record?.status ?? "open"}
              options={options(
                record ? followUpTransitions[record.status] : ["open"],
              )}
              placeholder={null}
            />
            <Area
              label="Action description"
              name="description"
              required
              defaultValue={record?.description ?? ""}
            />
            <Input
              label="External system"
              name="external_system"
              defaultValue={record?.external_system ?? ""}
            />
            <Input
              label="External reference"
              name="external_reference"
              defaultValue={record?.external_reference ?? ""}
            />
            <Area
              label="Closure outcome"
              name="outcome"
              defaultValue={record?.outcome ?? ""}
            />
            <Area
              label="Verification note"
              name="verification"
              defaultValue={record?.verification ?? ""}
            />
            <Area
              label="Feedback to originating group or rationale"
              name="feedback"
              defaultValue={record?.feedback ?? ""}
            />
            <Input label="Reopening reason" name="change_reason" />
          </div>
          <div>
            <SaveButton pending={pending} label="Save follow-up" />
          </div>
        </Card>
      )}
    </Mutation>
  );
}
