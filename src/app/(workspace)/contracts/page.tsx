import type { Metadata } from "next";
import Link from "next/link";
import { Badge, EmptyState, Feedback, PageHeader, btnPrimary } from "@/components/ui";
import { can, ownedContractWhere } from "@/lib/access";
import { requireActor } from "@/lib/auth";
import { CONTRACT_STATUSES, CONTRACT_TYPES } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { one } from "@/lib/validators";

export const metadata: Metadata = { title: "Contracts", description: "Contracts you can read in this workspace." };

export default async function ContractsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const actor = await requireActor();
  const sp = await searchParams;
  const q = one(sp.q)?.trim() || "";
  const status = one(sp.status) || "";
  const type = one(sp.type) || "";
  const queue = one(sp.queue) || "";
  const where = {
    ...ownedContractWhere(actor),
    ...(q
      ? { OR: [{ title: { contains: q } }, { counterparty: { contains: q } }] }
      : {}),
    ...(status ? { status } : {}),
    ...(type ? { type } : {}),
    ...(queue === "review" ? { status: { in: ["in-review", "flagged"] } } : {}),
  };
  const contracts = await prisma.contract.findMany({
    where,
    orderBy: { updatedAt: "desc" },
    include: { owner: { select: { name: true } }, _count: { select: { flags: true } } },
  });
  const canCreate = can(actor, "contracts.write_own") || can(actor, "contracts.write_all");

  return (
    <div>
      <PageHeader
        kicker="Contracts"
        title="Contract register"
        lede="Filter by status, type, or counterparty. Open a record to run the playbook."
        actions={canCreate ? <Link href="/contracts/new" className={btnPrimary}>New contract</Link> : null}
      />
      <Feedback notice={one(sp.notice)} error={one(sp.error)} />
      <form className="mb-4 grid gap-3 rounded-lg border border-line bg-surface p-4 md:grid-cols-4" method="get">
        <label className="text-sm font-semibold" htmlFor="q">
          Search
          <input id="q" name="q" defaultValue={q} className="field mt-1" />
        </label>
        <label className="text-sm font-semibold" htmlFor="status">
          Status
          <select id="status" name="status" defaultValue={queue === "review" ? "" : status} className="field mt-1">
            <option value="">Any</option>
            {CONTRACT_STATUSES.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </label>
        <label className="text-sm font-semibold" htmlFor="type">
          Type
          <select id="type" name="type" defaultValue={type} className="field mt-1">
            <option value="">Any</option>
            {CONTRACT_TYPES.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </label>
        <div className="flex items-end">
          <button type="submit" className={btnPrimary}>Apply</button>
        </div>
      </form>
      {contracts.length === 0 ? (
        <EmptyState title="No contracts in this view" body="Create one by pasting text, or clear the filters." />
      ) : (
        <div className="overflow-x-auto rounded-lg border border-line bg-surface">
          <table className="w-full min-w-[720px] text-left text-sm">
            <caption className="sr-only">Contracts</caption>
            <thead className="border-b border-line text-muted">
              <tr>
                <th className="px-3 py-2 font-medium">Title</th>
                <th className="px-3 py-2 font-medium">Counterparty</th>
                <th className="px-3 py-2 font-medium">Type</th>
                <th className="px-3 py-2 font-medium">Status</th>
                <th className="px-3 py-2 font-medium">Renewal</th>
                <th className="px-3 py-2 font-medium">Flags</th>
              </tr>
            </thead>
            <tbody>
              {contracts.map((contract) => (
                <tr key={contract.id} className="border-t border-line">
                  <td className="px-3 py-2">
                    <Link href={`/contracts/${contract.id}`} className="font-semibold text-pine">{contract.title}</Link>
                    {can(actor, "contracts.read_all") ? <p className="text-xs text-muted">{contract.owner.name}</p> : null}
                  </td>
                  <td className="px-3 py-2">{contract.counterparty}</td>
                  <td className="px-3 py-2">{contract.type}</td>
                  <td className="px-3 py-2"><Badge value={contract.status} /></td>
                  <td className="px-3 py-2">{formatDate(contract.renewalDate)}</td>
                  <td className="px-3 py-2">{contract._count.flags}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
