// components/HomeClient.tsx
"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  Sparkles,
  ArrowRight,
  ChevronRight,
  Droplets,
  Star,
  CheckCircle2,
} from "lucide-react";
import { ProductCard, type ProductCardData } from "@/components/ProductCard";
import { LUXURY_BLUR_DATA_URL } from "@/lib/image-blur";
import { HOME_FAQS } from "@/lib/seo";

const NewsletterSection = dynamic(
  () => import("@/components/NewsletterSection").then((m) => m.NewsletterSection),
  { ssr: false }
);

const CATEGORIES = [
  {
    title: "Men's Royal Fragrances",
    desc: "Smoky leather, dark oud, spices, and amber woods.",
    href: "/men",
    image: "/images/products/p2.jpg",
    badge: "25+ Fragrances",
  },
  {
    title: "Women's Haute Parfumerie",
    desc: "Taif rose, velvet jasmine, vanilla divine, and floral nectar.",
    href: "/women",
    image: "/images/products/p3.jpg",
    badge: "25+ Fragrances",
  },
  {
    title: "Pure Attar & Royal Oud",
    desc: "Traditional non-alcoholic pure distilled concentrated oils.",
    href: "/attar",
    image: "/images/products/p4.jpg",
    badge: "Traditional Oils",
  },
  {
    title: "Prestige Full Catalog",
    desc: "Browse our complete boutique of extraits and attars.",
    href: "/shop",
    image: "/images/products/p5.jpg",
    badge: "Full Boutique",
  },
];

const TESTIMONIALS = [
  {
    quote:
      "Noir Absolu is on par with French niche houses like Roja and Amouage. The projection lasted from morning meetings in Karachi until late evening dinner. Exceptional quality.",
    author: "Dr. Hammad Qureshi",
    location: "Clifton, Karachi",
    product: "Noir Absolu Imperial (100ml)",
    stars: 5,
  },
  {
    quote:
      "The Dehn Al Oud Cambodi attar is 100% genuine aged agarwood without that harsh synthetic chemical smell. Pure, sweet, balsamic perfection. Delivered in 2 days via Easypaisa.",
    author: "Fatima Al-Hassan",
    location: "F-7/2, Islamabad",
    product: "Dehn Al Oud Cambodi (Royal 12ml)",
    stars: 5,
  },
  {
    quote:
      "Golden Iris Champagne is intoxicating. My wife fell in love with it on her birthday. Beautiful packaging, velvet box, and complimentary samples. Truly a 5-star experience.",
    author: "Farhan Siddiqui",
    location: "Gulberg, Lahore",
    product: "Golden Iris Champagne (100ml)",
    stars: 5,
  },
];

