import type { Metadata } from "next";
import Link from "next/link";
import { Search, Calendar, User, Tag, ArrowRight, Star, Pin, Newspaper } from "lucide-react";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/utils";
import PageTransition from "@/components/layout/PageTransition";
import NewsSearchFilter from "./NewsSearchFilter";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "News & Articles | Dragon Up",
  description:
    "Explore the latest gaming news, pro Free Fire guides, esports announcements, and community updates from Dragon Up.",
  alternates: { canonical: "/news" },
  openGraph: {
    title: "News & Articles | Dragon Up",
    description:
      "Explore the latest gaming news, pro Free Fire guides, esports announcements, and community updates from Dragon Up.",
    url: `${process.env.NEXT_PUBLIC_SITE_URL || "https://dragonup.com"}/news`,
    siteName: "Dragon Up",
    type: "website",
  },
};

interface NewsPageProps {
  searchParams: Promise<{
    search?: string;
    category?: string;
  }>;
}

export default async function NewsPage({ searchParams }: NewsPageProps) {
  const params = await searchParams;
  const search = params.search?.trim() || "";
  const category = params.category?.trim() || "";

  // ─── Query ONLY Published Articles ────────────────────────────────
  const whereCondition: Record<string, any> = {
    status: "PUBLISHED",
  };

  if (category && category !== "all") {
    whereCondition.category = category;
  }

  if (search) {
    whereCondition.OR = [
      { title: { contains: search, mode: "insensitive" } },
      { excerpt: { contains: search, mode: "insensitive" } },
      { category: { contains: search, mode: "insensitive" } },
      { authorName: { contains: search, mode: "insensitive" } },
    ];
  }

  const [articles, distinctCategories] = await Promise.all([
    db.newsArticle.findMany({
      where: whereCondition,
      select: {
        id: true,
        title: true,
        slug: true,
        excerpt: true,
        coverImage: true,
        category: true,
        authorName: true,
        isFeatured: true,
        isPinned: true,
        publishedAt: true,
        createdAt: true,
      },
      orderBy: [
        { isPinned: "desc" },
        { isFeatured: "desc" },
        { publishedAt: "desc" },
        { createdAt: "desc" },
      ],
    }),
    db.newsArticle.findMany({
      where: { status: "PUBLISHED" },
      select: { category: true },
      distinct: ["category"],
    }),
  ]);

  const categories = distinctCategories.map((c) => c.category);

  const featuredArticle = articles.length > 0 ? articles[0] : null;
  const gridArticles = articles.length > 0 ? articles.slice(1) : [];

  return (
    <PageTransition>
      <div className="min-h-screen pt-24 pb-16 bg-dragon-bg-900">
        {/* Ambient background glow */}
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-dragon-neon/5 blur-[120px] pointer-events-none -z-10" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header Banner */}
          <div className="text-center max-w-3xl mx-auto mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-dragon-neon/10 border border-dragon-neon/20 text-dragon-neon text-xs font-heading uppercase tracking-wider mb-4">
              <Newspaper className="w-3.5 h-3.5" />
              Community Hub
            </div>
            <h1 className="font-heading text-4xl sm:text-5xl font-extrabold text-dragon-text tracking-tight mb-4">
              News & Articles
            </h1>
            <p className="text-dragon-text-secondary text-base sm:text-lg leading-relaxed">
              Latest updates, stories, guides, and community announcements from Dragon Up.
            </p>
          </div>

          {/* Search & Category Filter Control */}
          <div className="mb-12">
            <NewsSearchFilter
              currentSearch={search}
              currentCategory={category}
              availableCategories={categories}
            />
          </div>

          {/* If No Published Articles Match */}
          {articles.length === 0 ? (
            <div className="glass-card rounded-2xl p-16 text-center max-w-lg mx-auto">
              <div className="w-16 h-16 rounded-full bg-dragon-neon/10 border border-dragon-neon/20 flex items-center justify-center mx-auto mb-4 text-dragon-neon">
                <Newspaper className="w-8 h-8" />
              </div>
              <h2 className="font-heading text-xl font-bold text-dragon-text mb-2">
                No Published Stories Yet
              </h2>
              <p className="text-dragon-text-muted text-sm mb-6">
                {search || category
                  ? "No published articles found matching your search criteria."
                  : "Check back soon for new guides, news, and esports announcements."}
              </p>
              {(search || category) && (
                <Link
                  href="/news"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-dragon-neon/10 text-dragon-neon text-xs font-heading uppercase tracking-wider border border-dragon-neon/20 hover:bg-dragon-neon/20 transition-colors"
                >
                  Clear Filters
                </Link>
              )}
            </div>
          ) : (
            <>
              {/* Featured Article Card */}
              {featuredArticle && !search && !category && (
                <div className="mb-12">
                  <div className="text-xs font-heading uppercase tracking-wider text-dragon-neon mb-3 flex items-center gap-2">
                    <Star className="w-4 h-4 fill-dragon-neon" />
                    Featured Story
                  </div>
                  <Link
                    href={`/news/${featuredArticle.slug}`}
                    className="group glass-card rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 border border-dragon-neon/20 hover:border-dragon-neon/50 transition-all duration-300 shadow-xl shadow-black/40"
                  >
                    {/* Hero Image */}
                    <div className="lg:col-span-7 relative min-h-[280px] sm:min-h-[360px] bg-dragon-bg-600 overflow-hidden">
                      {featuredArticle.coverImage ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={featuredArticle.coverImage}
                          alt={featuredArticle.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-dragon-bg-800 to-dragon-bg-700 p-8 text-center">
                          <Newspaper className="w-16 h-16 text-dragon-neon/40 mb-3" />
                          <span className="font-heading text-lg font-bold text-dragon-text-muted">
                            Dragon Up News
                          </span>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-dragon-bg-900/90 via-transparent to-transparent lg:hidden" />
                    </div>

                    {/* Content */}
                    <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 mb-4">
                          <span className="px-2.5 py-1 rounded-md text-[11px] font-heading uppercase tracking-wider bg-dragon-neon/10 text-dragon-neon border border-dragon-neon/20">
                            {featuredArticle.category}
                          </span>
                          {featuredArticle.isPinned && (
                            <span className="px-2.5 py-1 rounded-md text-[11px] font-heading uppercase tracking-wider bg-blue-500/10 text-blue-400 border border-blue-500/20 flex items-center gap-1">
                              <Pin className="w-3 h-3" /> Pinned
                            </span>
                          )}
                        </div>

                        <h2 className="font-heading text-2xl sm:text-3xl font-bold text-dragon-text group-hover:text-dragon-neon transition-colors leading-tight mb-4">
                          {featuredArticle.title}
                        </h2>

                        {featuredArticle.excerpt && (
                          <p className="text-dragon-text-secondary text-sm sm:text-base leading-relaxed line-clamp-3 mb-6">
                            {featuredArticle.excerpt}
                          </p>
                        )}
                      </div>

                      <div className="pt-4 border-t border-dragon-neon/10 flex items-center justify-between">
                        <div className="flex items-center gap-4 text-xs text-dragon-text-muted">
                          {featuredArticle.authorName && (
                            <span className="flex items-center gap-1.5">
                              <User className="w-3.5 h-3.5" />
                              {featuredArticle.authorName}
                            </span>
                          )}
                          <span className="flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5" />
                            {formatDate(featuredArticle.publishedAt || featuredArticle.createdAt)}
                          </span>
                        </div>

                        <span className="text-dragon-neon text-xs font-heading uppercase tracking-wider flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                          Read Article <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                  </Link>
                </div>
              )}

              {/* Articles Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {(search || category ? articles : gridArticles).map((article) => (
                  <Link
                    key={article.id}
                    href={`/news/${article.slug}`}
                    className="group glass-card rounded-xl overflow-hidden flex flex-col border border-dragon-neon/10 hover:border-dragon-neon/40 transition-all duration-300"
                  >
                    {/* Cover image container */}
                    <div className="relative h-48 bg-dragon-bg-600 overflow-hidden">
                      {article.coverImage ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={article.coverImage}
                          alt={article.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-dragon-bg-800 to-dragon-bg-700">
                          <Newspaper className="w-10 h-10 text-dragon-neon/30" />
                        </div>
                      )}
                      <div className="absolute top-3 left-3 flex gap-2">
                        <span className="px-2.5 py-0.5 rounded text-[10px] font-heading uppercase tracking-wider bg-dragon-bg-900/90 text-dragon-neon border border-dragon-neon/20 backdrop-blur-md">
                          {article.category}
                        </span>
                        {article.isPinned && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-heading uppercase tracking-wider bg-blue-900/90 text-blue-300 border border-blue-500/30 backdrop-blur-md">
                            Pinned
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Article Info */}
                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <h3 className="font-heading text-lg font-bold text-dragon-text group-hover:text-dragon-neon transition-colors line-clamp-2 mb-2 leading-snug">
                          {article.title}
                        </h3>
                        {article.excerpt && (
                          <p className="text-dragon-text-secondary text-xs sm:text-sm line-clamp-3 leading-relaxed mb-4">
                            {article.excerpt}
                          </p>
                        )}
                      </div>

                      <div className="pt-3 border-t border-dragon-neon/10 flex items-center justify-between text-xs text-dragon-text-muted">
                        <div className="flex items-center gap-3">
                          {article.authorName && (
                            <span className="truncate max-w-[100px]">{article.authorName}</span>
                          )}
                          <span>{formatDate(article.publishedAt || article.createdAt)}</span>
                        </div>
                        <span className="text-dragon-neon group-hover:translate-x-1 transition-transform flex items-center gap-1 font-heading text-[11px] uppercase">
                          Read <ArrowRight className="w-3 h-3" />
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </PageTransition>
  );
}
