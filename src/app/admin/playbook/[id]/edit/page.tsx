import { notFound } from "next/navigation";
import { PlaybookForm } from "@/components/admin-forms";
import { Feedback, PageHeader } from "@/components/ui";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { savePlaybookRule } from "@/server/admin-actions";
import { one } from "@/lib/validators";

export default async function EditRulePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("playbook.write");
  const { id } = await params;
  const sp = await searchParams;
  const rule = await prisma.playbookRule.findUnique({ where: { id } });
  if (!rule) notFound();
  return (
    <div>
      <PageHeader title="Edit playbook rule" />
      <Feedback error={one(sp.error)} />
      <PlaybookForm action={savePlaybookRule} rule={rule} />
    </div>
  );
}
