// app/women/page.tsx
import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { CatalogClient } from "@/components/CatalogClient";
import { JsonLd } from "@/components/JsonLd";
import { getCachedCatalogProducts } from "@/lib/queries";
import { buildPageMetadata, buildBreadcrumbJsonLd } from "@/lib/seo";

export const revalidate = 60;

export const metadata: Metadata = buildPageMetadata({
  title: "Women's Royal Fragrances | Luxury Floral & Oriental Perfumes",
  description:
    "Enchanting, radiant, and poetic blends infused with rare Taif rose absolute, sambac jasmine, Florentine iris, and warm Madagascar vanilla.",
  path: "/women",
  image: "/images/products/p3.jpg",
});

export default async function WomenPage() {
  const initialData = await getCachedCatalogProducts({
    targetPage: "women",
    page: 1,
    limit: 20,
    sort: "featured",
  });

  return (
    <div className="min-h-screen bg-obsidian-950 text-neutral-100">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", url: "/" },
          { name: "Women's Royal Fragrances", url: "/women" },
        ])}
      />

      <PageHero
        badgeText="Haute Parfumerie Féminine"
        title="Women's Royal"
        highlightText="Fragrances"
        subtitle="Enchanting, radiant, and poetic blends infused with rare Taif rose absolute, sambac jasmine, Florentine iris, warm Madagascar vanilla, and white musks."
        videoSrc="/videos/hero-women.mp4"
        posterSrc="/images/products/p3.jpg"
      />

      <CatalogClient
        initialData={initialData}
        fixedTargetPage="women"
        itemLabel="signature feminine creations"
      />
    </div>
  );
}
