// app/men/page.tsx
import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { CatalogClient } from "@/components/CatalogClient";
import { JsonLd } from "@/components/JsonLd";
import { getCachedCatalogProducts } from "@/lib/queries";
import { buildPageMetadata, buildBreadcrumbJsonLd } from "@/lib/seo";

export const revalidate = 60;

export const metadata: Metadata = buildPageMetadata({
  title: "Men's Royal Fragrances | Long-Lasting Perfumes in Pakistan",
  description:
    "Commanding masculine extraits formulated with Italian smoked leather, aged Assam agarwood, Haitian vetiver, and black saffron. Express delivery across Pakistan.",
  path: "/men",
  image: "/images/products/p2.jpg",
});

export default async function MenPage() {
  const initialData = await getCachedCatalogProducts({
    targetPage: "men",
    page: 1,
    limit: 20,
    sort: "featured",
  });

  return (
    <div className="min-h-screen bg-obsidian-950 text-neutral-100">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", url: "/" },
          { name: "Men's Royal Fragrances", url: "/men" },
        ])}
      />

      <PageHero
        badgeText="Gentleman's Reserve"
        title="Men's Royal"
        highlightText="Fragrances"
        subtitle="Commanding, dark, and sophisticated accords formulated with Italian smoked leather, aged Assam agarwood, Haitian vetiver, and black saffron."
        videoSrc="/videos/hero-men.mp4"
        posterSrc="/images/products/p2.jpg"
      />

      <CatalogClient
        initialData={initialData}
        fixedTargetPage="men"
        itemLabel="signature masculine creations"
      />
    </div>
  );
}
