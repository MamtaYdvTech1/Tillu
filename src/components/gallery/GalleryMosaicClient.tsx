"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { TiltCard } from "@/components/motion/MotionPrimitives";

export interface GalleryImageItem {
  src: string;
  alt: string;
}

export function GalleryMosaicClient({
  topRow,
  featureLeft,
  featureRightTop,
  featureRightBottom,
  bottomRow,
}: {
  topRow: readonly GalleryImageItem[];
  featureLeft: GalleryImageItem;
  featureRightTop: GalleryImageItem;
  featureRightBottom: GalleryImageItem;
  bottomRow: readonly GalleryImageItem[];
}) {
  const allImages: GalleryImageItem[] = [
    ...topRow,
    featureLeft,
    featureRightTop,
    featureRightBottom,
    ...bottomRow,
  ];
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const closeLightbox = useCallback(() => setLightboxIdx(null), []);
  const prevImage = useCallback(() => {
    setLightboxIdx((idx) => (idx === null ? null : (idx - 1 + allImages.length) % allImages.length));
  }, [allImages.length]);
  const nextImage = useCallback(() => {
    setLightboxIdx((idx) => (idx === null ? null : (idx + 1) % allImages.length));
  }, [allImages.length]);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
      else if (e.key === "ArrowLeft") prevImage();
      else if (e.key === "ArrowRight") nextImage();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIdx, closeLightbox, prevImage, nextImage]);

  const openIndexFor = (src: string) => {
    const found = allImages.findIndex((i) => i.src === src);
    setLightboxIdx(found >= 0 ? found : 0);
  };

  return (
    <>
      <section className="relative isolate overflow-hidden py-10 md:py-16" aria-label="Event environment photo gallery">
        <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          {/* Row 1: 3 Equal Landscape Images */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3 sm:gap-7">
            {topRow.map((item, idx) => (
              <ScrollReveal key={item.src} direction="zoom" delay={idx * 0.1}>
                <TiltCard liftY={-7} tiltStrength={6.5} glowColor="rgba(216, 185, 120, 0.16)" className="rounded-2xl">
                  <button
                    type="button"
                    onClick={() => openIndexFor(item.src)}
                    className="group relative block w-full overflow-hidden rounded-2xl border border-[#D8B978]/20 bg-[#10102D] shadow-[0_14px_34px_rgba(5,6,18,0.5)] transition-all duration-300 hover:border-[#D8B978]/65 hover:shadow-[0_22px_50px_rgba(112,65,190,0.24)] cursor-pointer text-left"
                  >
                    <Image
                      src={item.src}
                      alt={item.alt}
                      width={760}
                      height={460}
                      className="img-cinematic aspect-[16/10] w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute bottom-3 right-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#08091F]/85 text-[#D8B978] opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                    >
                      <Expand className="h-4 w-4" />
                    </span>
                  </button>
                </TiltCard>
              </ScrollReveal>
            ))}
          </div>

          {/* Row 2: Tall Left Feature + 2 Stacked Right Images */}
          <div className="mt-5 sm:mt-7 grid grid-cols-1 items-stretch gap-5 sm:gap-7 lg:grid-cols-12">
            <ScrollReveal direction="right" delay={0.08} className="lg:col-span-7">
              <TiltCard liftY={-4} tiltStrength={3.5} glowColor="rgba(216, 185, 120, 0.16)" className="h-full rounded-2xl">
                <button
                  type="button"
                  onClick={() => openIndexFor(featureLeft.src)}
                  className="group relative block h-full w-full overflow-hidden rounded-2xl border border-[#D8B978]/20 bg-[#10102D] shadow-[0_14px_34px_rgba(5,6,18,0.5)] transition-all duration-300 hover:border-[#D8B978]/65 cursor-pointer"
                >
                  <Image
                    src={featureLeft.src}
                    alt={featureLeft.alt}
                    width={960}
                    height={760}
                    className="img-cinematic h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                </button>
              </TiltCard>
            </ScrollReveal>

            <div className="flex flex-col gap-5 sm:gap-7 lg:col-span-5">
              <ScrollReveal direction="left" delay={0.14} className="flex-1">
                <TiltCard liftY={-4} tiltStrength={4} glowColor="rgba(216, 185, 120, 0.16)" className="h-full rounded-2xl">
                  <button
                    type="button"
                    onClick={() => openIndexFor(featureRightTop.src)}
                    className="group relative block h-full w-full overflow-hidden rounded-2xl border border-[#D8B978]/20 bg-[#10102D] shadow-[0_14px_34px_rgba(5,6,18,0.5)] transition-all duration-300 hover:border-[#D8B978]/65 cursor-pointer"
                  >
                    <Image
                      src={featureRightTop.src}
                      alt={featureRightTop.alt}
                      width={760}
                      height={460}
                      className="img-cinematic aspect-[16/10] h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                  </button>
                </TiltCard>
              </ScrollReveal>
              <ScrollReveal direction="left" delay={0.22} className="flex-1">
                <TiltCard liftY={-4} tiltStrength={4} glowColor="rgba(216, 185, 120, 0.16)" className="h-full rounded-2xl">
                  <button
                    type="button"
                    onClick={() => openIndexFor(featureRightBottom.src)}
                    className="group relative block h-full w-full overflow-hidden rounded-2xl border border-[#D8B978]/20 bg-[#10102D] shadow-[0_14px_34px_rgba(5,6,18,0.5)] transition-all duration-300 hover:border-[#D8B978]/65 cursor-pointer"
                  >
                    <Image
                      src={featureRightBottom.src}
                      alt={featureRightBottom.alt}
                      width={760}
                      height={460}
                      className="img-cinematic aspect-[16/10] h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                  </button>
                </TiltCard>
              </ScrollReveal>
            </div>
          </div>

          {/* Row 3: 2 Landscape Images Aligned Left-to-Middle */}
          <div className="mt-5 sm:mt-7 grid grid-cols-1 gap-5 sm:grid-cols-3 sm:gap-7">
            {bottomRow.map((item, idx) => (
              <ScrollReveal key={item.src} direction="zoom" delay={idx * 0.12}>
                <TiltCard liftY={-7} tiltStrength={6.5} glowColor="rgba(216, 185, 120, 0.16)" className="rounded-2xl">
                  <button
                    type="button"
                    onClick={() => openIndexFor(item.src)}
                    className="group relative block w-full overflow-hidden rounded-2xl border border-[#D8B978]/20 bg-[#10102D] shadow-[0_14px_34px_rgba(5,6,18,0.5)] transition-all duration-300 hover:border-[#D8B978]/65 cursor-pointer"
                  >
                    <Image
                      src={item.src}
                      alt={item.alt}
                      width={760}
                      height={460}
                      className="img-cinematic aspect-[16/10] w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                  </button>
                </TiltCard>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Keyboard-Accessible Animated Lightbox */}
      <AnimatePresence>
        {lightboxIdx !== null && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Gallery image viewer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeLightbox}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#050612]/90 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-4xl overflow-hidden rounded-2xl border border-[#D8B978]/40 bg-[#10102D] p-3 shadow-2xl"
            >
              <button
                type="button"
                onClick={closeLightbox}
                aria-label="Close image viewer"
                className="absolute right-4 top-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#08091F]/85 text-[#F7F4FC] hover:text-[#D8B978] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
              <Image
                src={allImages[lightboxIdx].src}
                alt={allImages[lightboxIdx].alt}
                width={1200}
                height={720}
                className="max-h-[75vh] w-full rounded-xl object-contain"
              />
              <div className="mt-3 flex items-center justify-between gap-4 px-2 pb-1 text-xs text-[#B8B6C8]">
                <p className="truncate">{allImages[lightboxIdx].alt}</p>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={prevImage}
                    aria-label="Previous gallery image"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#D8B978]/35 text-[#D8B978] hover:bg-[#32105E] cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={nextImage}
                    aria-label="Next gallery image"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#D8B978]/35 text-[#D8B978] hover:bg-[#32105E] cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
