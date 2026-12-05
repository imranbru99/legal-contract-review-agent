"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const groups = [
  { label: "Overview", links: [{ href: "/admin", label: "Charts" }] },
  {
    label: "Matter file",
    links: [
      { href: "/admin/contracts", label: "Contracts" },
      { href: "/admin/clauses", label: "Clauses" },
      { href: "/admin/flags", label: "Flags" },
      { href: "/admin/playbook", label: "Playbook" },
    ],
  },
  {
    label: "People",
    links: [
      { href: "/admin/users", label: "Users" },
      { href: "/admin/roles", label: "Roles" },
    ],
  },
  {
    label: "Operations",
    links: [
      { href: "/admin/jobs", label: "Jobs" },
      { href: "/admin/audit", label: "Audit log" },
      { href: "/admin/notifications", label: "Notifications" },
      { href: "/admin/messages", label: "Messages" },
      { href: "/admin/media", label: "Media" },
      { href: "/admin/settings", label: "Settings" },
    ],
  },
  {
    label: "Public site",
    links: [
      { href: "/admin/blog", label: "Journal" },
      { href: "/admin/testimonials", label: "Testimonials" },
      { href: "/admin/pricing", label: "Pricing" },
    ],
  },
];

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Operations" className="flex gap-6 overflow-x-auto text-sm">
      {groups.map((group) => (
        <div key={group.label} className="min-w-fit">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">{group.label}</p>
          <ul className="mt-1 flex gap-2">
            {group.links.map((link) => {
              const active = pathname === link.href || (link.href !== "/admin" && pathname.startsWith(link.href));
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={`inline-flex rounded-md px-2 py-1 font-semibold ${active ? "bg-pine text-onpine" : "hover:bg-paper"}`}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
