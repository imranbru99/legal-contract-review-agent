import Link from "next/link";
import { deletePricingPlan } from "@/server/content-actions";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { EmptyState, Feedback, PageHeader, btnDanger, btnPrimary, btnSecondary } from "@/components/ui";
import { requirePermission } from "@/lib/auth";
import { formatMoney } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { one } from "@/lib/validators";

export default async function AdminPricingPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("pricing.write");
  const sp = await searchParams;
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div>
      <PageHeader title="Pricing" lede="These plans render on the public pricing page. The desk does not charge a card." actions={<Link href="/admin/pricing/new" className={btnPrimary}>New plan</Link>} />
      <Feedback notice={one(sp.notice)} error={one(sp.error)} />
      {plans.length === 0 ? <EmptyState title="No plans" body="Add a plan so the public page has something to show." /> : (
        <ul className="space-y-3">
          {plans.map((plan) => (
            <li key={plan.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-surface p-4">
              <div>
                <p className="font-semibold">{plan.name}</p>
                <p className="text-sm text-muted">{formatMoney(plan.priceCents, plan.interval)}{plan.highlighted ? " · highlighted" : ""}</p>
              </div>
              <div className="flex gap-2">
                <Link className={btnSecondary} href={`/admin/pricing/${plan.id}/edit`}>Edit</Link>
                <form action={deletePricingPlan}>
                  <input type="hidden" name="id" value={plan.id} />
                  <ConfirmSubmit className={btnDanger} label="Delete" message="Delete this plan?" />
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
