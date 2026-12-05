import { BlogForm } from "@/components/admin-forms";
import { Feedback, PageHeader } from "@/components/ui";
import { requirePermission } from "@/lib/auth";
import { saveBlogPost } from "@/server/content-actions";
import { one } from "@/lib/validators";

export default async function NewBlogPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("blog.write");
  const sp = await searchParams;
  return (
    <div>
      <PageHeader title="New journal post" />
      <Feedback error={one(sp.error)} />
      <BlogForm action={saveBlogPost} />
    </div>
  );
}
