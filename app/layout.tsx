import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { ShieldCheck } from "lucide-react";
import { Breadcrumb, MobileNav, Sidebar } from "@/components/shell";
import { configured, references, selectedManager } from "@/lib/db";
import { selectIdentity } from "./actions";
import "./globals.css";
export const metadata: Metadata = {
  title: { default: "FieldPresence", template: "%s | FieldPresence" },
  description: "Management field engagement and shared learning",
};
export const dynamic = "force-dynamic";
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const refs = configured() ? await references().catch(() => null) : null;
  const manager = refs ? await selectedManager(refs.managers) : null;
  return (
    <html lang="en-GB" className={GeistSans.variable}>
      <body>
        <a href="#content" className="skip">
          Skip to content
        </a>
        <Sidebar />
        <div className="workspace">
          <div className="topbar">
            <MobileNav />
            <Breadcrumb />
            <div className="identity">
              <span className="demo-badge">Demo workspace</span>
              {manager && (
                <form action={selectIdentity} className="identity-control">
                  <label htmlFor="attribution" className="sr-only">
                    Attribute changes to
                  </label>
                  <select
                    id="attribution"
                    name="manager"
                    key={manager.id}
                    defaultValue={manager.id}
                  >
                    {refs?.managers
                      .filter((m) => m.active)
                      .map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name}
                        </option>
                      ))}
                  </select>
                  <button
                    className="icon-button"
                    title="Apply manager selection"
                    aria-label="Apply manager selection"
                  >
                    ✓
                  </button>
                </form>
              )}
            </div>
          </div>
          <main id="content" className="main-content">
            <div className="safety-banner">
              <ShieldCheck size={18} />
              <span>
                <strong>Demo safety notice.</strong> Use fictional information
                only. Site procedures, authorised personnel and formal reporting
                take precedence.
              </span>
            </div>
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
