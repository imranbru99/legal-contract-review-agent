import Link from "next/link";
import { deleteContract } from "@/server/contract-actions";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { Badge, EmptyState, Feedback, PageHeader, btnDanger, btnPrimary, btnSecondary } from "@/components/ui";
import { can } from "@/lib/access";
import { requirePermission } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { one } from "@/lib/validators";

export default async function AdminContractsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const actor = await requirePermission("contracts.read_all");
  const sp = await searchParams;
  const q = one(sp.q)?.trim() || "";
  const contracts = await prisma.contract.findMany({
    where: q ? { OR: [{ title: { contains: q } }, { counterparty: { contains: q } }] } : undefined,
    include: { owner: { select: { name: true } } },
    orderBy: { updatedAt: "desc" },
  });
  return (
    <div>
      <PageHeader
        title="Contracts"
        lede="Create, edit, and delete every contract in the workspace."
        actions={can(actor, "contracts.write_all") ? <Link className={btnPrimary} href="/admin/contracts/new">New contract</Link> : null}
      />
      <Feedback notice={one(sp.notice)} error={one(sp.error)} />
      <form method="get" className="mb-4 flex gap-2">
        <label className="sr-only" htmlFor="q">Search contracts</label>
        <input id="q" name="q" defaultValue={q} placeholder="Title or counterparty" className="field max-w-sm" />
        <button type="submit" className={btnSecondary}>Search</button>
      </form>
      {contracts.length === 0 ? <EmptyState title="No contracts" body="Add the first record from intake." /> : (
        <div className="overflow-x-auto rounded-lg border border-line bg-surface">
          <table className="w-full min-w-[760px] text-left text-sm">
            <caption className="sr-only">All contracts</caption>
            <thead className="text-muted">
              <tr>
                <th className="px-3 py-2">Title</th>
                <th className="px-3 py-2">Owner</th>
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2">Renewal</th>
                <th className="px-3 py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {contracts.map((contract) => (
                <tr key={contract.id} className="border-t border-line">
                  <td className="px-3 py-2">
                    <Link href={`/contracts/${contract.id}`} className="font-semibold text-pine">{contract.title}</Link>
                    <p className="text-xs text-muted">{contract.counterparty} · {contract.type}</p>
                  </td>
                  <td className="px-3 py-2">{contract.owner.name}</td>
                  <td className="px-3 py-2"><Badge value={contract.status} /></td>
                  <td className="px-3 py-2">{formatDate(contract.renewalDate)}</td>
                  <td className="px-3 py-2">
                    <div className="flex flex-wrap gap-2">
                      <Link href={`/admin/contracts/${contract.id}/edit`} className={btnSecondary}>Edit</Link>
                      {can(actor, "contracts.delete") ? (
                        <form action={deleteContract}>
                          <input type="hidden" name="id" value={contract.id} />
                          <ConfirmSubmit label="Delete" message="Delete this contract and its clauses, flags, and assignments?" className={btnDanger} />
                        </form>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
