// components/OfferBanner.jsx
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Clock,
  Sparkles,
} from "lucide-react";
import {
  formatDiscountLabel,
  getOfferProductHref,
  getTimeRemaining,
} from "@/lib/offer-utils";

function pad(n) {
  return String(Math.max(0, n)).padStart(2, "0");
}

/**
 * Safely optimize Cloudinary URLs so banners load crisp & properly framed.
 * Non-Cloudinary URLs are returned untouched.
 */
function normalizeBannerImageUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== "string") return "";
  const url = rawUrl.trim();
  if (!url) return "";

  if (
    url.includes("res.cloudinary.com") &&
    url.includes("/upload/") &&
    !url.includes("/upload/f_auto") &&
    !url.includes("/upload/c_fill")
  ) {
    return url.replace(
      "/upload/",
      "/upload/f_auto,q_auto,c_fill,g_auto,w_1000,h_750/"
    );
  }

  return url;
}

function CountdownBox({ value, label, mounted }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-[#D4AF37]/30 bg-[#111114]/90 px-2 py-2.5 sm:px-3 sm:py-3 backdrop-blur-sm shadow-[inset_0_1px_0_rgba(212,175,55,0.12)]">
      <span className="font-serif text-xl sm:text-2xl font-semibold text-[#D4AF37] leading-none tabular-nums">
        {mounted ? pad(value) : "--"}
      </span>
      <span className="mt-1.5 text-[9px] font-medium uppercase tracking-[0.2em] text-neutral-400">
        {label}
      </span>
    </div>
  );
}

function LuxuryVisualFallback({ discountBadge }) {
  return (
    <div className="relative flex h-full w-full min-h-[220px] lg:min-h-[380px] items-center justify-center overflow-hidden bg-[#08080a]">
      {/* Subtle architectural gold glows */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_60%_40%,rgba(212,175,55,0.22),transparent_58%),radial-gradient(circle_at_25%_85%,rgba(179,135,40,0.14),transparent_55%)]" />
      {/* Concentric editorial rings */}
      <div className="relative flex items-center justify-center">
        <div className="h-56 w-56 sm:h-64 sm:w-64 rounded-full border border-[#D4AF37]/15 flex items-center justify-center">
          <div className="h-44 w-44 sm:h-48 sm:w-48 rounded-full border border-[#D4AF37]/25 flex items-center justify-center bg-black/30 backdrop-blur-sm">
            <div className="h-32 w-32 sm:h-36 sm:w-36 rounded-full border border-[#D4AF37]/50 bg-gradient-to-br from-[#D4AF37]/20 via-[#0a0a0a] to-[#0a0a0a] shadow-[0_0_50px_rgba(212,175,55,0.22)] flex flex-col items-center justify-center text-center p-3">
              <span className="font-serif text-3xl sm:text-4xl font-bold tracking-[0.12em] text-[#D4AF37]">
                MC
              </span>
              <span className="mt-1 text-[8px] sm:text-[9px] uppercase tracking-[0.28em] text-[#f3e8d2]/80">
                Haute Parfumerie
              </span>
              {discountBadge && (
                <span className="mt-2 text-[9px] font-semibold uppercase tracking-widest text-[#D4AF37]/90">
                  {discountBadge}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
      {/* Fine horizontal gold shimmer lines */}
      <div className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-px bg-gradient-to-r from-transparent via-[#D4AF37]/20 to-transparent" />
    </div>
  );
}

export function OfferBannerSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl border border-[#D4AF37]/25 bg-[#0a0a0a] overflow-hidden animate-pulse">
        <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 space-y-5">
          <div className="flex gap-2">
            <div className="h-6 w-28 rounded-full bg-neutral-800" />
            <div className="h-6 w-24 rounded-full bg-[#D4AF37]/20" />
          </div>
          <div className="h-11 w-3/4 rounded-lg bg-neutral-800/80" />
          <div className="space-y-2">
            <div className="h-4 w-full rounded bg-neutral-800/60" />
            <div className="h-4 w-2/3 rounded bg-neutral-800/60" />
          </div>
          <div className="grid grid-cols-4 gap-3 max-w-sm pt-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-16 rounded-xl bg-neutral-800/80" />
            ))}
          </div>
          <div className="flex gap-3 pt-2">
            <div className="h-11 w-40 rounded-full bg-[#D4AF37]/25" />
            <div className="h-11 w-28 rounded-full bg-neutral-800/60" />
          </div>
        </div>
        <div className="lg:col-span-5 min-h-[240px] lg:min-h-[380px] bg-neutral-900/90" />
      </div>
    </div>
  );
}

