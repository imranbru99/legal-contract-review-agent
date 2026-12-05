import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RichText } from "@/components/rich-text";
import { formatDate } from "@/lib/format";
import { prisma } from "@/lib/prisma";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.blogPost.findFirst({ where: { slug, published: true } });
  if (!post) return { title: "Journal" };
  return { title: post.title, description: post.excerpt };
}

export default async function BlogPostPage({ params }: Params) {
  const { slug } = await params;
  const post = await prisma.blogPost.findFirst({
    where: { slug, published: true },
    include: { author: { select: { name: true } } },
  });
  if (!post) notFound();
  return (
    <article className="mx-auto max-w-3xl px-4 py-14">
      <p className="text-xs text-muted">
        {formatDate(post.publishedAt)}
        {post.author ? ` · ${post.author.name}` : ""}
      </p>
      <h1 className="mt-2 font-serif text-4xl">{post.title}</h1>
      <p className="mt-4 text-lg text-muted">{post.excerpt}</p>
      <div className="mt-8">
        <RichText text={post.content} />
      </div>
      <p className="mt-8">
        <Link href="/blog" className="font-semibold text-pine">
          Back to the journal
        </Link>
      </p>
    </article>
  );
}
