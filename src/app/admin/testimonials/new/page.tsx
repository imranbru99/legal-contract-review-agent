import { TestimonialForm } from "@/components/admin-forms";
import { Feedback, PageHeader } from "@/components/ui";
import { requirePermission } from "@/lib/auth";
import { saveTestimonial } from "@/server/content-actions";
import { one } from "@/lib/validators";

export default async function NewTestimonialPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("testimonials.write");
  const sp = await searchParams;
  return (
    <div>
      <PageHeader title="New testimonial" />
      <Feedback error={one(sp.error)} />
      <TestimonialForm action={saveTestimonial} />
    </div>
  );
}
