import { Slot } from "@radix-ui/react-slot";
import type { ComponentProps, ReactNode } from "react";
export function Button({
  asChild = false,
  variant = "primary",
  className = "",
  ...props
}: ComponentProps<"button"> & {
  asChild?: boolean;
  variant?: "primary" | "outline" | "ghost";
}) {
  const El = asChild ? Slot : "button";
  return (
    <El className={"button button-" + variant + " " + className} {...props} />
  );
}
export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <section className={"card " + className}>{children}</section>;
}
export function Header({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <header className="page-heading">
      <div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {children}
    </header>
  );
}
export function Empty({ children }: { children: ReactNode }) {
  return <p className="empty">{children}</p>;
}
export function Select({
  label,
  options,
  placeholder = "All",
  ...props
}: ComponentProps<"select"> & {
  label: string;
  options: { id: string; name: string }[];
  placeholder?: string | null;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <select aria-label={label} {...props}>
        {placeholder !== null && <option value="">{placeholder}</option>}
        {options.map((o) => (
          <option key={o.id} value={o.id}>
            {o.name}
          </option>
        ))}
      </select>
    </label>
  );
}
export function Input({
  label,
  ...props
}: ComponentProps<"input"> & { label: string }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input aria-label={label} {...props} />
    </label>
  );
}
export function Area({
  label,
  hint,
  ...props
}: ComponentProps<"textarea"> & { label: string; hint?: string }) {
  return (
    <label className="field">
      <span>{label}</span>
      {hint && <small>{hint}</small>}
      <textarea aria-label={label} rows={3} {...props} />
    </label>
  );
}
