import type { Metadata } from "next";
import Link from "next/link";
import { APP_NAME } from "@/lib/constants";
import { formatMoney, parseFeatures } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { btnPrimary, btnSecondary, panel } from "@/components/ui";

export const metadata: Metadata = {
  title: { absolute: APP_NAME },
  description:
    "A legal operations desk for contract intake, playbook risk flags, reviewer assignment, and renewal tracking.",
};

export default async function HomePage() {
  const [rules, plans, quotes, posts] = await Promise.all([
    prisma.playbookRule.findMany({ where: { active: true }, orderBy: { severity: "desc" }, take: 6 }),
    prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.testimonial.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" } }),
    prisma.blogPost.findMany({
      where: { published: true },
      orderBy: { publishedAt: "desc" },
      take: 2,
      select: { slug: true, title: true, excerpt: true },
    }),
  ]);

  return (
    <div>
      <section className="mx-auto grid max-w-6xl gap-10 px-4 py-16 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-copper">Legal operations desk</p>
          <h1 className="mt-3 max-w-xl font-serif text-5xl leading-tight">
            Put the playbook on the contract before counsel opens a redline.
          </h1>
          <p className="mt-4 max-w-xl text-lg text-muted">
            Sales drops in an NDA, an MSA, a statement of work, or an employment letter. The desk splits the text, matches liability, termination, payment, auto-renewal, and jurisdiction rules, then keeps the decision trail.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/register" className={btnPrimary}>
              Open a desk
            </Link>
            <Link href="/features" className={btnSecondary}>
              See the workflow
            </Link>
          </div>
        </div>
        <div className={`${panel} p-5`}>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">Active playbook positions</p>
          <ul className="mt-4 space-y-3">
            {rules.map((rule) => (
              <li key={rule.id} className="border-b border-line pb-3 last:border-0">
                <p className="text-sm font-semibold">{rule.title}</p>
                <p className="text-xs uppercase tracking-wide text-copper">{rule.severity} · {rule.code}</p>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-muted">{rules.length === 0 ? "No rules published yet." : `${rules.length} shown from the live playbook.`}</p>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-4 px-4 pb-16 md:grid-cols-3">
        {[
          ["1. Intake", "Paste the agreement. The original text stays on the record with the counterparty, type, and dates."],
          ["2. Playbook", "Run review queues a CONTRACT_REVIEW job, splits clauses, and writes a flag for each keyword match."],
          ["3. Decision", "Assign counsel, accept or resolve each flag with a note, and watch the renewal date."],
        ].map(([title, body]) => (
          <article key={title} className={`${panel} p-5`}>
            <h2 className="font-serif text-2xl">{title}</h2>
            <p className="mt-2 text-sm leading-6 text-muted">{body}</p>
          </article>
        ))}
      </section>

      <section className="border-y border-line bg-surface">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-14 lg:grid-cols-2">
          <div>
            <h2 className="font-serif text-3xl">Five places contracts usually drift</h2>
            <ul className="mt-4 space-y-3 text-sm leading-6">
              <li><strong>Liability.</strong> Unlimited exposure, consequential damages, and broad indemnity.</li>
              <li><strong>Termination.</strong> One-sided convenience rights and thin wind-down language.</li>
              <li><strong>Payment.</strong> Net 90 collection and aggressive monthly interest.</li>
              <li><strong>Auto-renewal.</strong> A term that rolls without a real notice window.</li>
              <li><strong>Jurisdiction.</strong> Foreign governing law and an exclusive venue away from home.</li>
            </ul>
          </div>
          <div>
            <h2 className="font-serif text-3xl">What the desk records</h2>
            <p className="mt-4 text-sm leading-6 text-muted">
              Every review, status change, flag decision, assignment, and settings edit lands in the audit log. Permissions live in the database, so counsel can run the queue without gaining the right to delete users or rewrite roles. A feature flag pauses the playbook without taking the workspace offline.
            </p>
            <Link href="/about" className="mt-4 inline-flex font-semibold text-pine">
              How teams use the desk
            </Link>
          </div>
        </div>
      </section>

      {quotes.length > 0 ? (
        <section className="mx-auto max-w-6xl px-4 py-14">
          <h2 className="font-serif text-3xl">From the desks already running it</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {quotes.map((quote) => (
              <figure key={quote.id} className={`${panel} p-5`}>
                <blockquote className="text-sm leading-6">“{quote.quote}”</blockquote>
                <figcaption className="mt-3 text-sm text-muted">
                  {quote.author}, {quote.role}, {quote.company}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      ) : null}

      <section className="mx-auto max-w-6xl px-4 pb-14">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-serif text-3xl">List prices</h2>
          <Link href="/pricing" className="text-sm font-semibold text-pine">
            Compare plans
          </Link>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {plans.map((plan) => (
            <article key={plan.id} className={`${panel} p-5 ${plan.highlighted ? "ring-2 ring-pine" : ""}`}>
              <h3 className="font-serif text-2xl">{plan.name}</h3>
              <p className="mt-2 font-semibold">{formatMoney(plan.priceCents, plan.interval)}</p>
              <p className="mt-2 text-sm text-muted">{plan.description}</p>
              <ul className="mt-3 space-y-1 text-sm">
                {parseFeatures(plan.features).slice(0, 4).map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      {posts.length > 0 ? (
        <section className="mx-auto max-w-6xl px-4 pb-8">
          <h2 className="font-serif text-3xl">From the journal</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {posts.map((post) => (
              <article key={post.slug} className={`${panel} p-5`}>
                <h3 className="font-serif text-2xl">
                  <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                </h3>
                <p className="mt-2 text-sm text-muted">{post.excerpt}</p>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            name: APP_NAME,
            applicationCategory: "BusinessApplication",
            operatingSystem: "Web",
            description: "Contract intake, playbook risk flags, reviewer assignment, and renewal tracking.",
          }),
        }}
      />
    </div>
  );
}
