// app/shop/page.tsx
import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { CatalogClient } from "@/components/CatalogClient";
import { JsonLd } from "@/components/JsonLd";
import { getCachedCatalogProducts } from "@/lib/queries";
import { buildPageMetadata, buildBreadcrumbJsonLd } from "@/lib/seo";

export const revalidate = 60;

interface ShopPageProps {
  searchParams?: { category?: string; page?: string };
}

export async function generateMetadata({
  searchParams,
}: ShopPageProps): Promise<Metadata> {
  const category = searchParams?.category || "all";

  const categoryTitles: Record<string, { title: string; desc: string }> = {
    men: {
      title: "Men's Luxury Perfumes | Shop Collection",
      desc: "Shop long-lasting men's fragrances, smoky leather, saffron, and aged oud extraits crafted by Maison Charcoal.",
    },
    women: {
      title: "Women's Haute Parfumerie | Shop Collection",
      desc: "Explore enchanting women's perfumes infused with Taif rose, jasmine, iris, and warm Madagascar vanilla.",
    },
    attar: {
      title: "Pure Non-Alcoholic Attars & Royal Oud | Shop Collection",
      desc: "Browse 100% pure hydro-distilled attars and aged Cambodian agarwood oils with up to 48-hour longevity.",
    },
  };

  const canonicalMap: Record<string, string> = {
    men: "/men",
    women: "/women",
    attar: "/attar",
  };

  const selected = categoryTitles[category];
  return buildPageMetadata({
    title: selected?.title || "Shop All Luxury Perfumes & Attars",
    description:
      selected?.desc ||
      "Shop all luxury perfumes, pure attars & aged Cambodian oud at Maison Charcoal. Express delivery across Karachi, Lahore, Islamabad & Pakistan. Order today!",
    path: canonicalMap[category] || "/shop",
    image: "/images/products/p5.jpg",
  });
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const initialCategory = searchParams?.category || "all";
  const initialPage = Math.max(1, Number(searchParams?.page) || 1);

  const initialData = await getCachedCatalogProducts({
    targetPage: initialCategory,
    page: initialPage,
    limit: 20,
    sort: "featured",
  });

  return (
    <div className="min-h-screen bg-obsidian-950 text-neutral-100">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", url: "/" },
          { name: "Shop All Fragrances", url: "/shop" },
        ])}
      />

      <PageHero
        badgeText="The Master Catalog"
        title="All Luxury Fragrances"
        highlightText="& Pure Attars"
        subtitle="Explore all luxury fragrances & pure attars in our Maison Charcoal boutique, featuring French extraits de parfum and vintage Cambodian oud flacons."
        posterSrc="/images/products/p5.jpg"
      />

      <CatalogClient
        initialData={initialData}
        initialCategory={initialCategory}
        showCategoryTabs
        showSearchInput
        itemLabel="luxury fragrances"
      />
    </div>
  );
}
