import "server-only";
import { createClient, type PostgrestError } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import type { Engagement, History, Lookup, Manager, Reference } from "./types";
import { localDate } from "./domain";

export const configured = () =>
  Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
export const timezone = () => process.env.FIELD_TIMEZONE || "Europe/London";
export const today = () => localDate(new Date(), timezone());
export function db() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Configure Supabase in .env.local.");
  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
export function rows<T>(result: {
  data: unknown;
  error: PostgrestError | null;
}): T {
  if (result.error) throw new Error("The database could not load this view.");
  return result.data as T;
}
export async function references() {
  const client = db();
  const [managers, disciplines, items] = await Promise.all([
    client.from("managers").select("*").order("name"),
    client.from("disciplines").select("*").order("name"),
    client
      .from("reference_items")
      .select("*")
      .order("sort_order")
      .order("name"),
  ]);
  return {
    managers: rows<Manager[]>(managers),
    disciplines: rows<Lookup[]>(disciplines),
    items: rows<Reference[]>(items),
  };
}
export function activeManagers(managers: Manager[]) {
  return managers.filter((m) => m.active);
}
export async function selectedManager(managers: Manager[]) {
  const id = (await cookies()).get("field-manager")?.value;
  return (
    activeManagers(managers).find((m) => m.id === id) ??
    activeManagers(managers)[0]
  );
}
export const engagementSelect =
  "*, observations(*), engagement_participants(manager_id)";
export async function engagement(id: string) {
  return rows<Engagement | null>(
    await db()
      .from("engagements")
      .select(engagementSelect)
      .eq("id", id)
      .maybeSingle(),
  );
}
export async function recentHistory(type: string, id: string) {
  return rows<History[]>(
    await db()
      .from("history")
      .select(
        "id,entity_type,entity_id,actor_manager_id,event,reason,created_at",
      )
      .eq("entity_type", type)
      .eq("entity_id", id)
      .order("created_at", { ascending: false })
      .limit(25),
  );
}
export const nameOf = (
  items: { id: string; name: string }[],
  id: string | null | undefined,
  fallback = "Unclassified",
) => items.find((r) => r.id === id)?.name ?? fallback;
export const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const filterId = (value: string | undefined) =>
  value && uuidPattern.test(value) ? value : null;
