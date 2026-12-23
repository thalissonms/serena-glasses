"use client";
/**
 * Component: ProductMediaViewer — visualizador 9:16 instantâneo de foto e vídeo no tema Y2K.
 *
 * Exibe a imagem principal imediatamente sem cortina de bloqueio e faz fade-in suave do vídeo
 * quando pronto, permitindo alternar entre vídeo e miniaturas das fotos do produto.
 *
 * Usado em: ProductPageContent (página independente e modal rápido).
 */
import { useState } from "react";
import Image from "next/image";
import clsx from "clsx";
import { Play } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { ProductImage } from "@features/products/types/product.types";

interface ProductMediaViewerProps {
  name: string;
  videoSrc?: string;
  fallbackImageUrl?: string;
  images?: ProductImage[];
  className?: string;
}

export default function ProductMediaViewer({
  name,
  videoSrc,
  fallbackImageUrl,
  images = [],
  className = "mx-auto w-full max-w-96 md:mx-0 md:max-w-none",
}: ProductMediaViewerProps) {
  const { t } = useTranslation("products");
  const [videoReady, setVideoReady] = useState(false);
  const [activeMedia, setActiveMedia] = useState<string>(videoSrc ? "video" : "img-0");

  const sortedImages = [...images].sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary));
  const selectedImageIndex = activeMedia.startsWith("img-")
    ? Number(activeMedia.replace("img-", ""))
    : 0;
  const displayedImageUrl = sortedImages[selectedImageIndex]?.url ?? fallbackImageUrl;
  const displayedImageAlt = sortedImages[selectedImageIndex]?.alt || name;
  const isShowingVideo = Boolean(videoSrc) && activeMedia === "video";
  const showThumbs = sortedImages.length > (videoSrc ? 0 : 1);

  return (
    <div className={clsx("flex flex-col gap-3 md:sticky md:top-6", className)}>
      <div className="relative aspect-9/16 w-full overflow-hidden rounded-lg border-4 border-brand-black/75 bg-brand-light-surface-2 shadow-[6px_6px_0px] shadow-brand-purple dark:border-brand-pink/75 dark:bg-brand-dark-surface-1 dark:shadow-brand-pink/90">
        {displayedImageUrl ? (
          <Image
            src={displayedImageUrl}
            alt={displayedImageAlt}
            fill
            priority
            sizes="(max-width: 768px) 100vw, 424px"
            className="object-cover"
          />
        ) : (
          <div
            className="absolute inset-0 flex items-center justify-center bg-brand-light-surface-2 text-brand-pink/30 dark:bg-brand-dark-surface-1"
            aria-hidden="true"
          >
            <span className="font-jocham text-5xl">✦</span>
          </div>
        )}

        {isShowingVideo && videoSrc && (
          <video
            src={videoSrc}
            poster={fallbackImageUrl}
            preload="metadata"
            autoPlay
            loop
            muted
            playsInline
            onCanPlay={() => setVideoReady(true)}
            aria-label={name}
            className={clsx(
              "absolute inset-0 h-full w-full object-cover transition-opacity duration-300",
              videoReady ? "opacity-100" : "opacity-0",
            )}
          />
        )}
      </div>

      {showThumbs && (
        <div className="flex flex-wrap items-center gap-2">
          {videoSrc && (
            <button
              type="button"
              onClick={() => setActiveMedia("video")}
              aria-label={t("page.mediaVideoAria", { name })}
              aria-pressed={isShowingVideo}
              className={clsx(
                "relative flex h-14 w-14 cursor-pointer items-center justify-center overflow-hidden rounded-md border-2 bg-brand-black text-brand-white transition-all",
                isShowingVideo
                  ? "border-brand-pink shadow-[2px_2px_0px] shadow-brand-purple dark:border-brand-pink-light dark:shadow-brand-pink/80"
                  : "border-brand-black/60 opacity-75 hover:opacity-100",
              )}
            >
              {fallbackImageUrl && (
                <Image
                  src={fallbackImageUrl}
                  alt=""
                  fill
                  sizes="56px"
                  className="object-cover opacity-55"
                />
              )}
              <Play size={16} className="relative z-10 fill-current" aria-hidden="true" />
            </button>
          )}
          {sortedImages.slice(0, 5).map((img, index) => {
            const mediaKey = `img-${index}`;
            const isActive = activeMedia === mediaKey;
            return (
              <button
                key={`${img.url}-${index}`}
                type="button"
                onClick={() => setActiveMedia(mediaKey)}
                aria-label={img.alt || `${name} ${index + 1}`}
                aria-pressed={isActive}
                className={clsx(
                  "relative h-14 w-14 cursor-pointer overflow-hidden rounded-md border-2 bg-brand-light-surface-2 transition-all dark:bg-brand-dark-surface-1",
                  isActive
                    ? "border-brand-pink shadow-[2px_2px_0px] shadow-brand-purple dark:border-brand-pink-light dark:shadow-brand-pink/80"
                    : "border-brand-black/50 opacity-75 hover:opacity-100 dark:border-brand-pink/40",
                )}
              >
                <Image
                  src={img.url}
                  alt=""
                  fill
                  sizes="56px"
                  className="object-cover"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