export function HomeClient({
  featuredProducts,
  featuredAttars,
}: {
  featuredProducts: ProductCardData[];
  featuredAttars: ProductCardData[];
}) {
  return (
    <>
      {/* 1. CATEGORIES SECTION */}
      <section className="py-16 sm:py-20 px-4 md:px-8 max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <span className="text-xs uppercase tracking-[0.25em] text-gold font-semibold">
            Curated Boutiques
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-ivory mt-2">
            Explore By Scent Family
          </h2>
          <p className="text-xs sm:text-sm text-neutral-400 max-w-md mx-auto mt-2">
            Select your desired fragrance category to discover dedicated flacons formulated for every emotion and setting.
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
          {CATEGORIES.map((cat, idx) => (
            <motion.div
              key={cat.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.4, delay: idx * 0.06 }}
              whileHover={{ y: -6 }}
              className="group relative rounded-2xl overflow-hidden border border-neutral-800 hover:border-gold/60 shadow-luxury hover:shadow-gold-card transition-all duration-500 aspect-[3/4] flex flex-col justify-end p-3.5 sm:p-6"
            >
              <Image
                src={cat.image}
                alt={`Maison Charcoal ${cat.title} Luxury Perfume Bottle`}
                fill
                loading="lazy"
                sizes="(max-width: 640px) 50vw, 25vw"
                placeholder="blur"
                blurDataURL={LUXURY_BLUR_DATA_URL}
                className="object-cover object-center group-hover:scale-110 transition-transform duration-700 ease-out"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-obsidian-950 via-obsidian-950/60 to-transparent" />

              <div className="relative z-10">
                <span className="inline-block px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold uppercase tracking-wider bg-gold/20 text-gold border border-gold/40 mb-1.5 sm:mb-2">
                  {cat.badge}
                </span>
                <h3 className="font-serif text-sm sm:text-xl font-bold text-ivory group-hover:text-gold transition-colors line-clamp-1 sm:line-clamp-none">
                  {cat.title}
                </h3>
                <p className="text-xs text-neutral-300 mt-1 leading-relaxed line-clamp-2 hidden sm:block">
                  {cat.desc}
                </p>
                <Link
                  href={cat.href}
                  className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-semibold text-gold mt-2 sm:mt-3 group-hover:translate-x-1 transition-transform"
                >
                  <span>Explore</span>
                  <ChevronRight size={13} />
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 2. SIGNATURE EXTRAITS / FEATURED COLLECTION */}
      {featuredProducts.length > 0 && (
        <section className="py-16 sm:py-20 px-4 md:px-8 max-w-7xl mx-auto border-t border-neutral-800/80">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
            <div>
              <span className="text-xs uppercase tracking-[0.25em] text-gold font-semibold flex items-center gap-1.5">
                <Sparkles size={13} />
                Signature Creations
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-ivory mt-2">
                Featured Haute Parfumerie
              </h2>
              <p className="text-xs sm:text-sm text-neutral-400 mt-1">
                Our most coveted French extraits and collector flacons, macerated for extraordinary sillage.
              </p>
            </div>
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gold hover:text-gold-200 transition-colors shrink-0"
            >
              <span>View Full Boutique</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* 3. BRAND HERITAGE & CRAFTSMANSHIP STORY */}
      <section className="py-20 sm:py-24 px-4 md:px-8 max-w-7xl mx-auto relative">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="relative">
            <div className="relative h-[420px] sm:h-[480px] w-full rounded-2xl overflow-hidden border border-gold/40 shadow-2xl">
              <Image
                src="/images/products/p6.jpg"
                alt="Maison Charcoal Luxury Oud Perfume Bottle Craftsmanship"
                fill
                loading="lazy"
                sizes="(max-width: 1024px) 100vw, 50vw"
                placeholder="blur"
                blurDataURL={LUXURY_BLUR_DATA_URL}
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-obsidian-950 via-transparent to-transparent opacity-80" />
            </div>

            <motion.div
              initial={{ opacity: 0, x: -16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="mt-4 sm:mt-0 sm:absolute sm:bottom-6 sm:right-6 bg-obsidian-900/95 border border-gold/40 p-5 rounded-2xl backdrop-blur-xl shadow-gold-card sm:max-w-xs"
            >
              <div className="flex items-center gap-2 text-gold mb-1">
                <Sparkles size={16} />
                <span className="font-serif font-bold text-sm">Grasse to Karachi</span>
              </div>
              <p className="text-xs text-neutral-300 leading-relaxed">
                Raw materials harvested in Provence, Taif, and Assam, formulated under the strict supervision of Master Noses.
              </p>
            </motion.div>
          </div>

          <div className="space-y-6">
            <span className="text-xs uppercase tracking-[0.25em] text-gold font-semibold">
              The Heritage of Maison Charcoal
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold text-ivory leading-tight">
              Where French Elegance Meets Royal Arabian Oud
            </h2>
            <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
              Founded on the belief that a scent is an indelible signature of identity, Maison Charcoal bridges two legendary fragrance traditions: the refined floral architecture of Grasse, France, and the deep, intoxicating soul of Oriental agarwoods and distilled attars.
            </p>
            <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">
              Every formula undergoes months of maceration to ensure a velvety transition from brisk opening notes to an everlasting base that lingers on skin and cashmere garments for days.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 size={16} className="text-gold shrink-0 mt-0.5" />
                <div className="text-xs">
                  <strong className="text-ivory block">Alcohol-Free Attars</strong>
                  <span className="text-neutral-400">Pure hydro-distilled floral and wood extracts.</span>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <CheckCircle2 size={16} className="text-gold shrink-0 mt-0.5" />
                <div className="text-xs">
                  <strong className="text-ivory block">Certified Authenticity</strong>
                  <span className="text-neutral-400">Zero synthetic extenders or chemical shortcuts.</span>
                </div>
              </div>
            </div>

            <div className="pt-4">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-gold/60 text-gold hover:bg-gold hover:text-obsidian-950 font-semibold text-xs uppercase tracking-wider transition-all duration-300"
              >
                <span>Read Our Full Story</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. FEATURED ATTAR & ROYAL OUD SHOWCASE */}
      {featuredAttars.length > 0 && (
        <section className="py-16 sm:py-20 bg-gradient-to-b from-obsidian-950 via-obsidian-900 to-obsidian-950 border-t border-gold/15">
          <div className="max-w-7xl mx-auto px-4 md:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-4">
              <div>
                <span className="text-xs uppercase tracking-[0.25em] text-gold font-semibold flex items-center gap-1.5">
                  <Droplets size={14} className="text-gold" />
                  Pure Concentrated Oils
                </span>
                <h2 className="font-serif text-3xl sm:text-4xl font-bold text-ivory mt-2">
                  Featured Attar &amp; Royal Oud
                </h2>
                <p className="text-xs sm:text-sm text-neutral-400 mt-1">
                  Zero alcohol, 100% natural concentrated oil flacons designed to last on fabric up to 48 hours.
                </p>
              </div>
              <Link
                href="/attar"
                className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gold hover:text-gold-200 transition-colors shrink-0"
              >
                <span>Explore All Attars</span>
                <ArrowRight size={14} />
              </Link>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
              {featuredAttars.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. FRAGRANCE PYRAMID */}
      <section className="py-16 sm:py-20 px-4 md:px-8 max-w-7xl mx-auto border-t border-neutral-800">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs uppercase tracking-[0.25em] text-gold font-semibold">
            Olfactory Architecture
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-ivory mt-2">
            The Three Phases of Scent Evolution
          </h2>
          <p className="text-xs sm:text-sm text-neutral-400 mt-2">
            Understanding how our perfumes transition throughout the hours on your skin.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              num: "01",
              title: "The Top Notes",
              timing: "First 15 - 30 Minutes",
              desc: "The first impression. Brisk Calabrian bergamot, Kashmiri saffron, sparkling pink pepper, and crisp Italian neroli to captivate the senses immediately.",
            },
            {
              num: "02",
              title: "The Heart Notes",
              timing: "2 to 6 Hours",
              desc: "The true personality of the blend. Taif rose absolute, French lavender, Florentine iris, sambac jasmine, and spiced cardamom providing rich projection.",
            },
            {
              num: "03",
              title: "The Base Notes",
              timing: "8 to 48+ Hours",
              desc: "The everlasting sillage. Cambodian oud, grey ambergris, Mysore sandalwood, Bourbon vanilla pods, and dark musks that cling to garments.",
            },
          ].map((note) => (
            <motion.div
              key={note.num}
              whileHover={{ y: -5 }}
              className="p-8 rounded-2xl bg-obsidian-900/80 border border-gold/20 hover:border-gold/60 shadow-luxury transition-all duration-300"
            >
              <div className="h-12 w-12 rounded-xl bg-gold/15 text-gold flex items-center justify-center font-serif text-xl font-bold mb-5 shadow-gold-glow">
                {note.num}
              </div>
              <h3 className="font-serif text-xl font-bold text-ivory">{note.title}</h3>
              <span className="text-[11px] text-gold font-semibold uppercase tracking-wider block mt-1">
                {note.timing}
              </span>
              <p className="text-xs text-neutral-400 mt-3 leading-relaxed">{note.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 6. CLIENT TESTIMONIALS */}
      <section className="py-16 sm:py-20 bg-obsidian-900/40 border-t border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs uppercase tracking-[0.25em] text-gold font-semibold">
              Connoisseur Endorsements
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-ivory mt-2">
              Loved by Discerning Fragrance Lovers
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t, idx) => (
              <motion.div
                key={t.author}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.1 }}
                className="p-6 rounded-2xl bg-obsidian-950/80 border border-neutral-800 hover:border-gold/40 shadow-luxury flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-1 text-amber-400 mb-3">
                    {Array.from({ length: t.stars }).map((_, i) => (
                      <Star key={i} size={14} className="fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <p className="text-xs text-neutral-300 italic leading-relaxed">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-neutral-800/80">
                  <h3 className="font-serif font-bold text-sm text-ivory">{t.author}</h3>
                  <p className="text-[11px] text-gold/80">{t.location}</p>
                  <span className="text-[10px] text-neutral-500 block mt-0.5">
                    Purchased: {t.product}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. FAQ SECTION (SEO + Patron Guidance) */}
      <section className="py-16 sm:py-20 px-4 md:px-8 max-w-4xl mx-auto border-t border-neutral-800">
        <div className="text-center mb-10">
          <span className="text-xs uppercase tracking-[0.25em] text-gold font-semibold">
            Maison Concierge FAQ
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-ivory mt-2">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-3">
          {HOME_FAQS.map((item) => (
            <details
              key={item.q}
              className="group rounded-2xl border border-neutral-800 bg-obsidian-900/60 p-5 open:border-gold/40 transition-colors"
            >
              <summary className="cursor-pointer list-none font-serif text-sm sm:text-base font-semibold text-ivory group-open:text-gold flex items-center justify-between gap-4">
                <span>{item.q}</span>
                <span className="text-gold text-lg leading-none group-open:rotate-45 transition-transform">
                  +
                </span>
              </summary>
              <p className="mt-3 pt-3 border-t border-neutral-800/80 text-xs sm:text-sm text-neutral-300 leading-relaxed">
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </section>

      {/* 8. LAZY-LOADED VIP NEWSLETTER */}
      <NewsletterSection />
    </>
  );
}
