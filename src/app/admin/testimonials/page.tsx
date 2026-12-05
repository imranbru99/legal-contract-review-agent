import Link from "next/link";
import { deleteTestimonial } from "@/server/content-actions";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { EmptyState, Feedback, PageHeader, btnDanger, btnPrimary, btnSecondary } from "@/components/ui";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { one } from "@/lib/validators";

export default async function TestimonialsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("testimonials.write");
  const sp = await searchParams;
  const items = await prisma.testimonial.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div>
      <PageHeader title="Testimonials" actions={<Link href="/admin/testimonials/new" className={btnPrimary}>New testimonial</Link>} />
      <Feedback notice={one(sp.notice)} error={one(sp.error)} />
      {items.length === 0 ? <EmptyState title="No testimonials" body="Add a quote for the public home page." /> : (
        <ul className="space-y-3">
          {items.map((item) => (
            <li key={item.id} className="rounded-lg border border-line bg-surface p-4">
              <p className="text-sm">{item.quote}</p>
              <p className="mt-2 text-xs text-muted">{item.author}, {item.role}, {item.company} · {item.published ? "Published" : "Hidden"}</p>
              <div className="mt-3 flex gap-2">
                <Link className={btnSecondary} href={`/admin/testimonials/${item.id}/edit`}>Edit</Link>
                <form action={deleteTestimonial}>
                  <input type="hidden" name="id" value={item.id} />
                  <ConfirmSubmit className={btnDanger} label="Delete" message="Delete this testimonial?" />
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
