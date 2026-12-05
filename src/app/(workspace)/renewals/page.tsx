import type { Metadata } from "next";
import Link from "next/link";
import { Badge, EmptyState, PageHeader } from "@/components/ui";
import { ownedContractWhere } from "@/lib/access";
import { requireActor } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { renewalWindowDays, startOfUtcDay } from "@/lib/settings";

export const metadata: Metadata = { title: "Renewals", description: "Contracts with a renewal date inside or past the workspace window." };

export default async function RenewalsPage() {
  const actor = await requireActor();
  const scope = ownedContractWhere(actor);
  const windowDays = await renewalWindowDays();
  const start = startOfUtcDay();
  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + windowDays);
  const base = { ...scope, renewalDate: { not: null }, status: { not: "rejected" } };
  const [upcoming, overdue] = await Promise.all([
    prisma.contract.findMany({ where: { ...base, renewalDate: { gte: start, lte: end } }, orderBy: { renewalDate: "asc" } }),
    prisma.contract.findMany({ where: { ...base, renewalDate: { lt: start } }, orderBy: { renewalDate: "asc" } }),
  ]);

  return (
    <div>
      <PageHeader
        kicker="Calendar"
        title="Renewals"
        lede={`Upcoming means a renewal date inside the next ${windowDays} days. Overdue dates are still listed so they are not lost.`}
      />
      <RenewalTable title="Inside the window" contracts={upcoming} empty="No renewals are due inside the window." />
      <div className="mt-8">
        <RenewalTable title="Overdue" contracts={overdue} empty="No overdue renewals." />
      </div>
    </div>
  );
}

function RenewalTable({
  title,
  contracts,
  empty,
}: {
  title: string;
  contracts: { id: string; title: string; counterparty: string; status: string; renewalDate: Date | null; type: string }[];
  empty: string;
}) {
  return (
    <section>
      <h2 className="font-serif text-2xl">{title}</h2>
      {contracts.length === 0 ? (
        <div className="mt-3">
          <EmptyState title={title} body={empty} />
        </div>
      ) : (
        <div className="mt-3 overflow-x-auto rounded-lg border border-line bg-surface">
          <table className="w-full min-w-[640px] text-left text-sm">
            <caption className="sr-only">{title}</caption>
            <thead className="text-muted">
              <tr>
                <th className="px-3 py-2 font-medium">Contract</th>
                <th className="px-3 py-2 font-medium">Counterparty</th>
                <th className="px-3 py-2 font-medium">Type</th>
                <th className="px-3 py-2 font-medium">Status</th>
                <th className="px-3 py-2 font-medium">Renewal</th>
              </tr>
            </thead>
            <tbody>
              {contracts.map((contract) => (
                <tr key={contract.id} className="border-t border-line">
                  <td className="px-3 py-2">
                    <Link href={`/contracts/${contract.id}`} className="font-semibold text-pine">{contract.title}</Link>
                  </td>
                  <td className="px-3 py-2">{contract.counterparty}</td>
                  <td className="px-3 py-2">{contract.type}</td>
                  <td className="px-3 py-2"><Badge value={contract.status} /></td>
                  <td className="px-3 py-2">{formatDate(contract.renewalDate)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
