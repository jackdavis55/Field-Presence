"use server";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  db,
  rows,
  selectedManager,
  timezone,
  filterId,
  engagementSelect,
} from "@/lib/db";
import {
  followSchema,
  idsSchema,
  mutationSchema,
  observationSchema,
  targetSchema,
  validateEngagement,
} from "@/lib/validation";
import { findOverlaps, localTime } from "@/lib/domain";
import type { Engagement, Manager } from "@/lib/types";
export type Result = { error?: string; message?: string; id?: string };
const get = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const nullable = (f: FormData, k: string) => get(f, k) || null;
const fields = (f: FormData, keys: string[]) =>
  Object.fromEntries(keys.map((k) => [k, nullable(f, k)]));
const dateFields = [
  "planned_start",
  "planned_end",
  "actual_start",
  "actual_end",
];
async function actor() {
  const current = await selectedManager(
    rows<Manager[]>(
      await db().from("managers").select("*").eq("active", true).order("name"),
    ),
  );
  if (!current) throw new Error("Add an active manager in Settings.");
  return current.id;
}
function refresh() {
  revalidatePath("/", "layout");
}
function safeMessage(err: unknown) {
  if (err instanceof z.ZodError)
    return err.issues.map((i) => i.message).join(" ");
  if (err instanceof Error) return err.message;
  if (
    typeof err === "object" &&
    err &&
    "code" in err &&
    "message" in err &&
    err.code === "P0001"
  )
    return String(err.message);
  if (typeof err === "object" && err && "code" in err && err.code === "23505")
    return "A matching record already exists or was saved by someone else. Reload and try again.";
  return "The record could not be saved. Check your entries and database connection.";
}
export async function selectIdentity(form: FormData) {
  const id = filterId(get(form, "manager"));
  if (!id) return;
  const result = await db()
    .from("managers")
    .select("id")
    .eq("id", id)
    .eq("active", true)
    .maybeSingle();
  if (!result.data) return;
  (await cookies()).set("field-manager", id, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  refresh();
}
export async function saveEngagement(form: FormData): Promise<Result> {
  try {
    const m = mutationSchema.parse({
      id: nullable(form, "id"),
      version: nullable(form, "version"),
      reason: nullable(form, "change_reason"),
    });
    const count = z.coerce
      .number()
      .int()
      .min(0)
      .max(100)
      .parse(get(form, "note_count"));
    const notes = z.array(observationSchema).parse(
      Array.from({ length: count }, (_, i) => {
        const prefix = "note_" + i + "_";
        const keys = [
          "type",
          "theme_id",
          "context",
          "facts",
          "interpretation",
          "response",
          "urgency",
          "escalation_note",
          "escalation_reference",
        ];
        return {
          id: nullable(form, prefix + "id") ?? undefined,
          ...Object.fromEntries(
            keys.map((k) => [k, nullable(form, prefix + k)]),
          ),
        };
      }),
    );
    const data = validateEngagement(
      {
        ...fields(form, [
          ...dateFields,
          "group_id",
          "area_id",
          "process_id",
          "activity",
          "preparation",
          "expectations",
          "prior_engagement_id",
          "description",
          "outcomes",
          "workforce_feedback",
          "intervention",
          "reflection",
          "recommendations",
          "no_action_reason",
          "cancel_reason",
        ]),
        title: get(form, "title"),
        lead_manager_id: get(form, "lead_manager_id"),
        status: get(form, "status"),
        engagement_origin: get(form, "engagement_origin"),
        host_notified:
          get(form, "host_notified") === "yes"
            ? true
            : get(form, "host_notified") === "no"
              ? false
              : null,
        actual_time_approximate: form.has("actual_time_approximate"),
        purposes: form.getAll("purposes"),
      },
      timezone(),
      notes,
    );
    const participants = idsSchema.parse(form.getAll("participants"));
    if (
      data.planned_start &&
      data.planned_end &&
      (data.status === "planned" || data.status === "in_progress")
    ) {
      const matches = await overlapping(
        data.planned_start,
        data.planned_end,
        [data.lead_manager_id, ...participants],
        data.group_id ?? "",
        data.area_id ?? "",
        m.id ?? undefined,
      );
      if (matches.length && !form.has("overlap_ack"))
        return {
          error:
            "Booking overlaps with " +
            matches.map((e) => e.title).join(", ") +
            ". Confirm the intentional overlap to save.",
        };
    }
    const result = await db().rpc("save_engagement", {
      record_id: m.id,
      version: m.version,
      actor: await actor(),
      data,
      participants,
      notes,
      change_reason: m.reason,
    });
    if (result.error) throw result.error;
    refresh();
    return { id: result.data, message: "Engagement saved." };
  } catch (err) {
    return { error: safeMessage(err) };
  }
}
async function overlapping(
  start: string,
  end: string,
  managers: string[],
  group: string,
  area: string,
  exclude?: string,
) {
  const result = await db()
    .from("engagements")
    .select(engagementSelect)
    .in("status", ["planned", "in_progress"])
    .lt("planned_start", end)
    .gt("planned_end", start);
  return findOverlaps(
    rows<Engagement[]>(result),
    start,
    end,
    managers,
    group,
    area,
    exclude,
  );
}
export async function checkOverlap(
  start: string,
  end: string,
  managers: string[],
  group: string,
  area: string,
  exclude?: string,
) {
  try {
    const a = localTime(start, timezone()),
      b = localTime(end, timezone());
    if (a >= b) return [];
    return (
      await overlapping(
        a,
        b,
        idsSchema.parse(managers),
        filterId(group) ?? "",
        filterId(area) ?? "",
        filterId(exclude) ?? undefined,
      )
    ).map((e) => e.title);
  } catch {
    return [];
  }
}
export async function saveFollowUp(form: FormData): Promise<Result> {
  try {
    const m = mutationSchema.parse({
      id: nullable(form, "id"),
      version: nullable(form, "version"),
      reason: nullable(form, "change_reason"),
    });
    const data = followSchema.parse(
      fields(form, [
        "engagement_id",
        "observation_id",
        "owner_id",
        "route",
        "description",
        "due_date",
        "status",
        "external_system",
        "external_reference",
        "outcome",
        "verification",
        "feedback",
      ]),
    );
    const r = await db().rpc("save_follow_up", {
      record_id: m.id,
      version: m.version,
      actor: await actor(),
      data,
      change_reason: m.reason,
    });
    if (r.error) throw r.error;
    refresh();
    return { id: r.data, message: "Follow-up saved." };
  } catch (err) {
    return { error: safeMessage(err) };
  }
}
export async function saveReference(form: FormData): Promise<Result> {
  try {
    const table = z
      .enum(["managers", "disciplines", "reference_items"])
      .parse(get(form, "table"));
    const id = nullable(form, "id");
    const name = z
      .string()
      .trim()
      .min(1, "Enter a name.")
      .max(150)
      .parse(get(form, "name"));
    const active = form.has("active");
    const values: Record<string, unknown> = { name, active };
    if (table === "managers") {
      const discipline = filterId(get(form, "discipline_id"));
      if (!discipline) throw new Error("Choose a valid discipline.");
      values.discipline_id = discipline;
    }
    if (table === "reference_items" && !id)
      values.kind = z
        .enum(["group", "area", "process", "theme"])
        .parse(get(form, "kind"));
    const query = db().from(table);
    if (id && !filterId(id)) throw new Error("Invalid reference.");
    const r = id
      ? await query
          .update(values)
          .eq("id", id)
          .eq("updated_at", get(form, "version"))
          .select("id")
          .maybeSingle()
      : await query.insert(values).select("id").single();
    if (r.error) throw r.error;
    if (!r.data) throw new Error("Record changed. Reload before trying again.");
    refresh();
    return { message: "Reference saved." };
  } catch (err) {
    return { error: safeMessage(err) };
  }
}
export async function saveTarget(form: FormData): Promise<Result> {
  try {
    const a = await actor();
    if (get(form, "mode") === "copy") {
      const month = z.iso
        .date()
        .refine((d) => d.endsWith("-01"))
        .parse(get(form, "month"));
      const r = await db().rpc("copy_targets", {
        target_month: month,
        actor: a,
      });
      if (r.error) throw r.error;
      refresh();
      return { message: r.data + " missing references copied." };
    }
    const t = targetSchema.parse({
      group: get(form, "group"),
      month: get(form, "month"),
      count: get(form, "count") === "" ? NaN : Number(get(form, "count")),
      reason: get(form, "reason"),
      version: nullable(form, "version"),
    });
    const r = await db().rpc("save_target", {
      target_group: t.group,
      target_month: t.month,
      target_count: t.count,
      target_reason: t.reason,
      actor: a,
      version: t.version,
    });
    if (r.error) throw r.error;
    refresh();
    return { message: "Monthly reference saved." };
  } catch (err) {
    return { error: safeMessage(err) };
  }
}
