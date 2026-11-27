// app/about/page.tsx
import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { AboutClient } from "@/components/AboutClient";
import { JsonLd } from "@/components/JsonLd";
import { buildPageMetadata, buildBreadcrumbJsonLd } from "@/lib/seo";

export const revalidate = 3600;

export const metadata: Metadata = buildPageMetadata({
  title: "Our Heritage | The Sacred Craft of Rare Perfumes & Attars",
  description:
    "Discover the story of Maison Charcoal — uniting Grasse haute parfumerie with traditional Deg-Bapka hydro-distilled attars, Taif rose, and aged Cambodian agarwood.",
  path: "/about",
  image: "/images/products/p6.jpg",
});

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-obsidian-950 text-neutral-100">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", url: "/" },
          { name: "Our Heritage", url: "/about" },
        ])}
      />

      <PageHero
        badgeText="Maison Charcoal Haute Parfumerie"
        title="Our Heritage"
        highlightText="& Artisanal Craft"
        subtitle="From the sun-drenched flower fields of Grasse to the ancient agarwood forests of Cambodia and Assam, Maison Charcoal creates timeless fragrances for individuals who refuse the ordinary."
        videoSrc="/videos/hero-about.mp4"
        posterSrc="/images/products/p6.jpg"
      />

      <AboutClient />
    </div>
  );
}