/**
 * Editorial Haute Parfumerie Offer Banner — Maison Charcoal
 * Supports:
 * - Multiple offers array: `offers={activeOffers}`
 * - Single offer object: `offer={singleOffer}`
 * - Direct props: `title`, `description`, `discountType`, `discountValue`, `bannerImageUrl`, `endDate`, `slug`
 *
 * @param {{
 *   offers?: Array<any>,
 *   offer?: any,
 *   title?: string,
 *   description?: string,
 *   discountType?: "percentage" | "flat",
 *   discountValue?: number,
 *   bannerImageUrl?: string,
 *   endDate?: string,
 *   slug?: string,
 *   ctaHref?: string,
 *   variant?: "top" | "hero",
 *   showAllOffersLink?: boolean,
 * }} props
 */
export function OfferBanner({
  offers = [],
  offer = null,
  title,
  description,
  discountType,
  discountValue,
  bannerImageUrl,
  endDate,
  slug,
  ctaHref = "/shop",
  variant = "top",
  showAllOffersLink = true,
}) {
  const initialList = useMemo(() => {
    if (Array.isArray(offers) && offers.length > 0) return offers;
    if (offer) return [offer];
    if (title && endDate) {
      return [
        {
          id: slug || title,
          title,
          description: description || "",
          discount_type: discountType || "percentage",
          discount_value: Number(discountValue) || 0,
          banner_image_url: bannerImageUrl || "",
          start_date: new Date(0).toISOString(),
          end_date: endDate,
          is_active: true,
        },
      ];
    }
    return [];
  }, [
    offers,
    offer,
    title,
    description,
    discountType,
    discountValue,
    bannerImageUrl,
    endDate,
    slug,
  ]);

  const [mounted, setMounted] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [failedImages, setFailedImages] = useState({});

  useEffect(() => {
    setMounted(true);
    const interval = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  // Automatically hide expired offers in real time
  const liveOffers = useMemo(() => {
    if (!mounted) return initialList;
    return initialList.filter((item) => {
      const start = new Date(item.start_date).getTime();
      const end = new Date(item.end_date).getTime();
      return item.is_active !== false && start <= nowMs && end > nowMs;
    });
  }, [initialList, mounted, nowMs]);

  // Smooth auto-rotate if multiple offers are active
  useEffect(() => {
    if (liveOffers.length <= 1) return;
    const rotator = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % liveOffers.length);
    }, 9000);
    return () => clearInterval(rotator);
  }, [liveOffers.length]);

  if (liveOffers.length === 0) return null;

  const safeIndex = activeIndex % liveOffers.length;
  const current = liveOffers[safeIndex];
  const countdown = getTimeRemaining(current.end_date);
  const discountBadge = formatDiscountLabel(
    current.discount_type ?? current.discountType ?? "percentage",
    current.discount_value ?? current.discountValue ?? 0
  );

  const rawImageUrl =
    current.banner_image_url || current.bannerImageUrl || "";
  const optimizedUrl = normalizeBannerImageUrl(rawImageUrl);
  const imageFailed = Boolean(failedImages[current.id]);
  const showImage = Boolean(optimizedUrl) && !imageFailed;

  const isHero = variant === "hero";
  const resolvedCtaHref =
    current.product || current.product_id
      ? getOfferProductHref(current)
      : slug
      ? `/offers?highlight=${encodeURIComponent(slug)}`
      : ctaHref;

  const handleImageError = () => {
    setFailedImages((prev) => ({ ...prev, [current.id]: true }));
  };

  return (
    <section
      aria-label="Maison Charcoal Limited Edition Offer"
      className={
        isHero
          ? "w-full"
          : "mx-auto max-w-7xl px-3 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-3 relative z-20"
      }
    >
      <div className="group relative mx-auto max-w-7xl overflow-hidden rounded-2xl border border-[#D4AF37]/30 bg-[#0a0a0a] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.85),0_0_40px_rgba(212,175,55,0.08)] transition-all duration-500 hover:border-[#D4AF37]/55 hover:shadow-[0_28px_70px_-20px_rgba(0,0,0,0.9),0_0_55px_rgba(212,175,55,0.16)]">
        {/* Fine champagne-gold top hairline */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-30 h-px bg-gradient-to-r from-transparent via-[#D4AF37]/80 to-transparent" />

        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
            className="grid grid-cols-1 lg:grid-cols-12 items-stretch"
          >
            {/* VISUAL COLUMN — On top for mobile, Right 5 cols (42%) on desktop */}
            <div className="relative order-1 lg:order-2 lg:col-span-5 min-h-[230px] sm:min-h-[280px] lg:min-h-[380px] bg-[#08080a] overflow-hidden">
              {showImage ? (
                <>
                  <img
                    src={optimizedUrl}
                    alt={current.title || "Maison Charcoal luxury offer"}
                    onError={handleImageError}
                    loading="eager"
                    className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  {/* Clean editorial edge blends (zero muddy overlay over whole photo) */}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/15 to-transparent lg:bg-gradient-to-r lg:from-[#0a0a0a] lg:via-[#0a0a0a]/25 lg:to-transparent" />
                  <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-[#D4AF37]/15" />
                </>
              ) : (
                <>
                  <LuxuryVisualFallback discountBadge={discountBadge} />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-transparent to-transparent lg:bg-gradient-to-r lg:from-[#0a0a0a] lg:via-transparent lg:to-transparent" />
                </>
              )}

              {/* Subtle carousel controls if multiple offers */}
              {liveOffers.length > 1 && (
                <div className="absolute bottom-3 right-3 z-20 flex items-center gap-1.5 rounded-full bg-black/70 border border-[#D4AF37]/30 p-1 backdrop-blur-md">
                  <button
                    type="button"
                    onClick={() =>
                      setActiveIndex(
                        (prev) => (prev - 1 + liveOffers.length) % liveOffers.length
                      )
                    }
                    aria-label="Previous offer"
                    className="p-1.5 rounded-full text-neutral-300 hover:text-[#D4AF37] hover:bg-white/10 transition-colors"
                  >
                    <ChevronLeft size={14} />
                  </button>
                  <span className="px-1 text-[10px] font-medium text-[#D4AF37] tabular-nums">
                    {safeIndex + 1}/{liveOffers.length}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveIndex((prev) => (prev + 1) % liveOffers.length)
                    }
                    aria-label="Next offer"
                    className="p-1.5 rounded-full text-neutral-300 hover:text-[#D4AF37] hover:bg-white/10 transition-colors"
                  >
                    <ChevronRight size={14} />
                  </button>
                </div>
              )}
            </div>

            {/* CONTENT COLUMN — Below image on mobile, Left 7 cols (58%) on desktop */}
            <div className="relative order-2 lg:order-1 lg:col-span-7 flex flex-col justify-center items-center lg:items-start text-center lg:text-left px-5 py-7 sm:px-9 sm:py-9 lg:px-12 lg:py-11 bg-[#0a0a0a] space-y-5">
              {/* Subtle ambient gold glow behind left corner only */}
              <div className="pointer-events-none absolute -top-24 -left-24 h-64 w-64 rounded-full bg-[#D4AF37]/[0.06] blur-3xl" />

              {/* Top Badges Row */}
              <div className="relative z-10 flex flex-wrap items-center justify-center lg:justify-start gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/30 bg-white/[0.03] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-neutral-300">
                  <Sparkles size={11} className="text-[#D4AF37]" />
                  Limited Edition
                </span>

                <span className="inline-flex items-center rounded-full border border-[#D4AF37]/60 bg-[#D4AF37]/12 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#D4AF37] shadow-[0_0_20px_rgba(212,175,55,0.18)]">
                  {discountBadge}
                </span>
              </div>

              {/* Main Editorial Title — NO truncation, NO line-clamp */}
              <div className="relative z-10 space-y-3 w-full">
                <h2 className="font-serif text-3xl sm:text-4xl xl:text-5xl font-semibold tracking-tight leading-[1.12] bg-gradient-to-r from-white via-[#FAF4E8] to-[#D4AF37] bg-clip-text text-transparent break-words">
                  {current.title}
                </h2>

                {/* Full Description — Always visible & legible */}
                <p className="text-sm sm:text-[15px] text-neutral-300 leading-relaxed max-w-xl mx-auto lg:mx-0">
                  {current.description && current.description.trim().length > 0
                    ? current.description
                    : "Experience Maison Charcoal's limited-time privilege across handcrafted extraits de parfum, pure alcohol-free attars, and aged Cambodian oud."}
                </p>
              </div>

              {/* Delicate Gold Divider */}
              <div className="relative z-10 w-full max-w-xl h-px bg-gradient-to-r from-transparent via-[#D4AF37]/35 to-transparent lg:from-[#D4AF37]/40 lg:via-[#D4AF37]/15 lg:to-transparent" />

              {/* Bottom Row: Countdown Timer + CTA */}
              <div className="relative z-10 w-full space-y-5">
                <div className="space-y-2">
                  <div className="flex items-center justify-center lg:justify-start gap-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#D4AF37]/90">
                    <Clock size={12} />
                    <span>Offer Ends In</span>
                  </div>

                  <div className="grid grid-cols-4 gap-2 sm:gap-3 w-full max-w-sm mx-auto lg:mx-0">
                    <CountdownBox
                      value={countdown.days}
                      label="Days"
                      mounted={mounted}
                    />
                    <CountdownBox
                      value={countdown.hours}
                      label="Hours"
                      mounted={mounted}
                    />
                    <CountdownBox
                      value={countdown.minutes}
                      label="Min"
                      mounted={mounted}
                    />
                    <CountdownBox
                      value={countdown.seconds}
                      label="Sec"
                      mounted={mounted}
                    />
                  </div>
                </div>

                {/* CTAs */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-3 pt-1">
                  <Link
                    href={resolvedCtaHref}
                    className="group/btn inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#b38728] via-[#D4AF37] to-[#f5d061] px-8 py-3.5 text-xs font-bold uppercase tracking-[0.2em] text-[#0a0a0a] shadow-[0_10px_30px_-8px_rgba(212,175,55,0.45)] transition-all duration-300 hover:brightness-110 hover:shadow-[0_14px_38px_-6px_rgba(212,175,55,0.65)] active:scale-[0.98] w-full sm:w-auto"
                  >
                    <span>Shop Now</span>
                    <ArrowRight
                      size={15}
                      className="transition-transform duration-300 group-hover/btn:translate-x-1"
                    />
                  </Link>

                  {showAllOffersLink && (
                    <Link
                      href="/offers"
                      className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#D4AF37]/30 bg-transparent px-6 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-[#f3e8d2] transition-all duration-300 hover:border-[#D4AF37] hover:bg-[#D4AF37]/10 hover:text-[#D4AF37] w-full sm:w-auto"
                    >
                      <span>View All Offers</span>
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Pagination Dots when multiple active offers exist */}
        {liveOffers.length > 1 && (
          <div className="relative z-20 flex items-center justify-center lg:justify-start lg:pl-12 gap-2 pb-4 -mt-1 bg-[#0a0a0a]">
            {liveOffers.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`Show offer ${idx + 1}: ${item.title}`}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  idx === safeIndex
                    ? "w-8 bg-[#D4AF37]"
                    : "w-2 bg-neutral-700 hover:bg-[#D4AF37]/50"
                }`}
              />
            ))}
          </div>
        )}

        {/* Fine champagne-gold bottom hairline */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-px bg-gradient-to-r from-transparent via-[#D4AF37]/40 to-transparent" />
      </div>
    </section>
  );
}

export default OfferBanner;
