// app/attar/page.tsx
import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { CatalogClient } from "@/components/CatalogClient";
import { JsonLd } from "@/components/JsonLd";
import { getCachedCatalogProducts } from "@/lib/queries";
import { buildPageMetadata, buildBreadcrumbJsonLd } from "@/lib/seo";

export const revalidate = 60;

export const metadata: Metadata = buildPageMetadata({
  title: "Buy Pure Attar & Aged Oud Pakistan",
  description:
    "Shop 100% pure alcohol-free Royal Attar & Aged Cambodian Oud in Pakistan. Express delivery in Karachi, Lahore & Islamabad. Order today!",
  path: "/attar",
  image: "/images/products/p4.jpg",
});

export default async function AttarPage() {
  const initialData = await getCachedCatalogProducts({
    targetPage: "attar",
    page: 1,
    limit: 20,
    sort: "featured",
  });

  return (
    <div className="min-h-screen bg-obsidian-950 text-neutral-100">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", url: "/" },
          { name: "Pure Attar & Aged Oud", url: "/attar" },
        ])}
      />

      <PageHero
        badgeText="100% Pure Alcohol-Free Oils"
        title="Royal Attar &"
        highlightText="Aged Cambodian Oud"
        subtitle="Shop Royal Attar & Aged Cambodian Oud hydro-distilled concentrated oils crafted with Taif rose, Mysore sandalwood, and vintage agarwood lasting 48 hours."
        videoSrc="/videos/hero-attar.mp4"
        posterSrc="/images/products/p4.jpg"
      />

      <CatalogClient
        initialData={initialData}
        fixedTargetPage="attar"
        itemLabel="pure attars and precious oud oils"
      />
    </div>
  );
}
