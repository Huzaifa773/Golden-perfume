// app/cart/page.tsx
import type { Metadata } from "next";
import { CartPageClient } from "@/components/CartPageClient";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Shopping Bag",
  description: "Review your selected Maison Charcoal luxury perfumes and pure attars.",
  path: "/cart",
  noIndex: true,
});

export default function CartPage() {
  return <CartPageClient />;
}
