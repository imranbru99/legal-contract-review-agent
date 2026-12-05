import { notFound } from "next/navigation";
import { PricingForm } from "@/components/admin-forms";
import { Feedback, PageHeader } from "@/components/ui";
import { requirePermission } from "@/lib/auth";
import { parseFeatures } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { savePricingPlan } from "@/server/content-actions";
import { one } from "@/lib/validators";

export default async function EditPricingPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("pricing.write");
  const { id } = await params;
  const sp = await searchParams;
  const plan = await prisma.pricingPlan.findUnique({ where: { id } });
  if (!plan) notFound();
  return (
    <div>
      <PageHeader title="Edit pricing plan" />
      <Feedback error={one(sp.error)} />
      <PricingForm action={savePricingPlan} plan={{ ...plan, features: parseFeatures(plan.features).join("\n") }} />
    </div>
  );
}
