import { ContractForm } from "@/components/contract-form";
import { Feedback, PageHeader } from "@/components/ui";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createContract } from "@/server/contract-actions";
import { one } from "@/lib/validators";

export default async function NewAdminContractPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("contracts.write_all");
  const sp = await searchParams;
  const owners = await prisma.user.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, email: true } });
  return (
    <div>
      <PageHeader title="New contract" lede="Choose an owner if the record belongs to a business user." />
      <Feedback error={one(sp.error)} />
      <ContractForm action={createContract} from="admin" cancelHref="/admin/contracts" owners={owners} />
    </div>
  );
}
