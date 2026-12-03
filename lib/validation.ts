import { z } from "zod";
import {
  externalRoutes,
  localTime,
  observationTypes,
  purposes,
  routes,
} from "./domain";
const id = z
  .string()
  .regex(
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
    "Choose a valid reference.",
  );
const optId = id.nullable();
const text = z.string().trim().max(12000).nullable();
export const observationSchema = z.object({
  id: id.optional(),
  type: z.enum(observationTypes),
  theme_id: optId,
  context: text,
  facts: z.string().trim().min(1, "Enter observed facts.").max(12000),
  interpretation: text,
  response: text,
  urgency: z.enum(["routine", "prompt", "immediate"]),
  escalation_note: text,
  escalation_reference: text,
});
export const engagementSchema = z.object({
  title: z.string().trim().min(1, "Enter a title.").max(180),
  lead_manager_id: id,
  status: z.enum(["planned", "in_progress", "completed", "cancelled"]),
  engagement_origin: z.enum(["planned", "unplanned"]),
  host_notified: z.boolean().nullable(),
  actual_time_approximate: z.boolean(),
  planned_start: text,
  planned_end: text,
  actual_start: text,
  actual_end: text,
  group_id: optId,
  area_id: optId,
  process_id: optId,
  activity: text,
  purposes: z.array(z.enum(purposes)).min(1, "Choose at least one purpose."),
  preparation: text,
  expectations: text,
  prior_engagement_id: optId,
  description: text,
  outcomes: text,
  workforce_feedback: text,
  intervention: text,
  reflection: text,
  recommendations: text,
  no_action_reason: text,
  cancel_reason: text,
});
export function validateEngagement(
  payload: unknown,
  timezone: string,
  notes: z.infer<typeof observationSchema>[],
  now = new Date(),
) {
  const e = engagementSchema.parse(payload);
  if (!e.group_id && !e.area_id && !e.process_id && !e.activity)
    throw new Error("Select a group, area or process, or enter an activity.");
  for (const key of [
    "actual_start",
    "actual_end",
    "planned_start",
    "planned_end",
  ] as const) {
    if (e[key]) e[key] = localTime(e[key], timezone);
  }
  if (
    e.engagement_origin === "planned" &&
    (!e.planned_start || !e.planned_end || e.planned_end <= e.planned_start)
  )
    throw new Error("Enter planned dates with the end after the start.");
  if (
    e.engagement_origin === "unplanned" &&
    (e.planned_start ||
      e.planned_end ||
      e.status === "planned" ||
      !e.actual_start)
  )
    throw new Error(
      "An unplanned engagement requires an actual start and cannot have a booking.",
    );
  if (e.actual_end && (!e.actual_start || e.actual_end <= e.actual_start))
    throw new Error("Actual end must be after actual start.");
  if (
    [e.actual_start, e.actual_end].some(
      (value) => value && new Date(value) > now,
    )
  )
    throw new Error("Actual times cannot be in the future.");
  if (e.status === "cancelled" && !e.cancel_reason)
    throw new Error("Enter a cancellation reason.");
  if (e.status === "completed") {
    if (
      !e.actual_start ||
      (e.engagement_origin === "planned" && !e.actual_end) ||
      !e.description ||
      !e.outcomes ||
      !e.reflection ||
      !(e.recommendations || e.no_action_reason)
    )
      throw new Error(
        "Completion requires actual timing, description, outcome, reflection and a recommendation or no-action rationale.",
      );
    if (notes.some((o) => o.urgency === "immediate" && !o.escalation_note))
      throw new Error(
        "Record escalation or why it was not applicable for immediate concerns.",
      );
  }
  return e;
}
export const followSchema = z
  .object({
    engagement_id: id,
    observation_id: optId,
    owner_id: id,
    route: z.enum(routes),
    description: z
      .string()
      .trim()
      .min(1, "Enter an action description.")
      .max(12000),
    due_date: z.iso.date(),
    status: z.enum(["open", "in_progress", "referred", "closed"]),
    external_system: text,
    external_reference: text,
    outcome: text,
    verification: text,
    feedback: text,
  })
  .superRefine((f, ctx) => {
    if (
      (f.status === "referred" ||
        (f.status === "closed" && externalRoutes.includes(f.route))) &&
      (!f.external_system || !f.external_reference)
    )
      ctx.addIssue({
        code: "custom",
        message: "Enter the external system and reference.",
      });
    if (f.status === "closed" && (!f.outcome || !f.verification || !f.feedback))
      ctx.addIssue({
        code: "custom",
        message:
          "Closure requires an outcome, verification and feedback or a rationale.",
      });
  });
export const mutationSchema = z.object({
  id: optId,
  version: z.string().nullable(),
  reason: text,
});
export const idsSchema = z.array(id).max(100);
export const targetSchema = z.object({
  group: id,
  month: z.iso.date().refine((d) => d.endsWith("-01")),
  count: z.number().int().min(0).max(2147483647),
  reason: z.string().trim().min(1).max(12000),
  version: z.string().nullable(),
});
