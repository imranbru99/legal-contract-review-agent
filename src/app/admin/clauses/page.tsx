import Link from "next/link";
import { deleteClause } from "@/server/admin-actions";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { EmptyState, Feedback, PageHeader, btnDanger, btnPrimary, btnSecondary } from "@/components/ui";
import { can } from "@/lib/access";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { one } from "@/lib/validators";

export default async function ClausesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const actor = await requirePermission("clauses.read");
  const sp = await searchParams;
  const clauses = await prisma.clause.findMany({
    include: { contract: { select: { title: true } } },
    orderBy: [{ contractId: "asc" }, { position: "asc" }],
  });
  return (
    <div>
      <PageHeader
        title="Clauses"
        lede="Correct a split or add a clause the heading detector missed. Open flags on a deleted clause are removed."
        actions={can(actor, "clauses.write") ? <Link href="/admin/clauses/new" className={btnPrimary}>New clause</Link> : null}
      />
      <Feedback notice={one(sp.notice)} error={one(sp.error)} />
      {clauses.length === 0 ? <EmptyState title="No clauses yet" body="Run a review or add a clause by hand." /> : (
        <div className="overflow-x-auto rounded-lg border border-line bg-surface">
          <table className="w-full min-w-[720px] text-left text-sm">
            <caption className="sr-only">Clauses</caption>
            <thead className="text-muted"><tr><th className="px-3 py-2">Heading</th><th className="px-3 py-2">Contract</th><th className="px-3 py-2">Position</th><th className="px-3 py-2">Actions</th></tr></thead>
            <tbody>
              {clauses.map((clause) => (
                <tr key={clause.id} className="border-t border-line">
                  <td className="px-3 py-2 font-semibold">{clause.heading}</td>
                  <td className="px-3 py-2">{clause.contract.title}</td>
                  <td className="px-3 py-2">{clause.position + 1}</td>
                  <td className="px-3 py-2">
                    <div className="flex gap-2">
                      {can(actor, "clauses.write") ? <Link className={btnSecondary} href={`/admin/clauses/${clause.id}/edit`}>Edit</Link> : null}
                      {can(actor, "clauses.write") ? (
                        <form action={deleteClause}>
                          <input type="hidden" name="id" value={clause.id} />
                          <ConfirmSubmit className={btnDanger} label="Delete" message="Delete this clause?" />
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
