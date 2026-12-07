// components/PageHero.tsx
"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Sparkles, ArrowRight } from "lucide-react";
import { LUXURY_BLUR_DATA_URL } from "@/lib/image-blur";

export interface PageHeroProps {
  title: React.ReactNode;
  highlightText?: string;
  subtitle: string;
  badgeText: string;
  videoSrc: string;
  posterSrc?: string;
  altText?: string;
  minHeightClass?: string;
  align?: "center" | "left";
  primaryCta?: { label: string; href: string };
  secondaryCta?: { label: string; href: string; icon?: React.ReactNode };
  children?: React.ReactNode;
}

export function PageHero({
  title,
  highlightText,
  subtitle,
  badgeText,
  videoSrc,
  posterSrc = "/images/products/p1.jpg",
  altText,
  minHeightClass = "min-h-[48vh] sm:min-h-[56vh] lg:min-h-[62vh]",
  align = "center",
  primaryCta,
  secondaryCta,
  children,
}: PageHeroProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [shouldLoadVideo, setShouldLoadVideo] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  // Defer video network request until browser is idle & user is not on Save-Data / reduced motion
  useEffect(() => {
    if (!videoSrc) return;
    if (typeof window === "undefined") return;

    const prefersReducedMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)"
    )?.matches;
    const connection = (navigator as unknown as { connection?: { saveData?: boolean } })
      .connection;
    if (prefersReducedMotion || connection?.saveData) {
      return;
    }

    let cancelled = false;
    const activate = () => {
      if (!cancelled) setShouldLoadVideo(true);
    };

    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(activate, { timeout: 1200 });
      return () => {
        cancelled = true;
        window.cancelIdleCallback(id);
      };
    }

    const timer = setTimeout(activate, 350);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [videoSrc]);

  useEffect(() => {
    if (shouldLoadVideo && videoRef.current && !videoFailed) {
      videoRef.current.play().catch(() => {
        // Autoplay may be blocked by browser battery saver; fallback poster remains crisp
      });
    }
  }, [shouldLoadVideo, videoFailed]);

  const isCentered = align === "center";

  return (
    <section
      className={`relative ${minHeightClass} w-full flex items-center overflow-hidden border-b border-gold/20 bg-obsidian-950`}
    >
      {/* Background Media Layer: Instant Priority Poster + Deferred Compressed MP4 */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        {/* Instant LCP Fallback Poster Image */}
        <Image
          src={posterSrc}
          alt={
            altText ||
            (typeof title === "string"
              ? `Maison Charcoal ${title}${highlightText ? ` ${highlightText}` : ""} Luxury Perfume Bottle`
              : `Maison Charcoal ${badgeText} Luxury Perfume Bottle`)
          }
          fill
          priority
          sizes="100vw"
          placeholder="blur"
          blurDataURL={LUXURY_BLUR_DATA_URL}
          className={`object-cover object-center transition-opacity duration-700 ${
            videoReady && !videoFailed ? "opacity-0" : "opacity-35 scale-105"
          }`}
        />

        {/* Deferred Background Video (preload="none" + MP4 < 5MB) */}
        {shouldLoadVideo && !videoFailed && videoSrc && (
          <video
            ref={videoRef}
            className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-1000 ${
              videoReady ? "opacity-45" : "opacity-0"
            }`}
            autoPlay
            muted
            loop
            playsInline
            preload="none"
            poster={posterSrc}
            aria-hidden="true"
            onCanPlay={() => setVideoReady(true)}
            onError={() => setVideoFailed(true)}
          >
            <source src={videoSrc} type="video/mp4" />
          </video>
        )}

        {/* Obsidian Black & Gold Gradient Overlays for 100% Text Readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian-950 via-obsidian-950/70 to-obsidian-950/85" />
        <div className="absolute inset-0 bg-gradient-to-r from-obsidian-950/85 via-transparent to-obsidian-950/85" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(212,175,55,0.14)_0%,transparent_68%)] pointer-events-none" />
      </div>

      {/* Subtle Ambient Gold Aura Orbs */}
      <div
        aria-hidden="true"
        className="absolute top-1/4 left-6 sm:left-16 w-56 sm:w-80 h-56 sm:h-80 bg-gold/10 rounded-full blur-[100px] pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute bottom-1/4 right-6 sm:right-16 w-64 sm:w-96 h-64 sm:h-96 bg-gold/10 rounded-full blur-[120px] pointer-events-none"
      />

      {/* Foreground Text Overlay Content */}
      <div
        className={`relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 md:px-8 py-16 sm:py-20 md:py-24 ${
          isCentered ? "text-center flex flex-col items-center" : "text-left"
        }`}
      >
        <div className={isCentered ? "max-w-4xl flex flex-col items-center" : "max-w-3xl"}>
          {/* Animated Luxury Badge */}
          <motion.div
            initial={{ opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-obsidian-950/75 border border-gold/40 text-gold text-[10px] sm:text-xs font-semibold tracking-[0.22em] uppercase shadow-gold-glow backdrop-blur-md mb-5"
          >
            <Sparkles size={13} className="text-gold shrink-0" />
            <span>{badgeText}</span>
          </motion.div>

          {/* Semantic Page H1 */}
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="font-serif text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight text-ivory leading-[1.12] drop-shadow-[0_4px_24px_rgba(0,0,0,0.8)]"
          >
            {title}
            {highlightText && (
              <>
                {" "}
                <span className="block sm:inline bg-gradient-to-r from-amber-200 via-gold to-amber-500 bg-clip-text text-transparent drop-shadow-[0_0_25px_rgba(212,175,55,0.35)]">
                  {highlightText}
                </span>
              </>
            )}
          </motion.h1>

          {/* Animated Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className={`mt-4 sm:mt-6 text-xs sm:text-sm md:text-base text-neutral-200/95 font-light leading-relaxed ${
              isCentered ? "max-w-2xl mx-auto" : "max-w-xl"
            }`}
          >
            {subtitle}
          </motion.p>

          {/* Optional CTAs */}
          {(primaryCta || secondaryCta) && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className={`mt-8 flex flex-wrap items-center gap-3 sm:gap-4 ${
                isCentered ? "justify-center" : "justify-start"
              }`}
            >
              {primaryCta && (
                <Link
                  href={primaryCta.href}
                  className="inline-flex items-center gap-2.5 px-7 sm:px-8 py-3.5 rounded-full bg-gradient-to-r from-gold-600 via-gold to-gold-400 text-obsidian-950 font-bold text-xs uppercase tracking-widest hover:shadow-gold-glow hover:brightness-110 active:scale-95 transition-all duration-300"
                >
                  <span>{primaryCta.label}</span>
                  <ArrowRight size={15} />
                </Link>
              )}

              {secondaryCta && (
                <Link
                  href={secondaryCta.href}
                  className="inline-flex items-center gap-2 px-7 sm:px-8 py-3.5 rounded-full bg-obsidian-900/80 text-gold-300 border border-gold/40 hover:border-gold hover:bg-gold/15 hover:text-gold text-xs uppercase tracking-widest font-semibold backdrop-blur-md active:scale-95 transition-all duration-300"
                >
                  {secondaryCta.icon}
                  <span>{secondaryCta.label}</span>
                </Link>
              )}
            </motion.div>
          )}

          {/* Optional Metrics / Custom Slot */}
          {children && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="w-full"
            >
              {children}
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}
