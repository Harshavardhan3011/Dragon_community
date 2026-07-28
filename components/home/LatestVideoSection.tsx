"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Play, Clock, Eye, ExternalLink } from "lucide-react";
import SectionHeading from "@/components/ui/SectionHeading";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import { siteConfig } from "@/config/site";

interface VideoItem {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  duration: string;
  category?: string;
  views: string | number;
  publishedAt?: string;
  youtubeUrl: string;
}

// Normalized fallback video items if API is empty or loading fails
const FALLBACK_VIDEOS: VideoItem[] = [
  {
    id: "UCDVH5IWCNZ5e0lVkmtXpPTA",
    title: "Free Fire Rank Push — Road to Grandmaster",
    description: "Watch the intense ranked gameplay as we push through Diamond to Grandmaster with aggressive strategies and clutch plays.",
    thumbnail: "https://i.ytimg.com/vi/UCDVH5IWCNZ5e0lVkmtXpPTA/hqdefault.jpg",
    duration: "15:42",
    category: "Free Fire",
    views: "25K",
    youtubeUrl: siteConfig.links.youtube,
  },
  {
    id: "500",
    title: "PC Gaming Marathon — Best Moments",
    description: "Highlights from our latest 12-hour PC gaming marathon featuring multiple titles.",
    thumbnail: "https://i.ytimg.com/vi/500/hqdefault.jpg",
    duration: "10:30",
    category: "PC Gaming",
    views: "18K",
    youtubeUrl: siteConfig.links.youtube,
  },
  {
    id: "clash",
    title: "Clash Squad Tips & Tricks",
    description: "Master Clash Squad with these pro-level strategies and weapon loadouts.",
    thumbnail: "https://i.ytimg.com/vi/clash/hqdefault.jpg",
    duration: "8:15",
    category: "Free Fire",
    views: "32K",
    youtubeUrl: siteConfig.links.youtube,
  },
];

function formatViews(views: string | number): string {
  if (typeof views === "number") {
    if (views >= 1000000) return (views / 1000000).toFixed(1) + "M";
    if (views >= 1000) return (views / 1000).toFixed(1) + "K";
    return String(views);
  }
  return views || "10K+";
}

