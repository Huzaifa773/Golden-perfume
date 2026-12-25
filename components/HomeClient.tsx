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
  ShieldCheck,
  Truck,
  Award,
  Compass,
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
    ctaLabel: "Explore Men's Perfumes",
    image: "/images/products/p2.jpg",
    badge: "25+ Fragrances",
  },
  {
    title: "Women's Haute Parfumerie",
    desc: "Taif rose, velvet jasmine, vanilla divine, and floral nectar.",
    href: "/women",
    ctaLabel: "Shop Women's Perfumes",
    image: "/images/products/p3.jpg",
    badge: "25+ Fragrances",
  },
  {
    title: "Pure Attar & Royal Oud",
    desc: "Traditional non-alcoholic pure distilled concentrated oils.",
    href: "/attar",
    ctaLabel: "Browse Pure Attars",
    image: "/images/products/p4.jpg",
    badge: "Traditional Oils",
  },
  {
    title: "Prestige Full Catalog",
    desc: "Browse our complete boutique of extraits and attars.",
    href: "/shop",
    ctaLabel: "View Full Catalog",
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
              initial={false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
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
                  <span>{cat.ctaLabel}</span>
                  <ChevronRight size={13} aria-hidden="true" />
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
              initial={false}
              animate={{ opacity: 1, x: 0 }}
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
                <CheckCircle2 size={16} className="text-gold shrink-0 mt-0.5" aria-hidden="true" />
                <div className="text-xs">
                  <strong className="block text-ivory font-semibold text-xs">Alcohol-Free Attars</strong>
                  <span className="text-neutral-400">Pure hydro-distilled floral and wood extracts.</span>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <CheckCircle2 size={16} className="text-gold shrink-0 mt-0.5" aria-hidden="true" />
                <div className="text-xs">
                  <strong className="block text-ivory font-semibold text-xs">Certified Authenticity</strong>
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
            {TESTIMONIALS.map((t) => (
              <article
                key={t.author}
                className="p-6 rounded-2xl bg-obsidian-950/80 border border-neutral-800 hover:border-gold/40 shadow-luxury flex flex-col justify-between transition-colors"
              >
                <div>
                  <div
                    className="flex items-center gap-1 text-amber-400 mb-3"
                    aria-label={`${t.stars} out of 5 stars`}
                  >
                    {Array.from({ length: t.stars }).map((_, i) => (
                      <Star key={i} size={14} className="fill-amber-400 text-amber-400" aria-hidden="true" />
                    ))}
                  </div>
                  <blockquote className="text-xs text-neutral-300 italic leading-relaxed">
                    &ldquo;{t.quote}&rdquo;
                  </blockquote>
                </div>

                <footer className="mt-6 pt-4 border-t border-neutral-800/80">
                  <cite className="not-italic font-serif font-bold text-sm text-ivory block">{t.author}</cite>
                  <p className="text-[11px] text-gold/80">{t.location}</p>
                  <span className="text-[10px] text-neutral-500 block mt-0.5">
                    Purchased: {t.product}
                  </span>
                </footer>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 7. WHY CHOOSE MAISON CHARCOAL? (Editorial Authority & Trust) */}
      <section className="py-16 sm:py-20 px-4 md:px-8 max-w-7xl mx-auto border-t border-neutral-800">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="text-xs uppercase tracking-[0.25em] text-gold font-semibold">
            The Maison Charcoal Standard
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-ivory mt-2">
            Why Choose Maison Charcoal for Luxury Perfumes in Pakistan?
          </h2>
          <p className="text-xs sm:text-sm text-neutral-300 mt-3 leading-relaxed">
            Finding an authentic, long-lasting luxury fragrance in Pakistan often means choosing between overpriced designer imports and fleeting synthetic imitations. Maison Charcoal bridges that divide by formulating high-concentration extraits de parfum and pure botanical oils tailored specifically for South Asian warmth and humidity.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="p-6 rounded-2xl bg-obsidian-900/75 border border-neutral-800 space-y-2.5">
            <Award size={22} className="text-gold" />
            <h3 className="font-serif text-lg font-bold text-ivory">35% Extrait Concentration</h3>
            <p className="text-xs text-neutral-300 leading-relaxed">
              While mainstream Eau de Toilette bottles fade within three hours, our extraits carry a 30% to 35% aromatic oil load. Just two sprays deliver confident office-to-evening projection for 18 to 24 hours on skin and days on fabric.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-obsidian-900/75 border border-neutral-800 space-y-2.5">
            <Droplets size={22} className="text-gold" />
            <h3 className="font-serif text-lg font-bold text-ivory">100% Pure Non-Alcoholic Oils</h3>
            <p className="text-xs text-neutral-300 leading-relaxed">
              Our traditional{" "}
              <Link href="/attar" className="text-gold underline hover:text-gold-200">
                pure alcohol-free attars and oud oils
              </Link>{" "}
              are distilled using time-honored copper Deg-Bapka techniques with zero ethanol or harsh chemical fillers, making them gentle on sensitive skin.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-obsidian-900/75 border border-neutral-800 space-y-2.5">
            <ShieldCheck size={22} className="text-gold" />
            <h3 className="font-serif text-lg font-bold text-ivory">90-Day Slow Maceration</h3>
            <p className="text-xs text-neutral-300 leading-relaxed">
              Every small-batch blend is aged in dark glass vessels for up to 90 days before bottling. Maceration rounds off sharp top alcohols and lets woods, resins, and florals marry into a smooth, velvety scent trail.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-obsidian-900/75 border border-neutral-800 space-y-2.5">
            <Truck size={22} className="text-gold" />
            <h3 className="font-serif text-lg font-bold text-ivory">VIP Delivery &amp; Local Payments</h3>
            <p className="text-xs text-neutral-300 leading-relaxed">
              Shop securely in PKR with Cash on Delivery, Easypaisa, JazzCash, or Bank Transfer. Enjoy next-day dispatch across Karachi, Lahore, Islamabad, Rawalpindi, and over 200 cities nationwide.
            </p>
          </div>
        </div>
      </section>

      {/* 8. OUR RARE INGREDIENTS & BESPOKE CURATION */}
      <section className="py-16 sm:py-20 bg-obsidian-900/40 border-t border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 md:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-4">
            <span className="text-xs uppercase tracking-[0.25em] text-gold font-semibold">
              Botanical Provenance
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-ivory leading-tight">
              Our Rare Ingredients &amp; Artisanal Sourcing
            </h2>
            <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
              True perfumery begins with uncompromised raw essences. Rather than relying on generic aroma chemicals, our master perfumers source harvest-dated oils from heritage growers across Provence, Taif, Mysore, and Southeast Asia.
            </p>
            <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">
              Whether you prefer smoky woods from our{" "}
              <Link href="/men" className="text-gold underline hover:text-gold-200">
                men&apos;s royal fragrance reserve
              </Link>
              , radiant florals from our{" "}
              <Link href="/women" className="text-gold underline hover:text-gold-200">
                women&apos;s haute parfumerie line
              </Link>
              , or vintage{" "}
              <Link href="/attar" className="text-gold underline hover:text-gold-200">
                aged Cambodian oud
              </Link>
              , each ingredient leaves an unmistakable signature.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                href="/quiz"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gold text-obsidian-950 font-bold text-xs uppercase tracking-wider hover:brightness-110 transition-all"
              >
                <Compass size={14} />
                <span>Take Scent Finder Quiz</span>
              </Link>
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-gold/50 text-gold font-semibold text-xs uppercase tracking-wider hover:bg-gold/10 transition-all"
              >
                <span>Browse All Fragrances</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              {
                name: "Aged Cambodian Agarwood (Oud)",
                origin: "Koh Kong & Pursat Forests",
                detail:
                  "Dark, resinous, and subtly sweet with dried-fig and warm leather facets. Distilled from naturally resin-rich heartwood aged over 12 years for ceremonial depth.",
              },
              {
                name: "Taif Rose Damascena",
                origin: "High-Altitude Taif Mountains",
                detail:
                  "Hand-harvested at dawn before the desert sun evaporates its honeyed petals. Delivers lush floral radiance without powdery heaviness in warm Pakistani summers.",
              },
              {
                name: "Mysore Sandalwood & Saffron",
                origin: "Southern India & Kashmir",
                detail:
                  "Creamy, lactonic sandalwood heartwood paired with crimson saffron threads to anchor spicy leather and ambergris compositions on skin.",
              },
              {
                name: "Calabrian Bergamot & White Musk",
                origin: "Southern Italy & Grasse",
                detail:
                  "Sun-ripened citrus zest opens our signature extraits with crisp brilliance before settling into skin-hugging musks, Madagascar vanilla, and golden labdanum.",
              },
            ].map((ing) => (
              <div
                key={ing.name}
                className="p-5 rounded-2xl bg-obsidian-950/90 border border-neutral-800 hover:border-gold/40 transition-colors space-y-2"
              >
                <span className="text-[10px] font-bold uppercase tracking-widest text-gold block">
                  {ing.origin}
                </span>
                <h3 className="font-serif text-base font-bold text-ivory">{ing.name}</h3>
                <p className="text-xs text-neutral-400 leading-relaxed">{ing.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. NATIONWIDE GUIDE: KARACHI, LAHORE & ISLAMABAD */}
      <section className="py-16 sm:py-20 px-4 md:px-8 max-w-7xl mx-auto border-t border-neutral-800">
        <div className="rounded-3xl bg-gradient-to-br from-obsidian-900 via-obsidian-950 to-obsidian-900 border border-gold/25 p-6 sm:p-10 space-y-6">
          <div className="max-w-3xl space-y-3">
            <span className="text-xs uppercase tracking-[0.25em] text-gold font-semibold">
              Pakistan Fragrance Concierge
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-ivory">
              Express Perfume Delivery Across Karachi, Lahore, Islamabad &amp; Nationwide
            </h2>
            <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
              Whether you are shopping for a signature wedding gift box in Lahore, a boardroom-ready leather extrait in Karachi, or ceremonial pure attar in Islamabad, every Maison Charcoal order is hand-inspected, velvet-boxed, and wax-sealed with two complimentary discovery vials so you can sample before breaking the seal.
            </p>
            <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">
              Need help selecting a bespoke gift or corporate trousseau? Explore our{" "}
              <Link href="/about" className="text-gold underline hover:text-gold-200">
                artisanal heritage story
              </Link>{" "}
              or{" "}
              <Link href="/contact" className="text-gold underline hover:text-gold-200">
                speak directly with our fragrance concierge
              </Link>{" "}
              for personalized recommendations across Pakistan.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            <div className="p-4 rounded-2xl bg-obsidian-950/75 border border-neutral-800">
              <h3 className="font-serif text-sm font-bold text-gold">Karachi Express Dispatch</h3>
              <p className="text-xs text-neutral-400 mt-1 leading-relaxed">
                Same-day &amp; 24-hour courier delivery across DHA, Clifton, Gulshan, and Tipu Sultan flagship pickup.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-obsidian-950/75 border border-neutral-800">
              <h3 className="font-serif text-sm font-bold text-gold">Lahore VIP Courier</h3>
              <p className="text-xs text-neutral-400 mt-1 leading-relaxed">
                Insured 48-hour delivery to Gulberg, DHA Lahore, Model Town, and Johar Town with Cash on Delivery.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-obsidian-950/75 border border-neutral-800">
              <h3 className="font-serif text-sm font-bold text-gold">Islamabad &amp; Rawalpindi</h3>
              <p className="text-xs text-neutral-400 mt-1 leading-relaxed">
                Rapid delivery across F-6, F-7 Markaz, F-10, Bahria Town, and Chaklala with zero advance COD.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 10. FAQ SECTION (SEO + Patron Guidance) */}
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
                <span aria-hidden="true" className="text-gold text-lg leading-none group-open:rotate-45 transition-transform">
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

      {/* 11. LAZY-LOADED VIP NEWSLETTER */}
      <NewsletterSection />
    </>
  );
}
