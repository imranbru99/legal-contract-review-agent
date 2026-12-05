import Link from "next/link";
import { deleteBlogPost } from "@/server/content-actions";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { EmptyState, Feedback, PageHeader, btnDanger, btnPrimary, btnSecondary } from "@/components/ui";
import { requirePermission } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { one } from "@/lib/validators";

export default async function AdminBlogPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("blog.write");
  const sp = await searchParams;
  const posts = await prisma.blogPost.findMany({ orderBy: { updatedAt: "desc" } });
  return (
    <div>
      <PageHeader title="Journal" actions={<Link href="/admin/blog/new" className={btnPrimary}>New post</Link>} />
      <Feedback notice={one(sp.notice)} error={one(sp.error)} />
      {posts.length === 0 ? <EmptyState title="No posts" body="Write the first operating note." /> : (
        <ul className="space-y-3">
          {posts.map((post) => (
            <li key={post.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-surface p-4">
              <div>
                <p className="font-semibold">{post.title}</p>
                <p className="text-xs text-muted">{post.published ? `Published ${formatDate(post.publishedAt)}` : "Draft"} · /blog/{post.slug}</p>
              </div>
              <div className="flex gap-2">
                <Link className={btnSecondary} href={`/admin/blog/${post.id}/edit`}>Edit</Link>
                <form action={deleteBlogPost}>
                  <input type="hidden" name="id" value={post.id} />
                  <ConfirmSubmit className={btnDanger} label="Delete" message="Delete this post?" />
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
