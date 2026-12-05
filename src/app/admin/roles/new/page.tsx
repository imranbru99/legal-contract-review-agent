import { redirect } from "next/navigation";
import { RoleForm } from "@/components/admin-forms";
import { Feedback, PageHeader } from "@/components/ui";
import { can } from "@/lib/access";
import { requirePermission } from "@/lib/auth";
import { saveRole } from "@/server/admin-actions";
import { one } from "@/lib/validators";

export default async function NewRolePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const actor = await requirePermission("roles.read");
  if (!can(actor, "roles.write")) redirect("/403");
  const sp = await searchParams;
  return (
    <div>
      <PageHeader title="New role" lede="Custom roles can receive any permission key. System roles stay in place." />
      <Feedback error={one(sp.error)} />
      <RoleForm action={saveRole} selected={["dashboard.view"]} />
    </div>
  );
}
