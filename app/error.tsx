"use client";
import { Button, Card } from "@/components/ui";
export default function ErrorView({ reset }: { reset: () => void }) {
  return (
    <Card>
      <h1>This view could not load</h1>
      <p>
        Check that local Supabase is running, the migration and seed are
        applied, and SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set in
        .env.local.
      </p>
      <Button onClick={reset}>Retry</Button>
    </Card>
  );
}
