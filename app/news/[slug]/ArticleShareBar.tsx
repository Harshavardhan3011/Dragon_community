"use client";

import { useState } from "react";
import { Link2, Check, Share2, Twitter } from "lucide-react";
import { useToast } from "@/components/ui/Toast";

interface ArticleShareBarProps {
  title: string;
  slug: string;
}

export default function ArticleShareBar({ title, slug }: ArticleShareBarProps) {
  const { addToast } = useToast();
  const [copied, setCopied] = useState(false);

  const getArticleUrl = () => {
    if (typeof window !== "undefined") {
      return window.location.href;
    }
    return `${process.env.NEXT_PUBLIC_SITE_URL || "https://dragonup.com"}/news/${slug}`;
  };

  const handleCopyLink = () => {
    const url = getArticleUrl();
    navigator.clipboard.writeText(url);
    setCopied(true);
    addToast({
      type: "success",
      title: "Link Copied!",
      message: "Article URL copied to your clipboard.",
    });
    setTimeout(() => setCopied(false), 2500);
  };

  const handleNativeShare = async () => {
    const url = getArticleUrl();
    if (navigator.share) {
      try {
        await navigator.share({
          title,
          text: `Read "${title}" on Dragon Up`,
          url,
        });
      } catch {
        // User cancelled share dialog
      }
    } else {
      handleCopyLink();
    }
  };

  const twitterShareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    `Read "${title}" on Dragon Up`
  )}&url=${encodeURIComponent(getArticleUrl())}`;

  const whatsappShareUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(
    `Read "${title}" on Dragon Up: ${getArticleUrl()}`
  )}`;

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 p-4 glass-card rounded-xl border border-dragon-neon/15">
      <div className="flex items-center gap-2 text-xs font-heading uppercase tracking-wider text-dragon-text-muted">
        <Share2 className="w-4 h-4 text-dragon-neon" />
        Share this article
      </div>

      <div className="flex items-center gap-2">
        {/* Native / Copy Link */}
        <button
          onClick={handleCopyLink}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-dragon-neon/10 border border-dragon-neon/20 text-dragon-neon hover:bg-dragon-neon/20 text-xs font-heading uppercase tracking-wider transition-colors cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-dragon-neon" />
              Copied!
            </>
          ) : (
            <>
              <Link2 className="w-3.5 h-3.5" />
              Copy Link
            </>
          )}
        </button>

        {/* Twitter/X */}
        <a
          href={twitterShareUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="p-2 rounded-lg bg-dragon-bg-700/60 border border-dragon-neon/10 text-dragon-text-secondary hover:text-blue-400 hover:border-blue-500/30 transition-colors"
          title="Share on X (Twitter)"
        >
          <Twitter className="w-4 h-4" />
        </a>

        {/* WhatsApp */}
        <a
          href={whatsappShareUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="px-3 py-1.5 rounded-lg bg-green-500/10 border border-green-500/20 text-green-400 hover:bg-green-500/20 text-xs font-heading uppercase tracking-wider transition-colors"
        >
          WhatsApp
        </a>

        {/* Web Share API */}
        {typeof navigator !== "undefined" && "share" in navigator && (
          <button
            onClick={handleNativeShare}
            className="p-2 rounded-lg bg-dragon-bg-700/60 border border-dragon-neon/10 text-dragon-text-secondary hover:text-dragon-neon transition-colors cursor-pointer"
            title="More Share Options"
          >
            <Share2 className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
