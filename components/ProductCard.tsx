// components/ProductCard.tsx
"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ShoppingBag, Eye, Star, Sparkles, Check, Flame } from "lucide-react";
import { addToCart } from "@/lib/cart";
import { alertToast } from "@/lib/alerts";
import { LUXURY_BLUR_DATA_URL } from "@/lib/image-blur";
import {
  calculateDiscountedPrice,
  formatDiscountLabel,
} from "@/lib/offer-utils";
import type { ActiveProductOffer } from "@/lib/queries";

export type ProductVariant = {
  id?: string;
  size: string;
  price: number;
  discountPrice?: number | null;
  stock: number;
};

export type ProductCardData = {
  id: string;
  name: string;
  slug?: string;
  description?: string;
  price: number;
  discountPrice?: number | null;
  brand?: string;
  size?: string;
  category?: any;
  targetPage?: string;
  images?: any[];
  rating?: number;
  reviewCount?: number;
  isFeatured?: boolean;
  isBestSeller?: boolean;
  isNewArrival?: boolean;
  stock?: number;
  notes?: any;
  fragranceType?: string;
  sku?: string;
  variants?: ProductVariant[];
  activeOffer?: ActiveProductOffer | null;
  createdAt?: string;
  updatedAt?: string;
};

type ProductCardProps = {
  product: ProductCardData;
};

const PLACEHOLDER_IMAGE = "/images/products/placeholder.jpg";

function normalizeImages(input?: any[]): string[] {
  if (!Array.isArray(input) || input.length === 0) return [PLACEHOLDER_IMAGE];

  const urls = input
    .map((item) => {
      if (typeof item === "string") return item;
      if (item && typeof item === "object" && typeof item.url === "string") {
        return item.url;
      }
      return null;
    })
    .filter((url): url is string => Boolean(url && url.trim().length > 0));

  return urls.length > 0 ? urls : [PLACEHOLDER_IMAGE];
}

