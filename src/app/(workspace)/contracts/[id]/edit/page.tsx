import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { ContractForm } from "@/components/contract-form";
import { Feedback, PageHeader } from "@/components/ui";
import { canWriteContract } from "@/lib/access";
import { requireActor } from "@/lib/auth";
import { toDateInput } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { updateContract } from "@/server/contract-actions";
import { one } from "@/lib/validators";

type Params = { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export const metadata: Metadata = { title: "Edit contract" };

export default async function EditContractPage({ params, searchParams }: Params) {
  const actor = await requireActor();
  const { id } = await params;
  const sp = await searchParams;
  const contract = await prisma.contract.findUnique({ where: { id } });
  if (!contract) notFound();
  if (!canWriteContract(actor, contract.ownerId)) redirect("/403");
  return (
    <div>
      <PageHeader kicker="Intake" title="Edit contract" lede="Saving the text does not refresh flags. Run review again after a wording change." />
      <Feedback error={one(sp.error)} />
      <ContractForm
        action={updateContract}
        from="user"
        cancelHref={`/contracts/${contract.id}`}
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
