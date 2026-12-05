import Link from "next/link";
import { deleteFlag } from "@/server/admin-actions";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { Badge, EmptyState, Feedback, PageHeader, btnDanger, btnPrimary, btnSecondary } from "@/components/ui";
import { can } from "@/lib/access";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { one } from "@/lib/validators";

export default async function AdminFlagsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const actor = await requirePermission("flags.read_all");
  const sp = await searchParams;
  const flags = await prisma.riskFlag.findMany({
    include: { contract: { select: { title: true } }, clause: { select: { heading: true } } },
    orderBy: { createdAt: "desc" },
  });
  return (
    <div>
      <PageHeader
        title="Risk flags"
        lede="Manual edits sit beside flags the playbook created. Export sends the current table as CSV."
        actions={
          <div className="flex gap-2">
            {can(actor, "reports.export") ? <a className={btnSecondary} href="/api/flags/export">Export CSV</a> : null}
            {can(actor, "flags.write") ? <Link className={btnPrimary} href="/admin/flags/new">New flag</Link> : null}
          </div>
        }
      />
      <Feedback notice={one(sp.notice)} error={one(sp.error)} />
      {flags.length === 0 ? <EmptyState title="No flags" body="Run a review or add a flag." /> : (
        <div className="overflow-x-auto rounded-lg border border-line bg-surface">
          <table className="w-full min-w-[860px] text-left text-sm">
            <caption className="sr-only">Risk flags</caption>
            <thead className="text-muted">
              <tr>
                <th className="px-3 py-2">Rule</th>
                <th className="px-3 py-2">Contract</th>
                <th className="px-3 py-2">Clause</th>
                <th className="px-3 py-2">Severity</th>
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {flags.map((flag) => (
                <tr key={flag.id} className="border-t border-line">
                  <td className="px-3 py-2 font-semibold">{flag.ruleCode}</td>
                  <td className="px-3 py-2">{flag.contract.title}</td>
                  <td className="px-3 py-2">{flag.clause?.heading || "—"}</td>
                  <td className="px-3 py-2"><Badge value={flag.severity} /></td>
                  <td className="px-3 py-2"><Badge value={flag.status} /></td>
                  <td className="px-3 py-2">
                    <div className="flex gap-2">
                      {can(actor, "flags.write") ? <Link className={btnSecondary} href={`/admin/flags/${flag.id}/edit`}>Edit</Link> : null}
                      {can(actor, "flags.write") ? (
                        <form action={deleteFlag}>
                          <input type="hidden" name="id" value={flag.id} />
                          <ConfirmSubmit className={btnDanger} label="Delete" message="Delete this flag?" />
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
