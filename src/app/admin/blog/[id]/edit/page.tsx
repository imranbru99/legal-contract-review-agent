import { notFound } from "next/navigation";
import { BlogForm } from "@/components/admin-forms";
import { Feedback, PageHeader } from "@/components/ui";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { saveBlogPost } from "@/server/content-actions";
import { one } from "@/lib/validators";

export default async function EditBlogPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("blog.write");
  const { id } = await params;
  const sp = await searchParams;
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) notFound();
  return (
    <div>
      <PageHeader title="Edit journal post" />
      <Feedback error={one(sp.error)} />
      <BlogForm action={saveBlogPost} post={post} />
    </div>
  );
}
