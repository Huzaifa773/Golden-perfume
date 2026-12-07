// app/women/page.tsx
import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { CatalogClient } from "@/components/CatalogClient";
import { JsonLd } from "@/components/JsonLd";
import { getCachedCatalogProducts } from "@/lib/queries";
import { buildPageMetadata, buildBreadcrumbJsonLd } from "@/lib/seo";

export const revalidate = 60;

export const metadata: Metadata = buildPageMetadata({
  title: "Buy Women's Perfumes in Pakistan",
  description:
    "Shop Women's Royal Fragrances with Taif rose, jasmine, Florentine iris & Madagascar vanilla. Express delivery across Karachi, Lahore & Islamabad. Order today!",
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
        subtitle="Experience Women's Royal Fragrances infused with rare Taif rose absolute, sambac jasmine, Florentine iris, warm Madagascar vanilla, and white musks."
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
