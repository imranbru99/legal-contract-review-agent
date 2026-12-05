import Link from "next/link";
import { APP_NAME } from "@/lib/constants";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-line bg-surface">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-3">
        <div>
          <p className="font-serif text-xl">Review Agent</p>
          <p className="mt-2 text-sm text-muted">{APP_NAME}</p>
        </div>
        <div>
          <p className="text-sm font-semibold">Product</p>
          <ul className="mt-2 space-y-1 text-sm">
            <li><Link href="/features">Features</Link></li>
            <li><Link href="/pricing">Pricing</Link></li>
            <li><Link href="/blog">Journal</Link></li>
            <li><Link href="/contact">Contact</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold">Workspace</p>
          <ul className="mt-2 space-y-1 text-sm">
            <li><Link href="/login">Sign in</Link></li>
            <li><Link href="/register">Register</Link></li>
            <li><Link href="/privacy">Privacy</Link></li>
            <li><Link href="/terms">Terms</Link></li>
          </ul>
        </div>
      </div>
      <p className="mx-auto max-w-6xl px-4 pb-8 text-xs leading-5 text-muted">
        Review Agent is a workflow tool for legal operations teams. It does not provide legal advice. Flag text is a playbook match for a reviewer to accept or resolve.
      </p>
    </footer>
  );
}
