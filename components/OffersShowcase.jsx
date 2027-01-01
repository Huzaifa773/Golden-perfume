// components/OffersShowcase.jsx
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Calendar,
  Clock,
  MessageCircle,
  Sparkles,
  Tag,
} from "lucide-react";
import {
  calculateDiscountedPrice,
  formatDiscountLabel,
  getOfferProductHref,
  getTimeRemaining,
} from "@/lib/offer-utils";
import { OfferBanner } from "@/components/OfferBanner";

function pad(n) {
  return String(Math.max(0, n)).padStart(2, "0");
}

function normalizeOfferCardImage(rawUrl) {
  if (!rawUrl || typeof rawUrl !== "string") return "";
  const url = rawUrl.trim();
  if (
    url.includes("res.cloudinary.com") &&
    url.includes("/upload/") &&
    !url.includes("/upload/f_auto") &&
    !url.includes("/upload/c_fill")
  ) {
    return url.replace(
      "/upload/",
      "/upload/f_auto,q_auto,c_fill,g_auto,w_800,h_520/"
    );
  }
  return url;
}

function OfferCard({ offer, mounted, nowMs }) {
  const [imgFailed, setImgFailed] = useState(false);
  const countdown = useMemo(
    () => getTimeRemaining(offer.end_date),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [offer.end_date, nowMs]
  );

  const badge = formatDiscountLabel(offer.discount_type, offer.discount_value);
  const productHref = getOfferProductHref(offer);
  const hasLinkedProduct = Boolean(offer.product);
  const priceCalc = hasLinkedProduct
    ? calculateDiscountedPrice(offer.product.price, offer)
    : null;
  const cardImgUrl = normalizeOfferCardImage(
    offer.banner_image_url || offer.product?.image || ""
  );
  const showCardImg = Boolean(cardImgUrl) && !imgFailed;
  const whatsappText = encodeURIComponent(
    `Assalam o Alaikum Maison Charcoal! I want to claim the "${offer.title}" (${badge})${
      hasLinkedProduct ? ` for ${offer.product.name}` : ""
    }.`
  );

  const endDateFormatted = new Date(offer.end_date).toLocaleDateString(
    "en-PK",
    {
      day: "numeric",
      month: "short",
      year: "numeric",
    }
  );

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="card-luxury flex flex-col justify-between bg-[#0a0a0a] border border-gold/25 hover:border-gold/65 overflow-hidden group"
    >
      {/* Image Header */}
      <div className="relative h-56 w-full overflow-hidden card-shine bg-[#08080a]">
        {showCardImg ? (
          <img
            src={cardImgUrl}
            alt={offer.title}
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover object-center brightness-90 contrast-105 transition-transform duration-700 group-hover:scale-110"
          />
        ) : (
          <div className="h-full w-full bg-[radial-gradient(circle_at_30%_20%,rgba(212,175,55,0.28),transparent_55%),linear-gradient(135deg,#0a0a0a_0%,#191408_100%)] flex items-center justify-center">
            <div className="h-20 w-20 rounded-full border border-[#D4AF37]/45 bg-[#D4AF37]/10 flex flex-col items-center justify-center text-[#D4AF37] shadow-[0_0_30px_rgba(212,175,55,0.2)]">
              <span className="font-serif text-xl font-bold leading-none">MC</span>
              <span className="text-[7px] uppercase tracking-[0.22em] text-[#f3e8d2]/75 mt-1">
                Parfums
              </span>
            </div>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/45 to-[#0a0a0a]/20" />

        <div className="absolute top-4 left-4 flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-gold-600 via-gold to-gold-400 px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-obsidian-950 shadow-gold-glow">
            <Sparkles size={11} />
            {badge}
          </span>
        </div>

        <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-[10px] text-neutral-300">
          <span className="inline-flex items-center gap-1 rounded-full bg-black/75 border border-gold/25 px-2.5 py-1 backdrop-blur-md">
            <Calendar size={10} className="text-gold" />
            Valid till {endDateFormatted}
          </span>
        </div>
      </div>

      {/* Body */}
      <div className="p-6 flex flex-col flex-1 justify-between space-y-5">
        <div className="space-y-2.5">
          <h3 className="font-serif text-xl sm:text-2xl font-bold text-ivory group-hover:text-gold transition-colors">
            {offer.title}
          </h3>
          <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
            {offer.description ||
              "Experience Maison Charcoal luxury extraits de parfum, pure alcohol-free attars, and aged Cambodian oud with this exclusive limited-time privilege."}
          </p>

          {hasLinkedProduct && priceCalc && (
            <Link
              href={productHref}
              className="mt-2 flex items-center justify-between gap-3 rounded-xl border border-[#D4AF37]/25 bg-[#111114]/90 px-3 py-2.5 hover:border-[#D4AF37]/60 transition-colors"
            >
              <div className="min-w-0">
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#D4AF37] font-semibold">
                  Featured Fragrance
                </p>
                <p className="text-xs font-serif font-semibold text-ivory truncate">
                  {offer.product.name}
                </p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-xs font-bold text-[#D4AF37] whitespace-nowrap">
                  PKR {priceCalc.discountedPrice.toLocaleString()}
                </p>
                {priceCalc.hasOffer && (
                  <p className="text-[10px] text-neutral-500 line-through whitespace-nowrap">
                    PKR {priceCalc.originalPrice.toLocaleString()}
                  </p>
                )}
              </div>
            </Link>
          )}
        </div>

        {/* Countdown Grid */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] text-gold/90 font-semibold">
            <Clock size={11} />
            <span>Privilege Expires In</span>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {[
              { v: countdown.days, l: "Days" },
              { v: countdown.hours, l: "Hrs" },
              { v: countdown.minutes, l: "Min" },
              { v: countdown.seconds, l: "Sec" },
            ].map((item) => (
              <div
                key={item.l}
                className="rounded-lg bg-black/80 border border-gold/25 py-2 text-center"
              >
                <div className="font-serif text-base sm:text-lg font-bold text-gold tabular-nums leading-none">
                  {mounted ? pad(item.v) : "--"}
                </div>
                <div className="text-[9px] uppercase tracking-widest text-neutral-400 mt-1">
                  {item.l}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
          <Link
            href={productHref}
            className="btn-primary flex-1 !py-2.5 !text-xs uppercase tracking-wider"
          >
            <span>{hasLinkedProduct ? "Shop Now" : "Shop Collection"}</span>
            <ArrowRight size={14} />
          </Link>
          <a
            href={`https://wa.me/923148759109?text=${whatsappText}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary !py-2.5 !px-4 !text-xs uppercase tracking-wider"
          >
            <MessageCircle size={14} className="text-emerald-400" />
            <span>Claim</span>
          </a>
        </div>
      </div>
    </motion.article>
  );
}

export function OffersGridSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="rounded-2xl border border-neutral-800 bg-[#0a0a0a] overflow-hidden animate-pulse"
        >
          <div className="h-56 bg-neutral-900" />
          <div className="p-6 space-y-4">
            <div className="h-6 w-3/4 bg-neutral-800 rounded" />
            <div className="h-4 w-full bg-neutral-800/70 rounded" />
            <div className="grid grid-cols-4 gap-2">
              {[1, 2, 3, 4].map((j) => (
                <div key={j} className="h-12 bg-neutral-800/80 rounded-lg" />
              ))}
            </div>
            <div className="h-10 w-full bg-gold/15 rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * @param {{ initialOffers?: Array<any> }} props
 */
export default function OffersShowcase({ initialOffers = [] }) {
  const [mounted, setMounted] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    setMounted(true);
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const liveOffers = useMemo(() => {
    if (!mounted) return initialOffers;
    return initialOffers.filter((o) => {
      const start = new Date(o.start_date).getTime();
      const end = new Date(o.end_date).getTime();
      return o.is_active && start <= nowMs && end > nowMs;
    });
  }, [initialOffers, mounted, nowMs]);

  if (liveOffers.length === 0) {
    return (
      <div className="rounded-3xl border border-gold/25 bg-[#0a0a0a] p-12 sm:p-16 text-center space-y-5 shadow-luxury">
        <div className="mx-auto h-16 w-16 rounded-2xl bg-gold/10 border border-gold/30 flex items-center justify-center text-gold">
          <Tag size={28} />
        </div>
        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-ivory">
          No Active Privileges Right Now
        </h2>
        <p className="text-xs sm:text-sm text-neutral-400 max-w-md mx-auto leading-relaxed">
          Our current seasonal promotions have concluded. Explore our signature
          extraits de parfum, pure alcohol-free attars, and aged Cambodian oud
          collection — complimentary VIP delivery applies above PKR 15,000.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link href="/shop" className="btn-primary !text-xs uppercase tracking-wider">
            <span>Explore Boutique</span>
            <ArrowRight size={14} />
          </Link>
          <Link href="/attar" className="btn-secondary !text-xs uppercase tracking-wider">
            Pure Attars &amp; Oud
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      {/* Featured Top Spotlight */}
      <OfferBanner
        offers={liveOffers}
        ctaHref="/shop"
        variant="hero"
        showAllOffersLink={false}
      />

      {/* Full Grid of All Live Offers */}
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-neutral-800/80 pb-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.25em] text-gold font-semibold">
              Active Campaigns
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-ivory mt-1">
              {liveOffers.length} Live{" "}
              {liveOffers.length === 1 ? "Privilege" : "Privileges"}
            </h2>
          </div>
          <p className="text-xs text-neutral-400">
            Automatically updated — expired offers are hidden instantly.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {liveOffers.map((offer) => (
            <OfferCard
              key={offer.id}
              offer={offer}
              mounted={mounted}
              nowMs={nowMs}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
