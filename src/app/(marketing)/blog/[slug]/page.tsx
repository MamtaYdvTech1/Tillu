import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Fragment } from "react";
import { prisma, withDbTimeout } from "@/lib/db/prisma";
import { DEFAULT_BLOG_POSTS } from "@/config/site";
import { AnimatedHeading, ScrollReveal } from "@/components/ui/ScrollReveal";
import {
  ImageReveal,
  TiltCard,
} from "@/components/motion/MotionPrimitives";

export const dynamic = "force-dynamic";

type BlogSummary = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  coverImage: string | null;
};

async function findPostAndRecent(slug: string): Promise<{
  post: BlogSummary | null;
  recentPosts: BlogSummary[];
}> {
  try {
    const dbPosts = await withDbTimeout(
      prisma.blogPost.findMany({
        where: { isPublished: true, deletedAt: null },
        orderBy: { publishedAt: "desc" },
      })
    );
    const match = dbPosts.find((p) => p.slug === slug) ?? null;
    return {
      post: match,
      recentPosts: dbPosts.slice(0, 3),
    };
  } catch {
    if (process.env.NODE_ENV !== "test") {
      return { post: null, recentPosts: [] };
    }
  }

  const recentOrder = [
    DEFAULT_BLOG_POSTS[0],
    DEFAULT_BLOG_POSTS[2],
    DEFAULT_BLOG_POSTS[1],
  ];

  return {
    post: DEFAULT_BLOG_POSTS.find((p) => p.slug === slug) ?? null,
    recentPosts: recentOrder,
  };
}

function renderInlineFormatting(text: string) {
  const tokens = text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g);
  return tokens.map((token, i) => {
    if (token.startsWith("**") && token.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-white">
          {token.slice(2, -2)}
        </strong>
      );
    }
    const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      return (
        <Link
          key={i}
          href={linkMatch[2]}
          className="font-semibold text-[#FFC400] hover:underline"
        >
          {linkMatch[1]}
        </Link>
      );
    }
    return <Fragment key={i}>{token}</Fragment>;
  });
}

