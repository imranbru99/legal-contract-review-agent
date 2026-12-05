import { notFound } from "next/navigation";
import { ClauseForm } from "@/components/admin-forms";
import { Feedback, PageHeader } from "@/components/ui";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { saveClause } from "@/server/admin-actions";
import { one } from "@/lib/validators";

export default async function EditClausePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("clauses.write");
  const { id } = await params;
  const sp = await searchParams;
  const clause = await prisma.clause.findUnique({ where: { id } });
  if (!clause) notFound();
  const contracts = await prisma.contract.findMany({ orderBy: { title: "asc" }, select: { id: true, title: true } });
  return (
    <div>
      <PageHeader title="Edit clause" />
      <Feedback error={one(sp.error)} />
      <ClauseForm action={saveClause} contracts={contracts} clause={clause} />
    </div>
  );
}
