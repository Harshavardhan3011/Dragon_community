import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, User, Tag, Clock, Newspaper, ArrowRight, Star, Pin } from "lucide-react";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/utils";
import PageTransition from "@/components/layout/PageTransition";
import ArticleShareBar from "./ArticleShareBar";

export const dynamic = "force-dynamic";

interface ArticleDetailPageProps {
  params: Promise<{
    slug: string;
  }>;
}

// ─── Dynamic Metadata Generation ──────────────────────────────────────
export async function generateMetadata({ params }: ArticleDetailPageProps): Promise<Metadata> {
  const { slug } = await params;

  // STRICT REQUIREMENT: Only fetch status = "PUBLISHED"
  const article = await db.newsArticle.findFirst({
    where: {
      slug,
      status: "PUBLISHED",
    },
    select: {
      title: true,
      excerpt: true,
      coverImage: true,
      publishedAt: true,
      authorName: true,
    },
  });

  if (!article) {
    return {
      title: "Article Not Found | Dragon Up",
      description: "The requested article could not be found or is not published.",
    };
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://dragonup.com";
  const canonicalUrl = `${siteUrl}/news/${slug}`;

  return {
    title: `${article.title} | Dragon Up News`,
    description: article.excerpt || `Read ${article.title} on Dragon Up Community Hub.`,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title: article.title,
      description: article.excerpt || `Read ${article.title} on Dragon Up.`,
      url: canonicalUrl,
      siteName: "Dragon Up",
      type: "article",
      publishedTime: article.publishedAt ? article.publishedAt.toISOString() : undefined,
      authors: article.authorName ? [article.authorName] : undefined,
      images: article.coverImage ? [{ url: article.coverImage, alt: article.title }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description: article.excerpt || `Read ${article.title} on Dragon Up.`,
      images: article.coverImage ? [article.coverImage] : undefined,
    },
  };
}

// ─── Page Component ──────────────────────────────────────────────────
export default async function ArticleDetailPage({ params }: ArticleDetailPageProps) {
  const { slug } = await params;

  // ─── STRICT PUBLICATION CHECK ──────────────────────────────────────
  // Direct draft URLs MUST resolve to 404
  const article = await db.newsArticle.findFirst({
    where: {
      slug,
      status: "PUBLISHED",
    },
  });

  if (!article) {
    notFound();
  }

  // Calculate estimated reading time
  const wordCount = article.content.split(/\s+/).filter(Boolean).length;
  const readTimeMinutes = Math.max(1, Math.ceil(wordCount / 200));

  // ─── Fetch Related Stories (Only Published) ─────────────────────────
  const sameCategoryArticles = await db.newsArticle.findMany({
    where: {
      status: "PUBLISHED",
      category: article.category,
      id: { not: article.id },
    },
    select: {
      id: true,
      title: true,
      slug: true,
      excerpt: true,
      coverImage: true,
      category: true,
      publishedAt: true,
      createdAt: true,
    },
    orderBy: { publishedAt: "desc" },
    take: 3,
  });

  let relatedArticles = sameCategoryArticles;

  if (relatedArticles.length < 3) {
    const fallbackArticles = await db.newsArticle.findMany({
      where: {
        status: "PUBLISHED",
        id: {
          notIn: [article.id, ...sameCategoryArticles.map((a) => a.id)],
        },
      },
      select: {
        id: true,
        title: true,
        slug: true,
        excerpt: true,
        coverImage: true,
        category: true,
        publishedAt: true,
        createdAt: true,
      },
      orderBy: { publishedAt: "desc" },
      take: 3 - relatedArticles.length,
    });

    relatedArticles = [...relatedArticles, ...fallbackArticles];
  }

  // Render paragraphs cleanly
  const paragraphs = article.content
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <PageTransition>
      <article className="min-h-screen pt-24 pb-20 bg-dragon-bg-900">
        {/* Ambient background glow */}
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-full max-w-5xl h-96 bg-dragon-neon/5 blur-[120px] pointer-events-none -z-10" />

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Back to News button */}
          <div className="mb-8">
            <Link
              href="/news"
              className="inline-flex items-center gap-2 text-xs font-heading uppercase tracking-wider text-dragon-text-muted hover:text-dragon-neon transition-colors"
            >
              <ArrowLeft className="w-4 h-4" /> Back to News & Articles
            </Link>
          </div>

          {/* Article Header Meta */}
          <header className="mb-8">
            <div className="flex flex-wrap items-center gap-2.5 mb-4">
              <span className="px-3 py-1 rounded-md text-xs font-heading uppercase tracking-wider bg-dragon-neon/10 text-dragon-neon border border-dragon-neon/20">
                <Tag className="w-3 h-3 inline mr-1" />
                {article.category}
              </span>

              {article.isFeatured && (
                <span className="px-2.5 py-1 rounded-md text-xs font-heading uppercase tracking-wider bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center gap-1">
                  <Star className="w-3 h-3 fill-amber-400" /> Featured
                </span>
              )}

              {article.isPinned && (
                <span className="px-2.5 py-1 rounded-md text-xs font-heading uppercase tracking-wider bg-blue-500/10 text-blue-400 border border-blue-500/20 flex items-center gap-1">
                  <Pin className="w-3 h-3" /> Pinned
                </span>
              )}
            </div>

            {/* Title */}
            <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-extrabold text-dragon-text tracking-tight leading-tight mb-6">
              {article.title}
            </h1>

            {/* Author & Published Info */}
            <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-sm text-dragon-text-muted py-4 border-t border-b border-dragon-neon/10">
              {article.authorName && (
                <div className="flex items-center gap-1.5 font-medium text-dragon-text-secondary">
                  <User className="w-4 h-4 text-dragon-neon" />
                  <span>By {article.authorName}</span>
                </div>
              )}

              <div className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-dragon-text-muted" />
                <span>
                  Published {formatDate(article.publishedAt || article.createdAt)}
                </span>
              </div>

              <div className="flex items-center gap-1.5 ml-auto">
                <Clock className="w-4 h-4 text-dragon-text-muted" />
                <span>{readTimeMinutes} min read</span>
              </div>
            </div>
          </header>

          {/* Excerpt callout */}
          {article.excerpt && (
            <div className="glass-card rounded-xl p-6 mb-8 border-l-4 border-l-dragon-neon text-dragon-text-secondary text-base sm:text-lg leading-relaxed italic">
              {article.excerpt}
            </div>
          )}

          {/* Cover Image Container */}
          {article.coverImage && (
            <div className="relative rounded-2xl overflow-hidden mb-10 bg-dragon-bg-900/90 flex items-center justify-center max-h-[600px] shadow-2xl shadow-black/50 border border-dragon-neon/15 p-2 sm:p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={article.coverImage}
                alt={article.title}
                className="w-full h-auto max-h-[560px] object-contain rounded-xl"
              />
            </div>
          )}

          {/* Body Content */}
          <div className="glass-card rounded-2xl p-6 sm:p-10 mb-10 border border-dragon-neon/10">
            <div className="prose prose-invert max-w-none text-dragon-text-secondary text-base sm:text-lg leading-relaxed space-y-6">
              {paragraphs.map((para, idx) => (
                <p key={idx} className="leading-relaxed">
                  {para}
                </p>
              ))}
            </div>
          </div>

          {/* Social Share Bar */}
          <div className="mb-14">
            <ArticleShareBar title={article.title} slug={article.slug} />
          </div>

          {/* Related Articles Section */}
          {relatedArticles.length > 0 && (
            <section className="pt-8 border-t border-dragon-neon/15">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-heading text-xl sm:text-2xl font-bold text-dragon-text flex items-center gap-2">
                  <Newspaper className="w-5 h-5 text-dragon-neon" />
                  Related Stories
                </h2>
                <Link
                  href="/news"
                  className="text-xs font-heading uppercase tracking-wider text-dragon-neon hover:underline flex items-center gap-1"
                >
                  View All <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {relatedArticles.map((rel) => (
                  <Link
                    key={rel.id}
                    href={`/news/${rel.slug}`}
                    className="group glass-card rounded-xl overflow-hidden flex flex-col border border-dragon-neon/10 hover:border-dragon-neon/40 transition-all duration-300"
                  >
                    <div className="relative h-44 bg-dragon-bg-900/90 flex items-center justify-center overflow-hidden p-1">
                      {rel.coverImage ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={rel.coverImage}
                          alt={rel.title}
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-dragon-bg-800 to-dragon-bg-700">
                          <Newspaper className="w-8 h-8 text-dragon-neon/30" />
                        </div>
                      )}
                      <div className="absolute top-2 left-2">
                        <span className="px-2 py-0.5 rounded text-[10px] font-heading uppercase tracking-wider bg-dragon-bg-900/90 text-dragon-neon border border-dragon-neon/20 backdrop-blur-md">
                          {rel.category}
                        </span>
                      </div>
                    </div>

                    <div className="p-4 flex-1 flex flex-col justify-between">
                      <h3 className="font-heading text-sm font-bold text-dragon-text group-hover:text-dragon-neon transition-colors line-clamp-2 mb-2 leading-snug">
                        {rel.title}
                      </h3>
                      <div className="text-[11px] text-dragon-text-muted mt-2 pt-2 border-t border-dragon-neon/10">
                        {formatDate(rel.publishedAt || rel.createdAt)}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </article>
    </PageTransition>
  );
}
