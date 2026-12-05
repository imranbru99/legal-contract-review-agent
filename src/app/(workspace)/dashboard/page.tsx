import type { Metadata } from "next";
import Link from "next/link";
import { Badge, PageHeader, panel } from "@/components/ui";
import { ownedContractWhere } from "@/lib/access";
import { requireActor } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { renewalWindowDays, startOfUtcDay } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Open high-severity flags, contracts awaiting review, and upcoming renewals.",
};

export default async function DashboardPage() {
  const actor = await requireActor();
  const scope = ownedContractWhere(actor);
  const windowDays = await renewalWindowDays();
  const start = startOfUtcDay();
  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + windowDays);

  const [highFlags, awaiting, renewals, highCount, awaitingCount, renewalCount] = await Promise.all([
    prisma.riskFlag.findMany({
      where: { severity: "high", status: "open", contract: scope },
      include: { contract: true, clause: true },
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
    prisma.contract.findMany({
      where: { ...scope, status: { in: ["in-review", "flagged"] } },
      orderBy: { updatedAt: "desc" },
      take: 6,
    }),
    prisma.contract.findMany({
      where: { ...scope, renewalDate: { gte: start, lte: end }, status: { not: "rejected" } },
      orderBy: { renewalDate: "asc" },
      take: 6,
    }),
    prisma.riskFlag.count({ where: { severity: "high", status: "open", contract: scope } }),
    prisma.contract.count({ where: { ...scope, status: { in: ["in-review", "flagged"] } } }),
    prisma.contract.count({
      where: { ...scope, renewalDate: { gte: start, lte: end }, status: { not: "rejected" } },
    }),
  ]);

  const cards = [
    { label: "Open high flags", value: highCount, href: "/flags?severity=high&status=open" },
    { label: "Awaiting review", value: awaitingCount, href: "/contracts?queue=review" },
    { label: `Renewals in ${windowDays} days`, value: renewalCount, href: "/renewals" },
  ];

  return (
    <div>
      <PageHeader
        kicker="Dashboard"
        title={`Good day, ${actor.name.split(" ")[0]}.`}
        lede="High-severity flags, contracts still in review, and renewals inside the workspace window."
      />
      <div className="grid gap-4 md:grid-cols-3">
        {cards.map((card) => (
          <Link key={card.label} href={card.href} className={`${panel} p-5 hover:border-pine`}>
            <p className="text-sm text-muted">{card.label}</p>
            <p className="mt-2 font-serif text-4xl">{card.value}</p>
          </Link>
        ))}
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <section>
          <h2 className="font-serif text-2xl">Open high flags</h2>
          <ul className="mt-3 space-y-3">
            {highFlags.length === 0 ? <li className="text-sm text-muted">No open high-severity flags.</li> : null}
            {highFlags.map((flag) => (
              <li key={flag.id}>
                <Link href={`/contracts/${flag.contractId}`} className="text-sm font-semibold text-pine">
                  {flag.contract.title}
                </Link>
                <p className="text-xs text-muted">
                  {flag.ruleCode}
                  {flag.clause ? ` · ${flag.clause.heading}` : ""}
                </p>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="font-serif text-2xl">Awaiting review</h2>
          <ul className="mt-3 space-y-3">
            {awaiting.length === 0 ? <li className="text-sm text-muted">Nothing is waiting.</li> : null}
            {awaiting.map((contract) => (
              <li key={contract.id} className="flex items-center justify-between gap-2">
                <Link href={`/contracts/${contract.id}`} className="text-sm font-semibold text-pine">
                  {contract.title}
                </Link>
                <Badge value={contract.status} />
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="font-serif text-2xl">Upcoming renewals</h2>
          <ul className="mt-3 space-y-3">
            {renewals.length === 0 ? <li className="text-sm text-muted">No renewals inside the window.</li> : null}
            {renewals.map((contract) => (
              <li key={contract.id}>
                <Link href={`/contracts/${contract.id}`} className="text-sm font-semibold text-pine">
                  {contract.title}
                </Link>
                <p className="text-xs text-muted">{formatDate(contract.renewalDate)}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
