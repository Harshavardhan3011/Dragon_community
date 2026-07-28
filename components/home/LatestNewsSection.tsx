import Link from "next/link";
import { Newspaper, ArrowRight, Calendar, User } from "lucide-react";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/utils";

export default async function LatestNewsSection() {
  // Fetch up to 3 latest PUBLISHED articles
  const articles = await db.newsArticle.findMany({
    where: { status: "PUBLISHED" },
    select: {
      id: true,
      title: true,
      slug: true,
      excerpt: true,
      coverImage: true,
      category: true,
      authorName: true,
      publishedAt: true,
      createdAt: true,
    },
    orderBy: [
      { isPinned: "desc" },
      { isFeatured: "desc" },
      { publishedAt: "desc" },
      { createdAt: "desc" },
    ],
    take: 3,
  });

  if (articles.length === 0) {
    return null;
  }

  return (
    <section className="py-16 md:py-24 relative overflow-hidden bg-dragon-bg-900/40 border-t border-dragon-neon/10">
      {/* Ambient background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-dragon-neon/5 rounded-full blur-[100px] pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-dragon-neon/10 border border-dragon-neon/20 text-dragon-neon text-xs font-heading uppercase tracking-wider mb-3">
              <Newspaper className="w-3.5 h-3.5" />
              Latest Updates
            </div>
            <h2 className="font-heading text-3xl md:text-4xl font-extrabold text-dragon-text tracking-tight">
              Community News & Guides
            </h2>
          </div>
          <Link
            href="/news"
            className="inline-flex items-center gap-2 text-sm font-heading uppercase tracking-wider text-dragon-neon hover:text-dragon-text transition-colors group"
          >
            View All News <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* 3 Articles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {articles.map((article) => (
            <Link
              key={article.id}
              href={`/news/${article.slug}`}
              className="group glass-card rounded-xl overflow-hidden flex flex-col border border-dragon-neon/10 hover:border-dragon-neon/40 transition-all duration-300 shadow-lg shadow-black/20"
            >
              {/* Image */}
              <div className="relative h-44 bg-dragon-bg-600 overflow-hidden">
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
                <div className="absolute top-3 left-3">
                  <span className="px-2.5 py-0.5 rounded text-[10px] font-heading uppercase tracking-wider bg-dragon-bg-900/90 text-dragon-neon border border-dragon-neon/20 backdrop-blur-md">
                    {article.category}
                  </span>
                </div>
              </div>

              {/* Content */}
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-heading text-lg font-bold text-dragon-text group-hover:text-dragon-neon transition-colors line-clamp-2 mb-2 leading-snug">
                    {article.title}
                  </h3>
                  {article.excerpt && (
                    <p className="text-dragon-text-secondary text-xs sm:text-sm line-clamp-2 leading-relaxed mb-4">
                      {article.excerpt}
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-dragon-neon/10 flex items-center justify-between text-xs text-dragon-text-muted">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{formatDate(article.publishedAt || article.createdAt)}</span>
                  </div>
                  <span className="text-dragon-neon font-heading text-[11px] uppercase tracking-wider flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                    Read <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
