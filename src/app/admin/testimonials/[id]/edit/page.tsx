import { notFound } from "next/navigation";
import { TestimonialForm } from "@/components/admin-forms";
import { Feedback, PageHeader } from "@/components/ui";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { saveTestimonial } from "@/server/content-actions";
import { one } from "@/lib/validators";

export default async function EditTestimonialPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("testimonials.write");
  const { id } = await params;
  const sp = await searchParams;
  const item = await prisma.testimonial.findUnique({ where: { id } });
  if (!item) notFound();
  return (
    <div>
      <PageHeader title="Edit testimonial" />
      <Feedback error={one(sp.error)} />
      <TestimonialForm action={saveTestimonial} item={item} />
    </div>
  );
}
