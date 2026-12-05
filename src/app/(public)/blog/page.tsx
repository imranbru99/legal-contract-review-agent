import type { Metadata } from "next";
import Link from "next/link";
import { formatDate } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { EmptyState, panel } from "@/components/ui";

export const metadata: Metadata = {
  title: "Journal",
  description: "Notes on playbook reviews, renewal calendars, and how legal operations teams run a contract queue.",
};

export default async function BlogPage() {
  const posts = await prisma.blogPost.findMany({
    where: { published: true },
    orderBy: { publishedAt: "desc" },
  });
  return (
    <article className="mx-auto max-w-3xl px-4 py-14">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-copper">Journal</p>
      <h1 className="mt-2 font-serif text-4xl">Operating notes for the contract queue</h1>
      <div className="mt-8 space-y-4">
        {posts.length === 0 ? (
          <EmptyState title="No posts yet" body="Published journal entries will show up here." />
        ) : (
          posts.map((post) => (
            <article key={post.id} className={`${panel} p-5`}>
              <p className="text-xs text-muted">{formatDate(post.publishedAt)}</p>
              <h2 className="mt-1 font-serif text-2xl">
                <Link href={`/blog/${post.slug}`}>{post.title}</Link>
              </h2>
              <p className="mt-2 text-sm text-muted">{post.excerpt}</p>
            </article>
          ))
        )}
      </div>
    </article>
  );
}
