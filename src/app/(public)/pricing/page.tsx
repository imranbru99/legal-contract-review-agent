import type { Metadata } from "next";
import Link from "next/link";
import { formatMoney, parseFeatures } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { btnPrimary, btnSecondary, panel } from "@/components/ui";

export const metadata: Metadata = {
  title: "Pricing",
  description: "List prices for Bench, Counsel, and Firmwide workspaces. This desk does not take payment.",
};

export default async function PricingPage() {
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <article className="mx-auto max-w-6xl px-4 py-14">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-copper">Pricing</p>
      <h1 className="mt-2 max-w-2xl font-serif text-4xl">List prices for planning a legal operations rollout.</h1>
      <p className="mt-4 max-w-2xl text-muted">
        These figures are published for budgeting. This workspace does not collect payment. Start a free desk account or write to the team from the contact form.
      </p>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {plans.map((plan) => (
          <article key={plan.id} className={`${panel} flex flex-col p-5 ${plan.highlighted ? "ring-2 ring-pine" : ""}`}>
            <h2 className="font-serif text-3xl">{plan.name}</h2>
            <p className="mt-2 text-lg font-semibold">{formatMoney(plan.priceCents, plan.interval)}</p>
            <p className="mt-2 text-sm text-muted">{plan.description}</p>
            <ul className="mt-4 flex-1 space-y-2 text-sm">
              {parseFeatures(plan.features).map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
            <Link href={plan.interval === "custom" ? "/contact" : "/register"} className={`${plan.highlighted ? btnPrimary : btnSecondary} mt-6`}>
              {plan.interval === "custom" ? "Talk to the desk" : "Create an account"}
            </Link>
          </article>
        ))}
      </div>
    </article>
  );
}
