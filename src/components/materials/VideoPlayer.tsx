"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import { getYoutubeEmbedUrl, getYoutubeVideoId } from "@/content/materials";

interface VideoPlayerProps {
  urlOrId: string;
  title: string;
  className?: string;
  autoPlay?: boolean;
}

/**
 * Embedded YouTube video player that plays directly inside the page without redirecting.
 * Renders a clean thumbnail facade with only a centered play button (no YouTube header,
 * copy-link icon, or "Watch on YouTube" badge) and loads the youtube-nocookie iframe on click.
 */
export function VideoPlayer({
  urlOrId,
  title,
  className = "",
  autoPlay = false,
}: VideoPlayerProps) {
  const videoId = getYoutubeVideoId(urlOrId);
  const [isPlaying, setIsPlaying] = useState(autoPlay || !videoId);
  const [useFallbackThumb, setUseFallbackThumb] = useState(false);

  const baseEmbedUrl = getYoutubeEmbedUrl(urlOrId);
  const embedUrl = `${baseEmbedUrl}${baseEmbedUrl.includes("?") ? "&" : "?"}autoplay=1`;

  const thumbnailUrl = videoId
    ? `https://i.ytimg.com/vi/${videoId}/${useFallbackThumb ? "hqdefault" : "maxresdefault"}.jpg`
    : null;

  return (
    <div
      className={`group/player relative aspect-video w-full overflow-hidden rounded-xl border border-white/10 bg-ink-raised shadow-[0_12px_32px_-12px_rgba(0,0,0,0.7)] transition-all duration-300 group-hover:border-accent/40 ${className}`}
    >
      {isPlaying ? (
        <iframe
          src={embedUrl}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="absolute inset-0 h-full w-full border-0"
        />
      ) : (
        <button
          type="button"
          onClick={() => setIsPlaying(true)}
          aria-label={`Play ${title}`}
          className="relative block h-full w-full cursor-pointer bg-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          {thumbnailUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={thumbnailUrl}
              alt={title}
              loading="lazy"
              decoding="async"
              onError={() => {
                if (!useFallbackThumb) setUseFallbackThumb(true);
              }}
              onLoad={(e) => {
                if (!useFallbackThumb && e.currentTarget.naturalWidth <= 120) {
                  setUseFallbackThumb(true);
                }
              }}
              className="h-full w-full object-cover transition-transform duration-500 group-hover/player:scale-[1.03]"
            />
          )}

          {/* Subtle dark scrim so the play button remains crisp against any frame */}
          <span
            aria-hidden="true"
            className="absolute inset-0 bg-black/25 transition-colors duration-300 group-hover/player:bg-black/15"
          />

          {/* Centered Play Button Only */}
          <span
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 flex size-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-accent text-white shadow-[0_12px_32px_rgba(0,0,0,0.55)] ring-4 ring-white/15 transition-all duration-300 group-hover/player:scale-110 group-hover/player:bg-accent/95 sm:size-20"
          >
            <Play
              size={28}
              className="translate-x-0.5 fill-current"
              aria-hidden="true"
            />
          </span>
        </button>
      )}
    </div>
  );
}
