// app/page.tsx
import type { Metadata } from "next";
import { Droplets } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { HomeClient } from "@/components/HomeClient";
import { JsonLd } from "@/components/JsonLd";
import { getCachedHomeData } from "@/lib/queries";
import {
  buildPageMetadata,
  buildLocalBusinessJsonLd,
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
} from "@/lib/seo";

export const revalidate = 120;

export const metadata: Metadata = buildPageMetadata({
  title: "Buy Luxury Perfumes & Attars in Pakistan | Maison Charcoal",
  absoluteTitle: true,
  description:
    "Shop handcrafted luxury perfumes, pure attars & aged oud at Maison Charcoal. Express delivery across Karachi, Lahore, Islamabad & Pakistan. Order today!",
  path: "/",
  image: "/images/products/p1.jpg",
});

export default async function HomePage() {
  const { featuredProducts, featuredAttars } = await getCachedHomeData();

  return (
    <div className="min-h-screen bg-obsidian-950 text-neutral-100 overflow-x-hidden">
      <JsonLd
        data={[
          buildLocalBusinessJsonLd(),
          buildBreadcrumbJsonLd([{ name: "Home", url: "/" }]),
          buildFaqJsonLd(),
        ]}
      />

      <PageHero
        badgeText="Haute Parfumerie • Royal Attar Collection"
        title="Luxury Perfumes, Pure Attars &"
        highlightText="Aged Oud in Pakistan"
        subtitle="Shop luxury perfumes, pure attars & aged oud in Pakistan crafted by Maison Charcoal. From handcrafted French extraits de parfum to non-alcoholic oils, order today for express delivery in Karachi, Lahore, and Islamabad."
        posterSrc="/images/products/p1.jpg"
        altText="Maison Charcoal luxury perfumes, pure attars and aged Cambodian oud in Pakistan"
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
