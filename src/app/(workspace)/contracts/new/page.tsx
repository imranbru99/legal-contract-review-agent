import type { Metadata } from "next";
import { ContractForm } from "@/components/contract-form";
import { Feedback, PageHeader } from "@/components/ui";
import { can } from "@/lib/access";
import { requireActor } from "@/lib/auth";
import { redirect } from "next/navigation";
import { createContract } from "@/server/contract-actions";
import { one } from "@/lib/validators";

export const metadata: Metadata = { title: "New contract", description: "Paste contract text into the desk." };

export default async function NewContractPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const actor = await requireActor();
  if (!can(actor, "contracts.write_own") && !can(actor, "contracts.write_all")) redirect("/403");
  const sp = await searchParams;
  return (
    <div>
      <PageHeader kicker="Intake" title="New contract" lede="Paste the agreement. You can run the playbook from the record after it is saved." />
      <Feedback error={one(sp.error)} />
      <ContractForm action={createContract} from="user" cancelHref="/contracts" />
    </div>
  );
}