export function ProductCard({ product }: ProductCardProps) {
  const [added, setAdded] = useState(false);
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);

  const images = normalizeImages(product.images);
  const [imgSrc, setImgSrc] = useState(images[0]);

  useEffect(() => {
    setImgSrc(images[0]);
  }, [images[0]]);

  // Desktop-only 3D tilt state
  const cardRef = useRef<HTMLDivElement>(null);
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);
  const [glarePos, setGlarePos] = useState({ x: 50, y: 50, opacity: 0 });
  const [isHovered, setIsHovered] = useState(false);

  const variants =
    Array.isArray(product.variants) && product.variants.length > 0
      ? product.variants
      : [];

  const hasVariants = variants.length > 0;
  const activeVariant = hasVariants
    ? variants[selectedVariantIdx] || variants[0]
    : null;

  const rawOffer = product.activeOffer || null;
  const offerIsLive = (() => {
    if (!rawOffer || rawOffer.is_active === false) return false;
    const now = Date.now();
    const start = new Date(rawOffer.start_date).getTime();
    const end = new Date(rawOffer.end_date).getTime();
    return start <= now && end > now;
  })();
  const activeOffer = offerIsLive ? rawOffer : null;

  const originalPrice = activeVariant
    ? Number(activeVariant.price)
    : Number(product.price);

  const staticSalePrice = activeVariant
    ? activeVariant.discountPrice && Number(activeVariant.discountPrice) > 0
      ? Number(activeVariant.discountPrice)
      : Number(activeVariant.price)
    : product.discountPrice && Number(product.discountPrice) > 0
    ? Number(product.discountPrice)
    : Number(product.price);

  const offerPricing = activeOffer
    ? calculateDiscountedPrice(originalPrice, activeOffer)
    : null;

  const hasSpecialOffer = Boolean(offerPricing && offerPricing.hasOffer);
  const displayPrice = hasSpecialOffer
    ? Math.min(offerPricing!.discountedPrice, staticSalePrice)
    : staticSalePrice;

  const hasDiscount = Boolean(originalPrice && displayPrice < originalPrice);

  const discountPercentage = hasDiscount
    ? Math.round(((originalPrice - displayPrice) / originalPrice) * 100)
    : null;

  const offerBadgeText = activeOffer
    ? formatDiscountLabel(activeOffer.discount_type, activeOffer.discount_value)
    : null;

  const displaySize = activeVariant
    ? activeVariant.size
    : product.size || "100ml";

  const stockAvailable = activeVariant
    ? Number(activeVariant.stock)
    : Number(product.stock ?? 10);

  const isOutOfStock = stockAvailable <= 0;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (isOutOfStock) {
      alertToast(`"${product.name}" (${displaySize}) is currently out of stock`, "info");
      return;
    }

    const cartProduct = hasSpecialOffer
      ? {
          ...product,
          discountPrice: displayPrice,
          appliedOfferId: activeOffer?.id || null,
          appliedOfferTitle: activeOffer?.title || null,
          variants: hasVariants
            ? variants.map((v) =>
                v.size === displaySize
                  ? { ...v, discountPrice: displayPrice }
                  : v
              )
            : undefined,
        }
      : product;

    (addToCart as any)(cartProduct, 1, displaySize);
    setAdded(true);
    alertToast(`"${product.name}" (${displaySize}) added to your bag`, "success");
    setTimeout(() => setAdded(false), 2000);
  };

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (
      !cardRef.current ||
      (typeof window !== "undefined" &&
        window.matchMedia?.("(pointer: coarse)")?.matches)
    ) {
      return;
    }
    const rect = cardRef.current.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const rX = (mouseY / height - 0.5) * -14;
    const rY = (mouseX / width - 0.5) * 14;

    setRotateX(rX);
    setRotateY(rY);
    setGlarePos({
      x: (mouseX / width) * 100,
      y: (mouseY / height) * 100,
      opacity: 0.14,
    });
  }, []);

  const handleMouseEnter = useCallback(() => {
    setIsHovered(true);
  }, []);

  const handleMouseLeave = useCallback(() => {
    setIsHovered(false);
    setRotateX(0);
    setRotateY(0);
    setGlarePos((prev) => ({ ...prev, opacity: 0 }));
  }, []);

  const productUrl = `/product/${product.slug || product.id}`;

  const categoryLabel =
    typeof product.category === "string"
      ? product.category
      : product.category?.name || "Eau De Parfum";

  return (
    <div style={{ perspective: "1000px" }} className="relative w-full">
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        initial={false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        style={{
          transformStyle: "preserve-3d",
          transform: isHovered
            ? `rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.015, 1.015, 1.015)`
            : "rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)",
          transition: isHovered
            ? "transform 0.1s ease-out"
            : "transform 0.45s cubic-bezier(0.2, 0.8, 0.2, 1)",
        }}
        className={`group relative flex flex-col rounded-2xl bg-gradient-to-b from-obsidian-900/90 to-obsidian-950/95 border shadow-luxury hover:shadow-gold-card backdrop-blur-md overflow-hidden ${
          hasSpecialOffer
            ? "border-[#D4AF37]/60 shadow-[0_0_26px_rgba(212,175,55,0.14)] hover:border-[#D4AF37]"
            : "border-neutral-800/80 hover:border-gold/50"
        }`}
      >
        <div
          className="pointer-events-none absolute inset-0 z-30 rounded-2xl transition-opacity duration-300"
          style={{
            background: `radial-gradient(circle 280px at ${glarePos.x}% ${glarePos.y}%, rgba(212, 175, 55, ${glarePos.opacity}), transparent 70%)`,
          }}
        />

        {/* Merchandising Badges */}
        <div
          style={{ transform: "translateZ(30px)" }}
          className="absolute top-3 left-3 z-20 flex flex-col gap-1.5 items-start pointer-events-none"
        >
          {hasSpecialOffer && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#0a0a0a]/95 border border-[#D4AF37] px-2.5 py-1 text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.16em] text-[#D4AF37] shadow-[0_0_16px_rgba(212,175,55,0.45)] backdrop-blur-md">
              <Flame size={10} className="text-[#D4AF37] shrink-0" />
              SPECIAL OFFER
            </span>
          )}
          {(hasSpecialOffer ? offerBadgeText : discountPercentage ? `SAVE ${discountPercentage}%` : null) && (
            <span
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider shadow-sm backdrop-blur-md ${
                hasSpecialOffer
                  ? "bg-gradient-to-r from-[#b38728] via-[#D4AF37] to-[#f5d061] text-[#0a0a0a]"
                  : "bg-rose-900/85 text-rose-200 border border-rose-500/40"
              }`}
            >
              {hasSpecialOffer ? offerBadgeText : `SAVE ${discountPercentage}%`}
            </span>
          )}
          {product.isBestSeller && (
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-gold/20 text-gold border border-gold/40 shadow-gold-glow backdrop-blur-md flex items-center gap-1">
              <Sparkles size={10} />
              BEST SELLER
            </span>
          )}
          {isOutOfStock && (
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-neutral-900/90 text-neutral-400 border border-neutral-700 backdrop-blur-md">
              OUT OF STOCK
            </span>
          )}
        </div>

        {/* Optimized Next.js Image */}
        <Link
          href={productUrl}
          style={{ transform: "translateZ(15px)" }}
          className="relative block w-full aspect-[4/5] overflow-hidden bg-obsidian-950"
        >
          <Image
            src={imgSrc}
            alt={`${product.name} ${displaySize} ${categoryLabel} by Maison Charcoal — buy online in Pakistan`}
            fill
            loading="lazy"
            decoding="async"
            quality={80}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            placeholder="blur"
            blurDataURL={LUXURY_BLUR_DATA_URL}
            onError={() => {
              if (imgSrc !== PLACEHOLDER_IMAGE) setImgSrc(PLACEHOLDER_IMAGE);
            }}
            className="object-cover object-center transform group-hover:scale-105 transition-transform duration-500 ease-out"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-obsidian-950 via-transparent to-transparent opacity-60 group-hover:opacity-30 transition-opacity duration-300" />

          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 pointer-events-none">
            <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-obsidian-950/85 text-gold border border-gold/40 backdrop-blur-md shadow-2xl transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
              <Eye size={13} />
              View Flacon
            </span>
          </div>
        </Link>

        {/* Content Container */}
        <div
          style={{ transform: "translateZ(20px)" }}
          className="p-3 sm:p-5 flex flex-col flex-1 justify-between gap-2"
        >
          <div>
            <div className="flex items-center justify-between text-[10px] sm:text-[11px] mb-1">
              <span className="uppercase tracking-widest text-gold/80 font-medium truncate max-w-[90px] sm:max-w-none">
                {categoryLabel}
              </span>
              <div className="flex items-center gap-1 text-amber-400 shrink-0">
                <Star size={11} className="fill-amber-400 text-amber-400" />
                <span className="font-semibold text-neutral-300 text-[11px] sm:text-xs">
                  {product.rating ? product.rating.toFixed(1) : "5.0"}
                </span>
              </div>
            </div>

            <Link href={productUrl}>
              <h3 className="font-serif text-xs sm:text-base font-semibold text-ivory group-hover:text-gold transition-colors line-clamp-1">
                {product.name}
              </h3>
            </Link>

            <p className="mt-1 text-[11px] sm:text-xs text-neutral-400 line-clamp-2 leading-relaxed hidden sm:block">
              {product.description ||
                "A masterfully blended luxury fragrance crafted with rare natural essences."}
            </p>

            {hasVariants && variants.length > 1 && (
              <div className="mt-2 sm:mt-3 flex items-center gap-1 sm:gap-1.5 flex-wrap">
                {variants.map((v, idx) => {
                  const isSelected = idx === selectedVariantIdx;
                  return (
                    <button
                      key={v.id || `${v.size}-${idx}`}
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setSelectedVariantIdx(idx);
                      }}
                      className={`px-1.5 py-0.5 rounded text-[9px] sm:text-[10px] font-medium transition-all ${
                        isSelected
                          ? "bg-gold text-obsidian-950 font-semibold shadow-gold-glow"
                          : "bg-obsidian-800/80 text-neutral-300 hover:text-gold hover:bg-obsidian-700/80 border border-neutral-800"
                      }`}
                      title={`Select ${v.size} (PKR ${Number(v.discountPrice || v.price).toLocaleString()})`}
                    >
                      {v.size}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="mt-2 sm:mt-4 pt-2 sm:pt-3 border-t border-neutral-800/80 flex items-center justify-between gap-1.5 sm:gap-2">
            <div className="flex flex-col min-w-0">
              {hasDiscount ? (
                <div className="flex flex-wrap items-baseline gap-1 sm:gap-2">
                  <span className="text-xs sm:text-base font-bold text-gold tracking-tight whitespace-nowrap">
                    PKR {Number(displayPrice).toLocaleString()}
                  </span>
                  <span className="text-[10px] sm:text-xs text-neutral-500 line-through whitespace-nowrap">
                    PKR {Number(originalPrice).toLocaleString()}
                  </span>
                </div>
              ) : (
                <span className="text-xs sm:text-base font-bold text-gold tracking-tight whitespace-nowrap">
                  PKR {Number(displayPrice).toLocaleString()}
                </span>
              )}
              <span className="text-[9px] sm:text-[10px] text-neutral-400 flex items-center gap-1 truncate">
                <span className="font-medium text-neutral-300">{displaySize}</span>
                {hasVariants && variants.length > 1 && (
                  <span className="text-gold/60">({variants.length})</span>
                )}
              </span>
            </div>

            <motion.button
              whileTap={{ scale: 0.92 }}
              onClick={handleQuickAdd}
              disabled={isOutOfStock}
              className={`p-1.5 sm:p-2.5 rounded-full border transition-all duration-300 flex items-center justify-center shrink-0 ${
                isOutOfStock
                  ? "border-neutral-800 bg-neutral-900/50 text-neutral-600 cursor-not-allowed"
                  : added
                  ? "bg-emerald-500 text-obsidian-950 border-emerald-400 shadow-md"
                  : "border-gold/50 bg-gold/10 text-gold hover:bg-gold hover:text-obsidian-950 hover:shadow-gold-glow"
              }`}
              title={isOutOfStock ? "Out of stock" : `Add ${displaySize} to bag`}
              aria-label={`Add ${product.name} to cart`}
            >
              {added ? (
                <Check size={14} className="sm:w-4 sm:h-4" />
              ) : (
                <ShoppingBag size={14} className="sm:w-4 sm:h-4" />
              )}
            </motion.button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
