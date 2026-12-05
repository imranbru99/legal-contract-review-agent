import Link from "next/link";
import { getActor } from "@/lib/auth";
import { APP_SHORT } from "@/lib/constants";
import { roleLabel } from "@/lib/format";
import { ThemeToggle } from "./theme-toggle";

const links = [
  { href: "/about", label: "About" },
  { href: "/features", label: "Features" },
  { href: "/pricing", label: "Pricing" },
  { href: "/blog", label: "Journal" },
  { href: "/contact", label: "Contact" },
];

export async function SiteHeader() {
  const actor = await getActor();

  return (
    <header className="border-b border-line bg-surface/90">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-sm bg-pine font-serif text-xl text-onpine" aria-hidden="true">
            R
          </span>
          <span>
            <span className="block font-serif text-lg leading-none">{APP_SHORT}</span>
            <span className="block text-xs text-muted">Contract risk desk</span>
          </span>
        </Link>
        <nav aria-label="Primary" className="hidden items-center gap-5 text-sm font-semibold md:flex">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="text-ink hover:text-pine">
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          <ThemeToggle />
          {actor ? (
            <Link href="/dashboard" className="rounded-md bg-pine px-3 py-2 text-sm font-semibold text-onpine">
              {roleLabel(actor.roleName)} desk
            </Link>
          ) : (
            <>
              <Link href="/login" className="rounded-md px-3 py-2 text-sm font-semibold text-ink">
                Sign in
              </Link>
              <Link href="/register" className="rounded-md bg-pine px-3 py-2 text-sm font-semibold text-onpine">
                Open a desk
              </Link>
            </>
          )}
        </div>
        <details className="relative md:hidden">
          <summary className="cursor-pointer list-none rounded-md border border-line px-3 py-2 text-sm font-semibold [&::-webkit-details-marker]:hidden">
            Menu
          </summary>
          <div className="absolute right-0 z-30 mt-2 w-56 rounded-md border border-line bg-surface p-3 shadow-[var(--shadow)]">
            <nav aria-label="Mobile" className="flex flex-col gap-2 text-sm font-semibold">
              {links.map((link) => (
                <Link key={link.href} href={link.href}>
                  {link.label}
                </Link>
              ))}
              {actor ? <Link href="/dashboard">Open desk</Link> : <Link href="/login">Sign in</Link>}
              {!actor ? <Link href="/register">Open a desk</Link> : null}
            </nav>
            <div className="mt-3">
              <ThemeToggle />
            </div>
          </div>
        </details>
      </div>
    </header>
  );
}
