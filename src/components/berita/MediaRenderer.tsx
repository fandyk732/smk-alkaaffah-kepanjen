"use client";

import React from "react";
import { TikTokEmbed } from "react-social-media-embed";
import { ExternalLink } from "lucide-react";

interface MediaRendererProps {
  embed?: {
    type: "youtube" | "instagram" | "tiktok";
    url: string;
    orientation?: "portrait" | "landscape";
  };
}

// Helper bersihkan query string pelacak dari URL
function cleanUrl(url: string): string {
  try {
    const parsed = new URL(url.trim());
    return `${parsed.origin}${parsed.pathname}`;
  } catch {
    return url.trim();
  }
}

// Helper ambil YouTube ID
function getYoutubeId(url: string): string | null {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11 ? match[2] : null;
}

// Helper ekstrak tipe & kode postingan Instagram
function parseInstagramPost(rawUrl: string): { type: string; code: string } | null {
  if (!rawUrl) return null;

  const match = rawUrl.match(
    /instagram\.com\/(?:[^/\s]+\/)?(p|reel|reels|tv)\/([A-Za-z0-9_-]+)/i
  );
  if (!match) return null;

  const type = match[1].toLowerCase() === "reels" ? "reel" : match[1].toLowerCase();
  const code = match[2];
  return { type, code };
}

export function MediaRenderer({ embed }: MediaRendererProps) {
  if (!embed || !embed.url) return null;

  const formattedUrl = cleanUrl(embed.url);

  return (
    <div className="my-8 flex justify-center w-full">
      {/* 📹 YOUTUBE EMBED */}
      {embed.type === "youtube" && (() => {
        const videoId = getYoutubeId(formattedUrl);
        if (!videoId) return null;
        return (
          <div className="w-full aspect-video rounded-2xl overflow-hidden shadow-md border border-border">
            <iframe
              className="w-full h-full"
              src={`https://www.youtube-nocookie.com/embed/${videoId}`}
              title="YouTube video player"
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        );
      })()}

      {/* 📸 INSTAGRAM EMBED (Sejajar & Mendukung Portrait/Landscape) */}
      {embed.type === "instagram" && (() => {
        const igPost = parseInstagramPost(embed.url);
        const igEmbedUrl = igPost
          ? `https://www.instagram.com/${igPost.type}/${igPost.code}/embed/`
          : null;
        const igFallbackUrl = igPost
          ? `https://www.instagram.com/${igPost.type}/${igPost.code}/`
          : formattedUrl.startsWith("http")
            ? formattedUrl
            : null;
        const isLandscape = embed.orientation === "landscape";

        return (
          <div
            className="w-full mx-auto flex flex-col gap-3"
            style={{ maxWidth: isLandscape ? "540px" : "360px" }}
          >
            {igEmbedUrl && (
              <div className="w-full overflow-hidden rounded-2xl border border-border bg-white shadow-sm">
                <iframe
                  src={igEmbedUrl}
                  title="Postingan Instagram"
                  loading="lazy"
                  allow="encrypted-media; picture-in-picture"
                  allowFullScreen
                  style={{
                    width: "100%",
                    height: isLandscape ? "380px" : "640px",
                    border: 0,
                    backgroundColor: "#ffffff",
                  }}
                />
              </div>
            )}

            {igFallbackUrl && (
              <a
                href={igFallbackUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-medium text-foreground/80 transition-colors hover:bg-secondary hover:text-primary"
              >
                <ExternalLink className="h-4 w-4" />
                Lihat postingan asli di Instagram
              </a>
            )}
          </div>
        );
      })()}

      {/* 🎵 TIKTOK EMBED */}
      {embed.type === "tiktok" && (
        <div className="w-full max-w-[325px] mx-auto flex flex-col gap-3">
          <div className="w-full min-h-[740px] flex justify-center overflow-hidden rounded-2xl border border-border shadow-sm [&_iframe]:!w-full [&_iframe]:!min-h-[730px]">
            <TikTokEmbed url={formattedUrl} width="100%" />
          </div>
          <a
            href={formattedUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-medium text-foreground/80 transition-colors hover:bg-secondary hover:text-primary"
          >
            <ExternalLink className="h-4 w-4" />
            Tonton video di TikTok
          </a>
        </div>
      )}
    </div>
  );
}