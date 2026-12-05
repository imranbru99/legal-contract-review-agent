import type { ReactNode } from "react";
import Link from "next/link";
import { logout } from "@/server/auth-actions";
import type { Actor } from "@/lib/auth";
import { roleLabel } from "@/lib/format";
import { ThemeSync } from "./theme-sync";
import { ThemeToggle } from "./theme-toggle";

const links = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/contracts", label: "Contracts" },
  { href: "/flags", label: "Flags" },
  { href: "/renewals", label: "Renewals" },
  { href: "/notifications", label: "Notifications" },
  { href: "/profile", label: "Profile" },
];

export function WorkspaceShell({
  actor,
  orgName,
  unread,
  children,
}: {
  actor: Actor;
  orgName: string;
  unread: number;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen">
      <ThemeSync theme={actor.theme} />
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Link href="/dashboard" className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-sm bg-pine font-serif text-xl text-onpine" aria-hidden="true">R</span>
            <span>
              <span className="block font-serif text-lg leading-none">Review Agent</span>
              <span className="block text-xs text-muted">{orgName}</span>
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            {actor.permissions.has("admin.access") ? (
              <Link href="/admin" className="hidden rounded-md border border-line px-3 py-2 text-sm font-semibold sm:inline-flex">
                Operations
              </Link>
            ) : null}
            <form action={logout}>
              <button type="submit" className="rounded-md bg-pine px-3 py-2 text-sm font-semibold text-onpine">
                Sign out
              </button>
            </form>
          </div>
        </div>
        <nav aria-label="Workspace" className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 pb-3 text-sm">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="rounded-md px-3 py-2 font-semibold hover:bg-paper">
              {link.label}
              {link.href === "/notifications" && unread > 0 ? (
                <span className="ml-2 rounded-full bg-[#7f1d1d] px-1.5 text-xs text-white">{unread}</span>
              ) : null}
            </Link>
          ))}
        </nav>
      </header>
      <div className="mx-auto max-w-6xl px-4 py-8">
        <p className="mb-4 text-sm text-muted">
          Signed in as {actor.name} · {roleLabel(actor.roleName)}
        </p>
        {children}
      </div>
    </div>
  );
}
