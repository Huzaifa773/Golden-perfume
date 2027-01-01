// components/ProductDetailClient.tsx
"use client";

import { useState, useCallback, useEffect } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ShoppingBag,
  Zap,
  Star,
  ShieldCheck,
  Truck,
  Sparkles,
  Droplets,
  Plus,
  Minus,
  Check,
  ChevronRight,
  Clock,
  Flame,
} from "lucide-react";
import { addToCart } from "@/lib/cart";
import { ProductCard, type ProductCardData } from "@/components/ProductCard";
import { alertAddToCart, alertToast } from "@/lib/alerts";
import { LUXURY_BLUR_DATA_URL } from "@/lib/image-blur";
import { getCategoryHref } from "@/lib/seo";
import {
  calculateDiscountedPrice,
  formatDiscountLabel,
  getTimeRemaining,
} from "@/lib/offer-utils";
import type { ActiveProductOffer } from "@/lib/queries";

const ProductReviews = dynamic(
  () => import("@/components/ProductReviews").then((m) => m.ProductReviews),
  {
    ssr: false,
    loading: () => (
      <div className="mt-20 pt-16 border-t border-neutral-800 py-12 text-center text-xs text-neutral-400">
        Loading connoisseur reviews...
      </div>
    ),
  }
);

export interface ProductDetailData {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  discountPrice: number | null;
  brand: string;
  size: string;
  fragranceType: string;
  sku: string;
  stock: number;
  isFeatured: boolean;
  isBestSeller: boolean;
  isNewArrival: boolean;
  notes: { top?: string[]; heart?: string[]; base?: string[] } | null;
  targetPage: string;
  category: string;
  categoryName: string;
  images: string[];
  variants: {
    id: string;
    size: string;
    price: number;
    discountPrice: number | null;
    stock: number;
    position?: number;
  }[];
  rating: number;
  reviewCount: number;
  activeOffer?: ActiveProductOffer | null;
}

