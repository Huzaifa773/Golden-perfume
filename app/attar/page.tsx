// app/attar/page.tsx
import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { CatalogClient } from "@/components/CatalogClient";
import { JsonLd } from "@/components/JsonLd";
import { getCachedCatalogProducts } from "@/lib/queries";
import { buildPageMetadata, buildBreadcrumbJsonLd } from "@/lib/seo";

export const revalidate = 60;

export const metadata: Metadata = buildPageMetadata({
  title: "Pure Alcohol-Free Attar & Aged Cambodian Oud in Pakistan",
  description:
    "100% pure hydro-distilled concentrated attar oils, Taif rose, Mysore sandalwood, and vintage Cambodian agarwood lasting up to 48 hours.",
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
        subtitle="Centuries-old hydro-distilled concentrated perfumed oils (Itr) crafted with Taif rose, Mysore sandalwood, and vintage wild agarwoods lasting up to 48 hours."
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
