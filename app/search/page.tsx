// app/search/page.tsx
import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchClient } from "@/components/SearchClient";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Search Fragrances & Pure Attars",
  description: "Search Maison Charcoal's catalog of luxury perfumes, pure attars, and aged Cambodian oud.",
  path: "/search",
  noIndex: true,
});

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-obsidian-950 py-20 text-center text-gold">
          Searching olfactory catalog...
        </div>
      }
    >
      <SearchClient />
    </Suspense>
  );
}
