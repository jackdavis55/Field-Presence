import { nameOf, timezone } from "@/lib/db";
import { showTime, statusLabel } from "@/lib/domain";
import type { History, References } from "@/lib/types";
import { Empty } from "./ui";
export function HistoryList({
  history,
  refs,
}: {
  history: History[];
  refs: References;
}) {
  return history.length ? (
    <ul>
      {history.map((h) => (
        <li key={h.id}>
          <strong>{statusLabel(h.event)}</strong> ·{" "}
          {nameOf(refs.managers, h.actor_manager_id, "Unknown manager")} ·{" "}
          {showTime(h.created_at, timezone())}
          {h.reason && <p>{h.reason}</p>}
        </li>
      ))}
    </ul>
  ) : (
    <Empty>No history has been recorded.</Empty>
  );
}
