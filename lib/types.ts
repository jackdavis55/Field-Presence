export type Origin = "planned" | "unplanned";
export type EngagementStatus =
  | "planned"
  | "in_progress"
  | "completed"
  | "cancelled";
export type ActionStatus = "open" | "in_progress" | "referred" | "closed";
export type Kind = "group" | "area" | "process" | "theme";
export type TimeRow = { id: string; created_at: string; updated_at: string };
export type Lookup = TimeRow & { name: string; active: boolean };
export type Manager = Lookup & { discipline_id: string };
export type Reference = Lookup & { kind: Kind; sort_order: number };
export type Observation = TimeRow & {
  engagement_id: string;
  type: string;
  theme_id: string | null;
  context: string | null;
  facts: string;
  interpretation: string | null;
  response: string | null;
  urgency: "routine" | "prompt" | "immediate";
  escalation_note: string | null;
  escalation_reference: string | null;
};
export type Engagement = TimeRow & {
  title: string;
  lead_manager_id: string;
  status: EngagementStatus;
  engagement_origin: Origin;
  host_notified: boolean | null;
  actual_time_approximate: boolean;
  planned_start: string | null;
  planned_end: string | null;
  actual_start: string | null;
  actual_end: string | null;
  group_id: string | null;
  area_id: string | null;
  process_id: string | null;
  activity: string | null;
  purposes: string[];
  preparation: string | null;
  expectations: string | null;
  prior_engagement_id: string | null;
  description: string | null;
  outcomes: string | null;
  workforce_feedback: string | null;
  intervention: string | null;
  reflection: string | null;
  recommendations: string | null;
  no_action_reason: string | null;
  cancel_reason: string | null;
  completed_at: string | null;
  observations?: Observation[];
  engagement_participants?: { manager_id: string }[];
};
export type FollowUp = TimeRow & {
  engagement_id: string;
  observation_id: string | null;
  owner_id: string;
  route: string;
  description: string;
  due_date: string;
  status: ActionStatus;
  external_system: string | null;
  external_reference: string | null;
  outcome: string | null;
  verification: string | null;
  feedback: string | null;
  closed_at: string | null;
  engagements?: { title: string };
};
export type Target = TimeRow & {
  group_id: string;
  month_start: string;
  healthy_count: number;
  rationale: string;
  updated_by_manager_id: string;
};
export type History = {
  id: string;
  entity_id: string;
  entity_type: string;
  actor_manager_id: string | null;
  event: string;
  reason: string | null;
  created_at: string;
};
export type References = {
  managers: Manager[];
  disciplines: Lookup[];
  items: Reference[];
};
export type Count = {
  month: string;
  group_id: string | null;
  origin: Origin;
  series: "actual" | "scheduled";
  total: number;
};
export type Query = Record<string, string | undefined>;
