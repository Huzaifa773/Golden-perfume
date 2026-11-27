// app/page.tsx
import type { Metadata } from "next";
import { Droplets } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { HomeClient } from "@/components/HomeClient";
import { JsonLd } from "@/components/JsonLd";
import { getCachedHomeData } from "@/lib/queries";
import {
  buildPageMetadata,
  buildOrganizationJsonLd,
  buildWebsiteSearchJsonLd,
  buildFaqJsonLd,
} from "@/lib/seo";

export const revalidate = 120;

export const metadata: Metadata = buildPageMetadata({
  title: "Maison Charcoal | Luxury Perfumes, Pure Attars & Aged Oud in Pakistan",
  description:
    "Discover handcrafted French Extraits de Parfum, 100% pure non-alcoholic attars, and aged Cambodian oud oils. Express delivery across Karachi, Lahore, Islamabad, and all of Pakistan.",
  path: "/",
  image: "/images/products/p1.jpg",
});

export default async function HomePage() {
  const { featuredProducts, featuredAttars } = await getCachedHomeData();

  return (
    <div className="min-h-screen bg-obsidian-950 text-neutral-100 overflow-x-hidden">
      <JsonLd
        data={[
          buildOrganizationJsonLd(),
          buildWebsiteSearchJsonLd(),
          buildFaqJsonLd(),
        ]}
      />

      <PageHero
        badgeText="Haute Parfumerie • Royal Attar Collection"
        title="The Alchemy of"
        highlightText="Royal French & Oriental Scent"
        subtitle="Immerse yourself in extraordinary olfactory craftsmanship. From aged Cambodian Oud oils and pure alcohol-free attars to bespoke French extraits de parfum."
        videoSrc="/videos/hero-home.mp4"
        posterSrc="/images/products/p1.jpg"
        minHeightClass="min-h-[84vh] sm:min-h-[88vh]"
        primaryCta={{ label: "Explore Collection", href: "/shop" }}
        secondaryCta={{
          label: "Pure Alcohol-Free Attars",
          href: "/attar",
          icon: <Droplets size={15} className="text-gold" />,
        }}
      >
        <div className="mt-14 grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-8 pt-8 border-t border-neutral-800/80 w-full max-w-3xl mx-auto">
          <div className="flex flex-col items-center">
            <span className="font-serif text-xl sm:text-2xl font-bold text-gold">
              48+ Hours
            </span>
            <span className="text-[11px] text-neutral-400 uppercase tracking-wider">
              Unrivaled Longevity
            </span>
          </div>
          <div className="flex flex-col items-center">
            <span className="font-serif text-xl sm:text-2xl font-bold text-gold">
              100% Pure
            </span>
            <span className="text-[11px] text-neutral-400 uppercase tracking-wider">
              Alcohol-Free Oils
            </span>
          </div>
          <div className="flex flex-col items-center">
            <span className="font-serif text-xl sm:text-2xl font-bold text-gold">
              Aged 12 Yrs
            </span>
            <span className="text-[11px] text-neutral-400 uppercase tracking-wider">
              Cambodian Agarwood
            </span>
          </div>
          <div className="flex flex-col items-center">
            <span className="font-serif text-xl sm:text-2xl font-bold text-gold">
              Free VIP
            </span>
            <span className="text-[11px] text-neutral-400 uppercase tracking-wider">
              Pakistan Delivery
            </span>
          </div>
        </div>
      </PageHero>

      <HomeClient
        featuredProducts={featuredProducts}
        featuredAttars={featuredAttars}
      />
    </div>
  );
}
