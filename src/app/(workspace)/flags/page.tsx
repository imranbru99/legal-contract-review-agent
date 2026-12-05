import type { Metadata } from "next";
import Link from "next/link";
import { decideFlag } from "@/server/contract-actions";
import { Badge, EmptyState, Feedback, PageHeader, btnPrimary, btnSecondary } from "@/components/ui";
import { canReadFlags, canResolveFlag, ownedContractWhere } from "@/lib/access";
import { requireActor } from "@/lib/auth";
import { FLAG_STATUSES, SEVERITIES } from "@/lib/constants";
import { prisma } from "@/lib/prisma";
import { one } from "@/lib/validators";

export const metadata: Metadata = { title: "Flags", description: "Risk flags visible to your account." };

export default async function FlagsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const actor = await requireActor();
  if (!canReadFlags(actor, actor.id) && !actor.permissions.has("flags.read_all") && !actor.permissions.has("flags.read_own")) {
    return <EmptyState title="Flags are hidden" body="Your role does not include flag access." />;
  }
  const sp = await searchParams;
  const severity = one(sp.severity) || "";
  const status = one(sp.status) || "";
  const flags = await prisma.riskFlag.findMany({
    where: {
      contract: ownedContractWhere(actor),
      ...(severity ? { severity } : {}),
      ...(status ? { status } : {}),
    },
    include: { contract: true, clause: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <PageHeader kicker="Playbook" title="Risk flags" lede="Accept or resolve an open flag with a note. The decision stays on the contract." />
      <Feedback notice={one(sp.notice)} error={one(sp.error)} />
      <form method="get" className="mb-4 flex flex-wrap items-end gap-3">
        <label className="text-sm font-semibold" htmlFor="severity">
          Severity
          <select id="severity" name="severity" defaultValue={severity} className="field mt-1">
            <option value="">Any</option>
            {SEVERITIES.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
        <label className="text-sm font-semibold" htmlFor="status">
          Status
          <select id="status" name="status" defaultValue={status} className="field mt-1">
            <option value="">Any</option>
            {FLAG_STATUSES.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
        <button type="submit" className={btnSecondary}>Filter</button>
      </form>
      {flags.length === 0 ? (
        <EmptyState title="No flags match" body="Run a review on a contract, or clear the filter." />
      ) : (
        <ul className="space-y-4">
          {flags.map((flag) => (
            <li key={flag.id} className="rounded-lg border border-line bg-surface p-4">
              <div className="flex flex-wrap items-center gap-2">
                <Badge value={flag.severity} />
                <Badge value={flag.status} />
                <span className="text-sm font-semibold">{flag.ruleCode}</span>
              </div>
              <p className="mt-2 text-sm">
                <Link href={`/contracts/${flag.contractId}`} className="font-semibold text-pine">{flag.contract.title}</Link>
                {flag.clause ? ` · ${flag.clause.heading}` : ""}
              </p>
              <p className="mt-2 text-sm leading-6">{flag.explanation}</p>
              {flag.note ? <p className="mt-2 text-sm text-muted">Note: {flag.note}</p> : null}
              {flag.status === "open" && canResolveFlag(actor, flag.contract.ownerId) ? (
                <form action={decideFlag} className="mt-3 grid gap-2">
                  <input type="hidden" name="flagId" value={flag.id} />
                  <input type="hidden" name="returnTo" value="/flags" />
                  <label className="text-sm font-semibold" htmlFor={`note-${flag.id}`}>
                    Decision note
                    <textarea id={`note-${flag.id}`} name="note" required minLength={3} rows={3} className="field mt-1" />
                  </label>
                  <div className="flex gap-2">
                    <button type="submit" name="decision" value="accepted" className={btnSecondary}>Accept risk</button>
                    <button type="submit" name="decision" value="resolved" className={btnPrimary}>Mark resolved</button>
                  </div>
                </form>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
