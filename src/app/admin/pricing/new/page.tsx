import { PricingForm } from "@/components/admin-forms";
import { Feedback, PageHeader } from "@/components/ui";
import { requirePermission } from "@/lib/auth";
import { savePricingPlan } from "@/server/content-actions";
import { one } from "@/lib/validators";

export default async function NewPricingPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("pricing.write");
  const sp = await searchParams;
  return (
    <div>
      <PageHeader title="New pricing plan" />
      <Feedback error={one(sp.error)} />
      <PricingForm action={savePricingPlan} />
    </div>
  );
}
