"use client";
import { saveReference, saveTarget } from "@/app/actions";
import { statusLabel } from "@/lib/domain";
import type { Kind, Lookup, Manager, Reference, Target } from "@/lib/types";
import { Mutation, SaveButton } from "./mutation";
import { Area, Input, Select } from "./ui";
export function ReferenceForm({
  table,
  record,
  disciplines,
  kind,
}: {
  table: string;
  record?: Lookup | Manager | Reference;
  disciplines: Lookup[];
  kind?: Kind;
}) {
  return (
    <Mutation className="stack" save={saveReference}>
      {(pending) => (
        <>
          <input type="hidden" name="table" value={table} />
          <input type="hidden" name="id" value={record?.id ?? ""} />
          <input
            type="hidden"
            name="version"
            value={record?.updated_at ?? ""}
          />
          {kind && <input type="hidden" name="kind" value={kind} />}
          <Input
            label="Name"
            name="name"
            maxLength={150}
            required
            defaultValue={record?.name ?? ""}
          />
          {table === "managers" && (
            <Select
              label="Discipline"
              name="discipline_id"
              required
              options={disciplines}
              placeholder="Choose discipline"
              defaultValue={
                record && "discipline_id" in record ? record.discipline_id : ""
              }
            />
          )}
          <label className="check">
            <input
              type="checkbox"
              name="active"
              defaultChecked={record?.active ?? true}
            />
            Active
          </label>
          <div>
            <SaveButton
              pending={pending}
              label={
                record
                  ? "Save " + record.name
                  : "Add " +
                    statusLabel(
                      kind ?? (table === "managers" ? "manager" : "discipline"),
                    ).toLowerCase()
              }
            />
          </div>
        </>
      )}
    </Mutation>
  );
}
export function TargetForm({
  group,
  month,
  target,
}: {
  group: Reference;
  month: string;
  target?: Target;
}) {
  return (
    <Mutation className="stack" save={saveTarget}>
      {(pending) => (
        <>
          <input type="hidden" name="group" value={group.id} />
          <input type="hidden" name="month" value={month + "-01"} />
          <input
            type="hidden"
            name="version"
            value={target?.updated_at ?? ""}
          />
          <Input
            label="Healthy engagement count"
            name="count"
            type="number"
            required
            min={0}
            max={2147483647}
            step={1}
            defaultValue={target?.healthy_count ?? ""}
          />
          <Area
            label="Rationale"
            name="reason"
            defaultValue={target?.rationale ?? ""}
            required
          />
          <div>
            <SaveButton
              pending={pending}
              label={"Save " + group.name + " reference"}
            />
          </div>
        </>
      )}
    </Mutation>
  );
}
export function CopyTargets({ month }: { month: string }) {
  return (
    <Mutation
      save={saveTarget}
      className="stack"
      confirm={() =>
        "Copy the previous month’s targets into missing entries for this month?"
      }
    >
      {(pending) => (
        <>
          <input type="hidden" name="month" value={month + "-01"} />
          <input type="hidden" name="mode" value="copy" />
          <div>
            <SaveButton
              pending={pending}
              label="Copy prior month into missing entries"
            />
          </div>
        </>
      )}
    </Mutation>
  );
}