export function ProductDetailClient({
  product,
  relatedProducts,
}: {
  product: ProductDetailData;
  relatedProducts: ProductCardData[];
}) {
  const router = useRouter();

  const images =
    product.images && product.images.length > 0
      ? product.images
      : ["/images/products/placeholder.jpg"];

  const variants =
    product.variants && product.variants.length > 0
      ? product.variants
      : [
          {
            id: "",
            size: product.size || "100ml",
            price: product.price,
            discountPrice: product.discountPrice,
            stock: product.stock,
          },
        ];

  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState(variants[0]);
  const [quantity, setQuantity] = useState(1);
  const [addedToast, setAddedToast] = useState(false);
  const [ratingStats, setRatingStats] = useState({
    avg: product.rating || 5,
    count: product.reviewCount || 0,
  });
  const [mounted, setMounted] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    setMounted(true);
    if (!product.activeOffer) return;
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, [product.activeOffer]);

  const handleRatingUpdate = useCallback((avg: number, count: number) => {
    setRatingStats((prev) =>
      prev.avg === avg && prev.count === count ? prev : { avg, count }
    );
  }, []);

  const rawOffer = product.activeOffer || null;
  const activeOffer =
    rawOffer && rawOffer.is_active !== false
      ? (() => {
          const checkNow = mounted ? nowMs : Date.now();
          const start = new Date(rawOffer.start_date).getTime();
          const end = new Date(rawOffer.end_date).getTime();
          return start <= checkNow && end > checkNow ? rawOffer : null;
        })()
      : null;

  const activeVariant = selectedVariant || variants[0];
  const originalPrice = Number(activeVariant?.price ?? product.price);
  const staticSalePrice =
    activeVariant?.discountPrice && Number(activeVariant.discountPrice) > 0
      ? Number(activeVariant.discountPrice)
      : Number(activeVariant?.price ?? product.price);

  const offerPricing = activeOffer
    ? calculateDiscountedPrice(originalPrice, activeOffer)
    : null;
  const hasSpecialOffer = Boolean(offerPricing && offerPricing.hasOffer);
  const currentPrice = hasSpecialOffer
    ? Math.min(offerPricing!.discountedPrice, staticSalePrice)
    : staticSalePrice;

  const hasDiscount = currentPrice < originalPrice;
  const offerCountdown = activeOffer
    ? getTimeRemaining(activeOffer.end_date)
    : null;
  const offerBadgeText = activeOffer
    ? formatDiscountLabel(activeOffer.discount_type, activeOffer.discount_value)
    : null;
  const currentStock =
    activeVariant?.stock !== undefined
      ? Number(activeVariant.stock)
      : Number(product.stock || 0);

  const productForCart = {
    ...product,
    images,
    price: originalPrice,
    discountPrice: hasDiscount ? currentPrice : null,
    size: activeVariant?.size || product.size || "100ml",
    selectedVariantId: activeVariant?.id || null,
    stock: currentStock,
    appliedOfferId: hasSpecialOffer ? activeOffer?.id || null : null,
    appliedOfferTitle: hasSpecialOffer ? activeOffer?.title || null : null,
    variants: variants.map((v) => {
      if (v.size !== (activeVariant?.size || product.size)) return v;
      return {
        ...v,
        discountPrice: hasDiscount ? currentPrice : v.discountPrice,
      };
    }),
  };

  const handleAddToCart = async () => {
    if (currentStock <= 0) {
      alertToast(
        `Sorry, ${activeVariant?.size || "this size"} is currently out of stock.`,
        "error"
      );
      return;
    }

    (addToCart as any)(productForCart, quantity, activeVariant?.size || product.size);
    setAddedToast(true);
    setTimeout(() => setAddedToast(false), 2200);

    const viewCart = await alertAddToCart({
      name: `${product.name} (${activeVariant?.size || product.size})`,
      price: currentPrice * quantity,
      image: images[0],
    });
    if (viewCart) {
      router.push("/cart");
    }
  };

  const handleBuyNow = () => {
    if (currentStock <= 0) {
      alertToast(
        `Sorry, ${activeVariant?.size || "this size"} is currently out of stock.`,
        "error"
      );
      return;
    }

    (addToCart as any)(productForCart, quantity, activeVariant?.size || product.size);
    router.push("/checkout");
  };

  return (
    <div className="min-h-screen bg-obsidian-950 text-neutral-100 py-6 sm:py-10 px-3 sm:px-4 md:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-6 sm:mb-8">
          <ol className="flex items-center gap-2 text-xs text-neutral-400 overflow-x-auto whitespace-nowrap">
            <li>
              <Link href="/" className="hover:text-gold transition-colors">
                Home
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight size={12} className="text-neutral-600" />
            </li>
            <li>
              <Link href="/shop" className="hover:text-gold transition-colors">
                Boutique
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight size={12} className="text-neutral-600" />
            </li>
            <li>
              <Link
                href={getCategoryHref(product.categoryName || product.category)}
                className="text-gold hover:underline capitalize"
              >
                {product.categoryName || product.category || "Perfume"}
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight size={12} className="text-neutral-600" />
            </li>
            <li aria-current="page" className="text-ivory font-medium truncate max-w-[220px]">
              {product.name}
            </li>
          </ol>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-start">
          {/* Left Column: Image Gallery */}
          <div className="flex flex-col gap-4">
            <motion.div
              key={activeImgIdx}
              initial={{ opacity: 0.8 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.2 }}
              className="relative w-full max-h-[380px] sm:max-h-none aspect-square sm:aspect-[4/5] rounded-2xl sm:rounded-3xl overflow-hidden bg-obsidian-900 border border-gold/30 shadow-2xl group mx-auto"
            >
              <Image
                src={images[activeImgIdx] || images[0]}
                alt={`${product.name} ${product.size || ""} ${product.categoryName || "luxury perfume"} by ${product.brand || "Maison Charcoal"} — buy online in Pakistan`.trim()}
                fill
                priority
                fetchPriority="high"
                quality={80}
                sizes="(max-width: 1024px) 100vw, 50vw"
                placeholder="blur"
                blurDataURL={LUXURY_BLUR_DATA_URL}
                className="object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-obsidian-950/60 via-transparent to-transparent pointer-events-none" />

              <div className="absolute top-4 left-4 z-10 flex flex-col items-start gap-2">
                {hasSpecialOffer && (
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-[#0a0a0a]/95 border border-[#D4AF37] px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#D4AF37] shadow-[0_0_24px_rgba(212,175,55,0.45)] backdrop-blur-md">
                    <Flame size={13} className="text-[#D4AF37]" />
                    <span>Special Offer &bull; {offerBadgeText}</span>
                  </div>
                )}
                {product.isBestSeller && (
                  <div className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-gold text-obsidian-950 shadow-gold-glow flex items-center gap-1.5">
                    <Sparkles size={12} />
                    Best Seller Flacon
                  </div>
                )}
              </div>
            </motion.div>

            {images.length > 1 && (
              <div className="flex items-center gap-3 overflow-x-auto pb-2">
                {images.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImgIdx(idx)}
                    aria-label={`View image ${idx + 1} of ${product.name}`}
                    className={`relative h-20 w-20 rounded-xl overflow-hidden border-2 transition-all duration-200 shrink-0 ${
                      activeImgIdx === idx
                        ? "border-gold shadow-gold-glow scale-105"
                        : "border-neutral-800 opacity-60 hover:opacity-100"
                    }`}
                  >
                    <Image
                      src={imgUrl}
                      alt={`Maison Charcoal ${product.name} Perfume Bottle view ${idx + 1}`}
                      fill
                      loading="lazy"
                      sizes="80px"
                      className="object-cover object-center"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Details */}
          <div className="space-y-6">
            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="uppercase tracking-[0.2em] text-gold font-semibold">
                  {product.brand || "Maison Charcoal Haute Parfumerie"}
                </span>
                <div className="flex items-center gap-1.5 text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-full border border-amber-500/20">
                  <Star size={13} className="fill-amber-400 text-amber-400" />
                  <span className="font-bold text-xs text-amber-200">
                    {ratingStats.avg.toFixed(1)}
                  </span>
                  <span className="text-[10px] text-neutral-400">
                    (
                    {ratingStats.count > 0
                      ? `${ratingStats.count} connoisseur${ratingStats.count === 1 ? "" : "s"}`
                      : "New"}
                    )
                  </span>
                </div>
              </div>

              <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-ivory tracking-tight leading-tight">
                {product.name}
              </h1>

              <p className="text-xs text-neutral-400 mt-2">
                Classification:{" "}
                <span className="text-neutral-200 font-medium">
                  {product.fragranceType || "Eau De Parfum"}
                </span>{" "}
                &bull; SKU:{" "}
                <span className="font-mono text-gold/80">
                  {product.sku || "MC-VIP-001"}
                </span>
              </p>
            </div>

            {/* Active Luxury Offer Spotlight Box */}
            {hasSpecialOffer && activeOffer && offerCountdown && (
              <div className="relative overflow-hidden rounded-2xl border border-[#D4AF37]/50 bg-gradient-to-br from-[#141007] via-[#0a0a0a] to-[#0a0a0a] p-5 shadow-[0_0_32px_rgba(212,175,55,0.14)] space-y-4">
                <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent" />

                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1.5 max-w-md">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#D4AF37]/60 bg-[#D4AF37]/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#D4AF37]">
                        <Flame size={10} />
                        Special Offer
                      </span>
                      <span className="inline-flex items-center rounded-full bg-gradient-to-r from-[#b38728] via-[#D4AF37] to-[#f5d061] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#0a0a0a]">
                        {offerBadgeText}
                      </span>
                    </div>
                    <h2 className="font-serif text-lg sm:text-xl font-bold text-ivory">
                      {activeOffer.title}
                    </h2>
                    {activeOffer.description && (
                      <p className="text-xs text-neutral-300 leading-relaxed">
                        {activeOffer.description}
                      </p>
                    )}
                  </div>
                </div>

                {/* Live Countdown */}
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D4AF37]/90">
                    <Clock size={11} />
                    <span>Offer Ends In</span>
                  </div>
                  <div className="grid grid-cols-4 gap-2 max-w-xs">
                    {[
                      { v: offerCountdown.days, l: "Days" },
                      { v: offerCountdown.hours, l: "Hrs" },
                      { v: offerCountdown.minutes, l: "Min" },
                      { v: offerCountdown.seconds, l: "Sec" },
                    ].map((t) => (
                      <div
                        key={t.l}
                        className="rounded-lg border border-[#D4AF37]/30 bg-black/80 py-2 text-center"
                      >
                        <div className="font-serif text-base sm:text-lg font-bold text-[#D4AF37] leading-none tabular-nums">
                          {mounted ? String(Math.max(0, t.v)).padStart(2, "0") : "--"}
                        </div>
                        <div className="mt-1 text-[9px] uppercase tracking-[0.18em] text-neutral-400">
                          {t.l}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div
              className={`p-4 rounded-2xl bg-obsidian-900/80 border flex flex-wrap items-baseline gap-4 ${
                hasSpecialOffer ? "border-[#D4AF37]/45" : "border-neutral-800"
              }`}
            >
              <span className="font-serif text-3xl sm:text-4xl font-bold text-gold">
                PKR {Number(currentPrice).toLocaleString()}
              </span>
              {hasDiscount && (
                <span className="text-sm sm:text-base text-neutral-500 line-through">
                  PKR {Number(originalPrice).toLocaleString()}
                </span>
              )}
              {hasDiscount && (
                <span
                  className={`text-xs font-bold uppercase tracking-wider ml-auto ${
                    hasSpecialOffer
                      ? "rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/40 px-3 py-1 text-[#D4AF37]"
                      : "text-rose-400"
                  }`}
                >
                  Save PKR {(originalPrice - currentPrice).toLocaleString()}
                </span>
              )}
            </div>

            <div className="text-xs sm:text-sm text-neutral-300 leading-relaxed space-y-2">
              <p>{product.description}</p>
              <p className="text-neutral-400">
                Crafted using aged botanical distillates and matured for 90 days
                to achieve unparalleled smoothness, rich projection, and
                lingering warmth.
              </p>
            </div>

            {product.notes && (
              <div className="p-5 rounded-2xl bg-obsidian-900/60 border border-gold/20 space-y-3">
                <h2 className="font-serif text-xs font-bold uppercase tracking-widest text-gold">
                  Olfactory Structure
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-neutral-500 block">
                      Top Notes
                    </span>
                    <span className="text-ivory font-medium">
                      {Array.isArray(product.notes.top)
                        ? product.notes.top.join(", ")
                        : "Calabrian Bergamot, Saffron"}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-neutral-500 block">
                      Heart Notes
                    </span>
                    <span className="text-ivory font-medium">
                      {Array.isArray(product.notes.heart)
                        ? product.notes.heart.join(", ")
                        : "Taif Rose, Ambergris"}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-neutral-500 block">
                      Base Notes
                    </span>
                    <span className="text-ivory font-medium">
                      {Array.isArray(product.notes.base)
                        ? product.notes.base.join(", ")
                        : "Assam Agarwood, Vanilla"}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {variants.length > 0 && (
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400 block mb-2">
                  Select Flacon Volume
                </span>
                <div className="flex flex-wrap gap-2.5">
                  {variants.map((variant, idx) => {
                    const isSelected =
                      selectedVariant?.id === variant.id ||
                      (selectedVariant?.size === variant.size &&
                        !selectedVariant?.id);
                    const baseVariantPrice = Number(variant.price);
                    const staticVariantSale =
                      variant.discountPrice && Number(variant.discountPrice) > 0
                        ? Number(variant.discountPrice)
                        : baseVariantPrice;
                    const variantPrice = activeOffer
                      ? Math.min(
                          calculateDiscountedPrice(baseVariantPrice, activeOffer)
                            .discountedPrice,
                          staticVariantSale
                        )
                      : staticVariantSale;
                    return (
                      <button
                        key={variant.id || idx}
                        type="button"
                        onClick={() => setSelectedVariant(variant)}
                        className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 border flex flex-col items-center gap-0.5 ${
                          isSelected
                            ? "bg-gold/20 border-gold text-gold shadow-gold-glow"
                            : "bg-obsidian-900 border-neutral-800 text-neutral-400 hover:text-white"
                        }`}
                      >
                        <span className="font-bold">{variant.size}</span>
                        <span className="text-[10px] opacity-80">
                          PKR {Number(variantPrice).toLocaleString()}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex items-center gap-4">
              <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                Quantity:
              </span>
              <div className="flex items-center border border-neutral-700 rounded-xl bg-obsidian-900">
                <button
                  type="button"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="p-2.5 text-neutral-400 hover:text-gold"
                  aria-label="Decrease quantity"
                >
                  <Minus size={14} />
                </button>
                <span className="w-10 text-center font-bold text-xs text-ivory">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity(quantity + 1)}
                  className="p-2.5 text-neutral-400 hover:text-gold"
                  aria-label="Increase quantity"
                >
                  <Plus size={14} />
                </button>
              </div>
              <span className="text-xs text-neutral-400">
                {currentStock > 0
                  ? "In Stock • Ready for Instant Dispatch"
                  : "Currently Out of Stock"}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={handleAddToCart}
                className="py-4 px-6 rounded-xl border border-gold text-gold font-bold text-xs uppercase tracking-widest hover:bg-gold/15 active:bg-gold/20 flex items-center justify-center gap-2 transition-all duration-200 shadow-md"
              >
                {addedToast ? (
                  <>
                    <Check size={16} className="text-emerald-400" />
                    <span className="text-emerald-400">Added to VIP Bag!</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag size={16} />
                    <span>Add to Cart</span>
                  </>
                )}
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={handleBuyNow}
                className="py-4 px-6 rounded-xl bg-gradient-to-r from-gold-600 via-gold to-gold-400 text-obsidian-950 font-bold text-xs uppercase tracking-widest hover:shadow-gold-glow hover:brightness-110 active:scale-[0.98] flex items-center justify-center gap-2 transition-all duration-200"
              >
                <Zap size={16} className="fill-obsidian-950" />
                <span>Buy Now (Instant Checkout)</span>
              </motion.button>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-4 border-t border-neutral-800 text-center">
              <div className="flex flex-col items-center gap-1 p-2">
                <Truck size={18} className="text-gold" />
                <span className="text-[11px] font-semibold text-ivory">
                  Express Delivery
                </span>
                <span className="text-[10px] text-neutral-400">
                  2–3 Days in Pakistan
                </span>
              </div>
              <div className="flex flex-col items-center gap-1 p-2">
                <ShieldCheck size={18} className="text-gold" />
                <span className="text-[11px] font-semibold text-ivory">
                  100% Authentic
                </span>
                <span className="text-[10px] text-neutral-400">
                  Seal of Excellence
                </span>
              </div>
              <div className="flex flex-col items-center gap-1 p-2">
                <Droplets size={18} className="text-gold" />
                <span className="text-[11px] font-semibold text-ivory">
                  Alcohol Free
                </span>
                <span className="text-[10px] text-neutral-400">
                  Attar Options
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Lazy-loaded Patron Reviews */}
        <ProductReviews
          productId={product.id}
          productName={product.name}
          onRatingUpdate={handleRatingUpdate}
        />

        {relatedProducts.length > 0 && (
          <section className="mt-24 pt-16 border-t border-neutral-800">
            <div className="text-center max-w-xl mx-auto mb-10">
              <span className="text-xs uppercase tracking-[0.25em] text-gold font-semibold">
                You May Also Admire
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-ivory mt-1">
                Complementary Luxury Scents
              </h2>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
              {relatedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}

        {/* Contextual Internal Category Links for Crawl Depth & Authority */}
        <section className="mt-16 pt-10 border-t border-neutral-800/80 flex flex-wrap items-center justify-between gap-4 text-xs text-neutral-400">
          <span>Explore more curated Maison Charcoal boutiques in Pakistan:</span>
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/shop" className="text-gold hover:underline">
              All Luxury Perfumes
            </Link>
            <span>&bull;</span>
            <Link href="/men" className="text-gold hover:underline">
              Men&apos;s Fragrances
            </Link>
            <span>&bull;</span>
            <Link href="/women" className="text-gold hover:underline">
              Women&apos;s Fragrances
            </Link>
            <span>&bull;</span>
            <Link href="/attar" className="text-gold hover:underline">
              Pure Attars &amp; Aged Oud
            </Link>
            <span>&bull;</span>
            <Link href="/quiz" className="text-gold hover:underline">
              Scent Finder Quiz
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
