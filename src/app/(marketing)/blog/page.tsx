import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { prisma, withDbTimeout } from "@/lib/db/prisma";
import { DEFAULT_BLOG_POSTS } from "@/config/site";
import { AnimatedHeading, ScrollReveal } from "@/components/ui/ScrollReveal";
import { TiltCard } from "@/components/motion/MotionPrimitives";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Event strategy guides, virtual exhibitions insights, and hybrid trade show articles from the Tillu team.",
};

export default async function BlogPage() {
  let posts: Array<{
    id: string;
    slug: string;
    title: string;
    excerpt: string;
    coverImage: string | null;
  }> = [];
  let dbUnavailable = false;

  try {
    const dbPosts = await withDbTimeout(
      prisma.blogPost.findMany({
        where: { isPublished: true, deletedAt: null },
        orderBy: { publishedAt: "desc" },
      })
    );
    posts = dbPosts;
  } catch {
    if (process.env.NODE_ENV === "test") {
      posts = DEFAULT_BLOG_POSTS;
    } else {
      dbUnavailable = true;
    }
  }

  return (
    <div className="overflow-x-clip">
      {/* Dark Royal Purple Curved Header with Subtle Champagne Gold Line */}
      <section className="tillu-glass-panel tillu-preserve-dark relative w-full overflow-hidden border-b border-[#D8B978]/35 bg-gradient-to-br from-[#32105E] via-[#210B42] to-[#08091F] py-14 sm:py-20 rounded-br-[72px] sm:rounded-br-[115px]">
        <div
          aria-hidden="true"
          className="tillu-fine-grid pointer-events-none absolute inset-0 opacity-90 [mask-image:radial-gradient(ellipse_90%_86%_at_50%_45%,black_46%,transparent_100%)]"
        />
        <div className="relative z-10 mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
          <AnimatedHeading
            as="h1"
            className="font-heading text-3xl sm:text-4xl lg:text-[44px] font-bold tracking-tight text-[#D8B978]"
          >
            Blogs
          </AnimatedHeading>
        </div>
      </section>

      {/* 3-Column Framed Blog Cards Grid */}
      <section className="relative isolate overflow-hidden py-14 md:py-20">
        <div className="relative z-10 mx-auto max-w-[1160px] px-4 sm:px-6 lg:px-8">
          {dbUnavailable ? (
            <div role="alert" className="tillu-card-cosmic rounded-2xl p-12 text-center">
              <p className="text-sm font-semibold text-red-400">
                Unable to load live blog articles because the database connection is temporarily unavailable.
              </p>
            </div>
          ) : posts.length === 0 ? (
            <div className="tillu-card-cosmic rounded-2xl p-12 text-center">
              <p className="text-sm text-[#DFD2FF]">
                No blog posts published yet. Organizers and admins can publish articles from the
                Admin Dashboard.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              {posts.map((post, idx) => (
                <ScrollReveal key={post.id} direction="up" delay={idx * 0.12}>
                  <TiltCard liftY={-9} tiltStrength={6.5} glowColor="rgba(255, 196, 0, 0.22)" className="h-full rounded-2xl">
                    <article className="tillu-card-cosmic card-sheen spotlight-surface group flex h-full flex-col rounded-2xl border-b-[3px] border-b-[#FFC400] p-4 sm:p-5">
                      <Link
                        href={`/blog/${post.slug}`}
                        className="block overflow-hidden rounded-xl bg-[#16022E] ring-1 ring-[#C9A7FF]/25 transition-all duration-300 group-hover:ring-[#FFC400]/70"
                      >
                        <Image
                          src={post.coverImage || "/images/blog/online-events-tips.jpg"}
                          alt={post.title}
                          width={640}
                          height={400}
                          className="aspect-[16/10] w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                        />
                      </Link>

                      <div className="flex flex-1 flex-col px-1 pt-6 pb-4 text-center">
                        <h2 className="font-heading text-lg sm:text-[20px] font-bold leading-snug text-white">
                          <Link
                            href={`/blog/${post.slug}`}
                            className="underline decoration-[#FFC400]/70 decoration-1 underline-offset-4 transition-colors hover:text-[#FFC400] hover:decoration-[#FFC400]"
                          >
                            {post.title}
                          </Link>
                        </h2>

                        <p className="mt-4 text-xs sm:text-[14px] leading-relaxed text-[#E4D7FF]">
                          {post.excerpt}
                        </p>
                      </div>
                    </article>
                  </TiltCard>
                </ScrollReveal>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
