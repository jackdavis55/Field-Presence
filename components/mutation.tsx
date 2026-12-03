"use client";
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import type { Result } from "@/app/actions";
import { Button } from "./ui";
export function Mutation({
  children,
  save,
  onSaved,
  className = "",
  confirm,
}: {
  children: ReactNode | ((pending: boolean) => ReactNode);
  save: (form: FormData) => Promise<Result>;
  onSaved?: (result: Result) => void;
  className?: string;
  confirm?: (data: FormData) => string | undefined;
}) {
  const running = useRef(false);
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<Result>({});
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (running.current) return;
    const native = event.nativeEvent as SubmitEvent;
    const data = new FormData(event.currentTarget, native.submitter);
    const prompt = confirm?.(data);
    if (prompt && !window.confirm(prompt)) return;
    running.current = true;
    setPending(true);
    setResult({});
    try {
      const response = await save(data);
      setResult(response);
      if (!response.error) onSaved?.(response);
    } catch {
      setResult({
        error: "The save could not be confirmed. Check your connection.",
      });
    } finally {
      running.current = false;
      setPending(false);
    }
  }
  return (
    <form className={className} onSubmit={submit} aria-busy={pending}>
      {result.error && (
        <div className="notice danger" role="alert">
          {result.error}{" "}
          {result.error.includes("Reload") && (
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                if (window.confirm("Reload and discard unsaved edits?"))
                  window.location.reload();
              }}
            >
              Reload record
            </Button>
          )}
        </div>
      )}
      {result.message && (
        <div className="notice success" role="status">
          {result.message}
        </div>
      )}
      {typeof children === "function" ? children(pending) : children}
    </form>
  );
}
export function SaveButton({
  pending,
  label = "Save changes",
}: {
  pending: boolean;
  label?: string;
}) {
  return (
    <Button type="submit" disabled={pending}>
      {pending ? "Saving…" : label}
    </Button>
  );
}
export function RedirectMutation({
  children,
  save,
  base,
  className,
}: {
  children: ReactNode;
  save: (f: FormData) => Promise<Result>;
  base: string;
  className?: string;
}) {
  const router = useRouter();
  return (
    <Mutation
      className={className}
      save={save}
      onSaved={(r) => {
        if (r.id) router.push(base + r.id);
        router.refresh();
      }}
    >
      {(pending) => (
        <>
          {children}
          <SaveButton pending={pending} />
        </>
      )}
    </Mutation>
  );
}
