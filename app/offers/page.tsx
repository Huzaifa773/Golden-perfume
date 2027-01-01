// app/offers/page.tsx
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Sparkles, ArrowRight } from "lucide-react";
import OffersShowcase, { OffersGridSkeleton } from "@/components/OffersShowcase";
import { JsonLd } from "@/components/JsonLd";
import { getActiveOffers } from "@/lib/offers";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export const revalidate = 60;

export const metadata: Metadata = buildPageMetadata({
  title: "Exclusive Offers & Luxury Perfume Promotions",
  description:
    "Discover limited-time Maison Charcoal offers on luxury perfumes, pure alcohol-free attars & aged Cambodian oud across Pakistan. Order before they expire!",
  path: "/offers",
  image: "/images/products/p1.jpg",
});

export default async function OffersPage() {
  const activeOffers = await getActiveOffers();

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-neutral-100 pb-20">
      <JsonLd
        data={[
          buildBreadcrumbJsonLd([
            { name: "Home", url: "/" },
            { name: "Offers & Promotions", url: "/offers" },
          ]),
        ]}
      />

      {/* Luxury Header */}
      <section className="relative overflow-hidden border-b border-gold/20 bg-gradient-to-b from-obsidian-950 via-[#0a0a0a] to-[#0a0a0a]">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(212,175,55,0.16),transparent_60%)] pointer-events-none" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20 text-center space-y-4">
          <span className="vip-badge mx-auto">
            <Sparkles size={12} />
            Maison Charcoal Privileges
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl md:text-6xl font-bold text-ivory tracking-tight">
            Exclusive <span className="gold-gradient-text">Offers &amp; Promotions</span>
          </h1>
          <p className="mx-auto max-w-2xl text-sm sm:text-base text-neutral-300 leading-relaxed">
            Private seasonal pricing on handcrafted extraits de parfum, pure
            alcohol-free attars, and 12-year aged Cambodian oud — delivered
            nationwide across Karachi, Lahore, Islamabad &amp; beyond.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 space-y-16">
        <Suspense fallback={<OffersGridSkeleton />}>
          <OffersShowcase initialOffers={activeOffers} />
        </Suspense>

        {/* Quick Shop Category CTA */}
        <section className="rounded-2xl border border-gold/25 bg-gradient-to-r from-obsidian-950 via-[#120f07] to-obsidian-950 p-6 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <p className="text-[10px] uppercase tracking-[0.25em] text-gold font-semibold">
              Complimentary VIP Delivery Above PKR 15,000
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-ivory">
              Find Your Signature Scent
            </h2>
            <p className="text-xs sm:text-sm text-neutral-400">
              Explore men&apos;s extraits, women&apos;s florals, and pure oud oils.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/men" className="btn-secondary !text-xs uppercase tracking-wider">
              Men&apos;s
            </Link>
            <Link href="/women" className="btn-secondary !text-xs uppercase tracking-wider">
              Women&apos;s
            </Link>
            <Link href="/attar" className="btn-secondary !text-xs uppercase tracking-wider">
              Attar &amp; Oud
            </Link>
            <Link href="/shop" className="btn-primary !text-xs uppercase tracking-wider">
              <span>Shop All</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
