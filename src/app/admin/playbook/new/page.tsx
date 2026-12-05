import { PlaybookForm } from "@/components/admin-forms";
import { Feedback, PageHeader } from "@/components/ui";
import { requirePermission } from "@/lib/auth";
import { savePlaybookRule } from "@/server/admin-actions";
import { one } from "@/lib/validators";

export default async function NewRulePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("playbook.write");
  const sp = await searchParams;
  return (
    <div>
      <PageHeader title="New playbook rule" lede="A pattern is a case-insensitive phrase. Use a vertical bar for alternatives." />
      <Feedback error={one(sp.error)} />
      <PlaybookForm action={savePlaybookRule} />
    </div>
  );
}
