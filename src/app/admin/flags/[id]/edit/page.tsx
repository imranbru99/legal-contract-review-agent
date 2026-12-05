import { notFound } from "next/navigation";
import { FlagForm } from "@/components/admin-forms";
import { Feedback, PageHeader } from "@/components/ui";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { saveFlag } from "@/server/admin-actions";
import { one } from "@/lib/validators";

export default async function EditFlagPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("flags.write");
  const { id } = await params;
  const sp = await searchParams;
  const flag = await prisma.riskFlag.findUnique({ where: { id } });
  if (!flag) notFound();
  const [contracts, clauses] = await Promise.all([
    prisma.contract.findMany({ orderBy: { title: "asc" }, select: { id: true, title: true } }),
    prisma.clause.findMany({ include: { contract: { select: { title: true } } }, orderBy: { position: "asc" } }),
  ]);
  return (
    <div>
      <PageHeader title="Edit flag" />
      <Feedback error={one(sp.error)} />
      <FlagForm
        action={saveFlag}
        flag={flag}
        contracts={contracts}
        clauses={clauses.map((clause) => ({ id: clause.id, heading: clause.heading, contractTitle: clause.contract.title }))}
      />
    </div>
  );
}
