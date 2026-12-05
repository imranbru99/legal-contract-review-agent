import { notFound } from "next/navigation";
import { ContractForm } from "@/components/contract-form";
import { Feedback, PageHeader } from "@/components/ui";
import { requirePermission } from "@/lib/auth";
import { toDateInput } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { updateContract } from "@/server/contract-actions";
import { one } from "@/lib/validators";

export default async function EditAdminContractPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("contracts.write_all");
  const { id } = await params;
  const sp = await searchParams;
  const contract = await prisma.contract.findUnique({ where: { id } });
  if (!contract) notFound();
  const owners = await prisma.user.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, email: true } });
  return (
    <div>
      <PageHeader title="Edit contract" lede="Owner, dates, and source text. Open the desk record to run review." />
      <Feedback error={one(sp.error)} />
      <ContractForm
        action={updateContract}
        from="admin"
        cancelHref="/admin/contracts"
        owners={owners}
        contract={{
          id: contract.id,
          title: contract.title,
          counterparty: contract.counterparty,
          type: contract.type,
          rawText: contract.rawText,
          effectiveDate: toDateInput(contract.effectiveDate),
          renewalDate: toDateInput(contract.renewalDate),
          ownerId: contract.ownerId,
        }}
      />
    </div>
  );
}
