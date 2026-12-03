import test from "node:test";
import assert from "node:assert/strict";
import {
  engagementTransitions,
  followUpTransitions,
  localTime,
  monthShift,
  overlaps,
  validDay,
} from "../lib/domain";
import { coverageData, mixData, percent } from "../lib/metrics";
import { validateEngagement } from "../lib/validation";
import type { Count, Reference, Target } from "../lib/types";
const id = "00000000-0000-0000-0000-000000000001";
const now = new Date("2026-12-10T12:00:00Z");
const e = {
  title: "Handover",
  lead_manager_id: id,
  status: "completed",
  engagement_origin: "unplanned",
  host_notified: false,
  actual_time_approximate: true,
  planned_start: null,
  planned_end: null,
  actual_start: "2026-11-30T23:50",
  actual_end: null,
  group_id: id,
  area_id: null,
  process_id: null,
  activity: null,
  purposes: ["Listening"],
  preparation: null,
  expectations: null,
  prior_engagement_id: null,
  description: "Discussed access.",
  outcomes: "Agreed to check.",
  workforce_feedback: null,
  intervention: null,
  reflection: "Clarify assumptions.",
  recommendations: null,
  no_action_reason: "Already tracked.",
  cancel_reason: null,
};
test("London month boundary and summer clock conversion", () => {
  assert.equal(
    localTime("2026-08-01T00:00", "Europe/London"),
    "2026-07-31T23:00:00.000Z",
  );
  assert.equal(
    localTime("2026-03-01T00:00", "Europe/London"),
    "2026-03-01T00:00:00.000Z",
  );
  assert.throws(
    () => localTime("2026-03-29T01:30", "Europe/London"),
    /clock-change/,
  );
  assert.equal(
    localTime("2026-10-25T01:30", "Europe/London"),
    "2026-10-25T01:30:00.000Z",
  );
  assert.equal(monthShift("2026-12", 1), "2027-01");
  assert.equal(validDay("2026-02-30"), undefined);
});
test("half-open overlap allows a visit to start at the preceding end", () => {
  assert.equal(
    overlaps(
      "2026-01-01T10:00Z",
      "2026-01-01T11:00Z",
      "2026-01-01T09:00Z",
      "2026-01-01T10:00Z",
    ),
    false,
  );
  assert.equal(
    overlaps(
      "2026-01-01T10:00Z",
      "2026-01-01T11:00Z",
      "2026-01-01T10:30Z",
      "2026-01-01T11:30Z",
    ),
    true,
  );
});
test("retrospective unplanned completion accepts approximate start and no end", () => {
  const saved = validateEngagement(e, "Europe/London", [], now);
  assert.equal(saved.actual_start, "2026-11-30T23:50:00.000Z");
  assert.equal(saved.actual_end, null);
  assert.throws(
    () =>
      validateEngagement(
        { ...e, actual_start: "2026-12-12T11:00" },
        "Europe/London",
        [],
        now,
      ),
    /future/,
  );
  assert.throws(
    () =>
      validateEngagement(
        { ...e, actual_end: "2026-11-30T23:00" },
        "Europe/London",
        [],
        now,
      ),
    /after actual start/,
  );
  assert.throws(
    () =>
      validateEngagement(
        { ...e, planned_start: "2026-11-30T22:00" },
        "Europe/London",
        [],
        now,
      ),
    /cannot have a booking/,
  );
});
test("transition graph and urgent completion", () => {
  assert.deepEqual(engagementTransitions.cancelled, []);
  assert.deepEqual(engagementTransitions.completed, [
    "completed",
    "in_progress",
  ]);
  assert.deepEqual(followUpTransitions.referred, ["referred", "closed"]);
  const note = {
    type: "adverse condition",
    theme_id: null,
    context: null,
    facts: "Reported concern",
    interpretation: null,
    response: null,
    urgency: "immediate",
    escalation_note: null,
    escalation_reference: null,
  } as const;
  assert.throws(
    () => validateEngagement(e, "Europe/London", [note], now),
    /escalation/,
  );
  assert.doesNotThrow(() =>
    validateEngagement(
      e,
      "Europe/London",
      [{ ...note, escalation_note: "Referred through site procedure." }],
      now,
    ),
  );
});
test("reference snapshots, origin mix and scheduled coverage use independent denominators", () => {
  const group = {
    id,
    name: "Operations",
    active: true,
    kind: "group",
    sort_order: 1,
    created_at: "",
    updated_at: "",
  } satisfies Reference;
  const target = (month: string, n: number): Target => ({
    id,
    group_id: id,
    month_start: month + "-01",
    healthy_count: n,
    rationale: "Demo",
    updated_by_manager_id: id,
    created_at: "",
    updated_at: "",
  });
  const counts: Count[] = [
    {
      month: "2026-12",
      group_id: id,
      series: "actual",
      origin: "planned",
      total: 3,
    },
    {
      month: "2026-12",
      group_id: id,
      series: "actual",
      origin: "unplanned",
      total: 2,
    },
    {
      month: "2026-11",
      group_id: id,
      series: "actual",
      origin: "unplanned",
      total: 4,
    },
    {
      month: "2027-01",
      group_id: id,
      series: "scheduled",
      origin: "planned",
      total: 4,
    },
    {
      month: "2027-01",
      group_id: id,
      series: "actual",
      origin: "unplanned",
      total: 1,
    },
  ];
  const targets = [target("2026-11", 8), target("2026-12", 4)];
  const [row] = coverageData([group], counts, targets, "2026-12");
  assert.equal(row.actual, 5);
  assert.equal(percent(row.actual, row.target), 125);
  assert.equal(row.previousTarget, 8);
  assert.equal(row.next, 5);
  assert.equal(row.nextTarget, null);
  assert.equal(percent(0, 0), null);
  assert.equal(percent(0, null), null);
  assert.equal(
    coverageData([group], counts, targets, "2026-12", "planned")[0].actual,
    3,
  );
  const [, , current, next] = mixData(counts, targets, "2026-12", "2026-12", [
    group,
  ]);
  assert.equal(current.planned + current.unplanned, row.actual);
  assert.equal(next.scheduled, 4);
});