function renderArticleBlocks(content: string) {
  return content.split("\n\n").map((block, idx) => {
    const trimmed = block.trim();
    if (!trimmed) return null;

    if (trimmed.startsWith("### ")) {
      const newlineIndex = trimmed.indexOf("\n");
      const headingText =
        newlineIndex === -1 ? trimmed.slice(4) : trimmed.slice(4, newlineIndex);
      const bodyText =
        newlineIndex === -1 ? "" : trimmed.slice(newlineIndex + 1).trim();

      return (
        <div key={idx} className="pt-2">
          <h3 className="font-heading text-base sm:text-lg font-bold text-[#FFC400]">
            {headingText}
          </h3>
          {bodyText && (
            <div className="mt-1.5 space-y-2 text-xs sm:text-[13.5px] leading-relaxed text-[#E4D7FF]">
              {bodyText.split("\n").map((line, lIdx) => (
                <p key={lIdx}>{renderInlineFormatting(line)}</p>
              ))}
            </div>
          )}
        </div>
      );
    }

    const lines = trimmed.split("\n");
    const isNumberedList = lines.every((l) => /^\d+\.\s/.test(l) || !l.startsWith("- "));
    const startsWithNumber = /^\d+\.\s/.test(lines[0]);

    if (startsWithNumber && isNumberedList) {
      const items: Array<{ heading: string; body: string[] }> = [];
      for (const line of lines) {
        if (/^\d+\.\s/.test(line)) {
          items.push({ heading: line, body: [] });
        } else if (items.length > 0) {
          items[items.length - 1].body.push(line);
        }
      }
      return (
        <ol key={idx} className="space-y-3 pl-4 text-xs sm:text-[13.5px] leading-relaxed text-[#E4D7FF]">
          {items.map((item, itemIdx) => (
            <li key={itemIdx}>
              <div>{renderInlineFormatting(item.heading)}</div>
              {item.body.map((bLine, bIdx) => (
                <p key={bIdx} className="mt-1 pl-3">
                  {renderInlineFormatting(bLine)}
                </p>
              ))}
            </li>
          ))}
        </ol>
      );
    }

    if (lines.every((l) => l.startsWith("- "))) {
      return (
        <ul
          key={idx}
          className="list-disc space-y-2 pl-6 text-xs sm:text-[13.5px] leading-relaxed text-[#E4D7FF]"
        >
          {lines.map((line, lineIdx) => (
            <li key={lineIdx}>{renderInlineFormatting(line.slice(2))}</li>
          ))}
        </ul>
      );
    }

    return (
      <div key={idx} className="space-y-2 text-xs sm:text-[13.5px] leading-relaxed text-[#E4D7FF]">
        {lines.map((line, lIdx) => (
          <p key={lIdx}>{renderInlineFormatting(line)}</p>
        ))}
      </div>
    );
  });
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { post } = await findPostAndRecent(slug);
  if (!post) return { title: "Article Not Found" };
  return {
    title: post.title,
    description: post.excerpt,
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { post, recentPosts } = await findPostAndRecent(slug);

  if (!post) {
    notFound();
  }

  return (
    <div className="overflow-x-clip">
      {/* Dark Royal Purple Curved Header with Subtle Champagne Gold Line */}
      <section className="tillu-glass-panel tillu-preserve-dark relative w-full overflow-hidden border-b border-[#D8B978]/35 bg-gradient-to-br from-[#32105E] via-[#210B42] to-[#08091F] py-12 sm:py-16 rounded-br-[72px] sm:rounded-br-[115px]">
        <div className="relative z-10 mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
          <AnimatedHeading
            as="h1"
            className="font-heading text-2xl sm:text-4xl lg:text-[40px] font-bold leading-tight tracking-tight text-[#D8B978]"
          >
            {post.title}
          </AnimatedHeading>
        </div>
      </section>

      {/* Main Article & Recent Blogs Sidebar Container */}
      <section className="relative isolate overflow-hidden py-10 md:py-14">
        <div className="relative z-10 mx-auto max-w-[1160px] px-4 sm:px-6 lg:px-8">
          <div className="tillu-card-cosmic rounded-2xl p-5 sm:p-8 lg:p-10">
            <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
              {/* Article Content */}
              <article className="lg:col-span-8">
                <ImageReveal>
                  <TiltCard liftY={-3} tiltStrength={2.5} glowColor="rgba(255, 196, 0, 0.2)" className="rounded-2xl">
                    <div className="overflow-hidden rounded-2xl border border-[#C9A7FF]/25 bg-[#16022E] shadow-xs">
                      <Image
                        src={post.coverImage || "/images/blog/online-events-tips.jpg"}
                        alt={post.title}
                        width={960}
                        height={560}
                        priority
                        className="aspect-[16/10] w-full object-cover transition-transform duration-500 hover:scale-[1.03]"
                      />
                    </div>
                  </TiltCard>
                </ImageReveal>

                <ScrollReveal direction="up" delay={0.1}>
                  <h2 className="mt-7 font-heading text-xl sm:text-2xl lg:text-[26px] font-bold leading-snug text-white">
                    {post.title}
                  </h2>
                </ScrollReveal>

                <ScrollReveal direction="up" delay={0.16} className="mt-5 space-y-4">
                  {renderArticleBlocks(post.content)}
                </ScrollReveal>
              </article>

              {/* Recent Blogs Sidebar */}
              <aside className="lg:col-span-4" aria-label="Recent Blogs">
                <AnimatedHeading
                  as="h2"
                  className="font-heading text-xl sm:text-2xl font-bold text-[#FFC400]"
                >
                  Recent Blogs
                </AnimatedHeading>

                <ul className="mt-5 space-y-4">
                  {recentPosts.map((recent, idx) => (
                    <ScrollReveal key={recent.id} direction="left" delay={0.08 + idx * 0.08}>
                      <li>
                        <Link
                          href={`/blog/${recent.slug}`}
                          className="group flex items-start gap-3 rounded-xl border border-transparent p-2 -m-1 transition-all duration-200 hover:translate-x-1 hover:border-[#FFC400]/45 hover:bg-[#320966]/70"
                        >
                          <div className="h-14 w-24 shrink-0 overflow-hidden rounded-lg bg-[#16022E] ring-1 ring-[#C9A7FF]/25">
                            <Image
                              src={recent.coverImage || "/images/blog/online-events-tips.jpg"}
                              alt={recent.title}
                              width={160}
                              height={100}
                              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                            />
                          </div>
                          <span className="tillu-link-underline text-xs sm:text-[13px] font-medium leading-snug text-[#EFE7FF] group-hover:text-[#FFC400]">
                            {recent.title}
                          </span>
                        </Link>
                      </li>
                    </ScrollReveal>
                  ))}
                </ul>
              </aside>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