function VideoThumbnailCard({ video, featured }: { video: VideoItem; featured?: boolean }) {
  const [imgSrc, setImgSrc] = useState(
    video.thumbnail || (video.id ? `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg` : "/images/videos/placeholder.jpg")
  );

  useEffect(() => {
    setImgSrc(video.thumbnail || (video.id ? `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg` : "/images/videos/placeholder.jpg"));
  }, [video.thumbnail, video.id]);

  const youtubeWatchUrl =
    video.youtubeUrl && video.youtubeUrl !== "#"
      ? video.youtubeUrl
      : video.id && !video.id.includes(" ") && video.id.length > 5
      ? `https://www.youtube.com/watch?v=${video.id}`
      : siteConfig.links.youtube;

  return (
    <div className={`glass-card rounded-xl overflow-hidden group flex flex-col justify-between border border-dragon-neon/10 hover:border-dragon-neon/40 transition-all duration-300 ${featured ? "md:col-span-2" : ""}`}>
      {/* Thumbnail Aspect Box */}
      <div className={`relative bg-dragon-bg-900 overflow-hidden ${featured ? "h-56 sm:h-72 md:h-80" : "h-48"}`}>
        {/* Actual Video Thumbnail Image */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imgSrc}
          alt={video.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={() => {
            // Fallback chain: maxres -> hqdefault -> placeholder
            if (video.id && !imgSrc.includes("hqdefault.jpg")) {
              setImgSrc(`https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`);
            } else {
              setImgSrc("/images/videos/placeholder.jpg");
            }
          }}
        />

        {/* Gradient Overlay for contrast */}
        <div className="absolute inset-0 bg-gradient-to-t from-dragon-bg-900 via-dragon-bg-900/30 to-transparent pointer-events-none" />

        {/* Centered Play Button Overlay */}
        <a
          href={youtubeWatchUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/10 transition-colors"
          aria-label={`Play ${video.title}`}
        >
          <div className="w-14 h-14 rounded-full bg-dragon-neon text-dragon-bg-900 flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg shadow-dragon-neon/40">
            <Play className="w-6 h-6 fill-current ml-1" />
          </div>
        </a>

        {/* Duration badge */}
        <div className="absolute bottom-3 right-3 px-2 py-0.5 bg-black/80 rounded font-mono text-xs text-white border border-white/10 pointer-events-none">
          {video.duration || "10:00"}
        </div>
      </div>

      {/* Info Content */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="neon" className="text-[10px]">
              {video.category || "Gaming"}
            </Badge>
          </div>
          <h3 className={`font-heading font-bold text-dragon-text mb-2 line-clamp-2 group-hover:text-dragon-neon transition-colors ${featured ? "text-lg sm:text-xl" : "text-sm sm:text-base"}`}>
            {video.title}
          </h3>
          {featured && video.description && (
            <p className="text-dragon-text-secondary text-sm mb-4 line-clamp-2 leading-relaxed">
              {video.description}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-dragon-neon/10 mt-2">
          <div className="flex items-center gap-3 text-xs text-dragon-text-muted font-heading uppercase tracking-wider">
            <span className="flex items-center gap-1">
              <Eye className="w-3.5 h-3.5" />
              {formatViews(video.views)}
            </span>
          </div>
          <a
            href={youtubeWatchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-dragon-neon hover:text-dragon-light-green flex items-center gap-1 font-heading uppercase tracking-wider transition-colors"
          >
            Watch <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>
    </div>
  );
}

export default function LatestVideoSection() {
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadVideos() {
      try {
        const res = await fetch("/api/youtube/videos?limit=4");
        const json = await res.json();
        if (res.ok && json.success && Array.isArray(json.data) && json.data.length > 0) {
          const mapped: VideoItem[] = json.data.map((v: any) => ({
            id: v.id,
            title: v.title,
            description: v.description,
            thumbnail: v.thumbnail || `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`,
            duration: v.duration,
            category: "YouTube",
            views: v.views,
            publishedAt: v.publishedAt,
            youtubeUrl: `https://www.youtube.com/watch?v=${v.id}`,
          }));
          setVideos(mapped);
        } else {
          setVideos(FALLBACK_VIDEOS);
        }
      } catch {
        setVideos(FALLBACK_VIDEOS);
      } finally {
        setLoading(false);
      }
    }
    loadVideos();
  }, []);

  const displayList = videos.length > 0 ? videos : FALLBACK_VIDEOS;
  const [featured, ...rest] = displayList;

  return (
    <section className="py-16 md:py-24" aria-label="Latest videos" id="videos">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          badge="Latest Content"
          title="Fresh From the Dragon"
          description="Free Fire battles, PC gaming adventures, community highlights, and more."
        />

        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            <div className="lg:col-span-2 glass-card rounded-xl h-80 animate-pulse bg-dragon-bg-800/40" />
            <div className="flex flex-col gap-6">
              <div className="glass-card rounded-xl h-36 animate-pulse bg-dragon-bg-800/40" />
              <div className="glass-card rounded-xl h-36 animate-pulse bg-dragon-bg-800/40" />
            </div>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="lg:col-span-2"
            >
              <VideoThumbnailCard video={featured} featured />
            </motion.div>

            <div className="flex flex-col gap-6">
              {rest.slice(0, 2).map((video, i) => (
                <motion.div
                  key={video.id || i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                >
                  <VideoThumbnailCard video={video} />
                </motion.div>
              ))}
            </div>

            {rest[2] && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="md:col-span-2 lg:col-span-3"
              >
                <VideoThumbnailCard video={rest[2]} />
              </motion.div>
            )}
          </div>
        )}

        <div className="text-center">
          <Button
            variant="secondary"
            size="lg"
            href={siteConfig.links.youtube}
            isExternal
          >
            <Play className="w-4 h-4 mr-2" />
            View All Videos on YouTube
          </Button>
        </div>
      </div>
    </section>
  );
}
