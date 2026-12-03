"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import {
  ShieldCheck,
  LayoutDashboard,
  CalendarDays,
  BookOpen,
  BookOpenCheck,
  ListChecks,
  ChartNoAxesCombined,
  Settings,
  Menu,
  X,
} from "lucide-react";
const navigation = [
  ["/", "Overview", LayoutDashboard],
  ["/diary", "Shared diary", CalendarDays],
  ["/learning", "Shared learning", BookOpenCheck],
  ["/follow-ups", "Follow-ups", ListChecks],
  ["/insights", "Insights", ChartNoAxesCombined],
  ["/guide", "Field guide", BookOpen],
  ["/settings", "Settings", Settings],
] as const;
export const pageLabel = (path: string) =>
  navigation.find((n) => n[0] !== "/" && path.startsWith(n[0]))?.[1] ??
  (path.startsWith("/engagements") ? "Engagements" : "Overview");
function Nav({ close }: { close?: () => void }) {
  const path = usePathname();
  return (
    <>
      <Link href="/" className="brand" onClick={close}>
        <span>
          <ShieldCheck size={23} />
        </span>
        <div>
          FieldPresence<small>Management engagement</small>
        </div>
      </Link>
      <nav aria-label="Main navigation">
        {navigation.map(([href, label, Icon]) => {
          const active = href === "/" ? path === "/" : path.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              onClick={close}
              className={active ? "active" : ""}
              aria-current={active ? "page" : undefined}
            >
              <Icon size={19} />
              {label}
            </Link>
          );
        })}
      </nav>
      <div className="sidebar-foot">
        <span /> Fictional demonstration
      </div>
    </>
  );
}
export function Sidebar() {
  return (
    <aside className="sidebar">
      <Nav />
    </aside>
  );
}
export function MobileNav() {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  return (
    <div className="mobile-nav">
      <button
        ref={trigger}
        className="icon-button"
        aria-label="Open navigation"
        onClick={() => dialog.current?.showModal()}
      >
        <Menu size={22} />
      </button>
      <dialog
        ref={dialog}
        className="nav-dialog"
        onClose={() => trigger.current?.focus()}
      >
        <button
          className="icon-button close-nav"
          aria-label="Close navigation"
          onClick={() => dialog.current?.close()}
        >
          <X size={22} />
        </button>
        <Nav close={() => dialog.current?.close()} />
      </dialog>
    </div>
  );
}
export function Breadcrumb() {
  return (
    <span className="breadcrumb">
      Workspace <span>/</span> <strong>{pageLabel(usePathname())}</strong>
    </span>
  );
}
