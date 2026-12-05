import { ClauseForm } from "@/components/admin-forms";
import { Feedback, PageHeader } from "@/components/ui";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { saveClause } from "@/server/admin-actions";
import { one } from "@/lib/validators";

export default async function NewClausePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("clauses.write");
  const sp = await searchParams;
  const contracts = await prisma.contract.findMany({ orderBy: { title: "asc" }, select: { id: true, title: true } });
  return (
    <div>
      <PageHeader title="New clause" />
      <Feedback error={one(sp.error)} />
      {contracts.length === 0 ? <p>Create a contract first.</p> : <ClauseForm action={saveClause} contracts={contracts} />}
    </div>
  );
}
