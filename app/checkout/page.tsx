// app/checkout/page.tsx
import type { Metadata } from "next";
import { CheckoutPageClient } from "@/components/CheckoutPageClient";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Concierge Checkout",
  description: "Complete your Maison Charcoal order with COD, Easypaisa, JazzCash, or Bank Transfer.",
  path: "/checkout",
  noIndex: true,
});

export default function CheckoutPage() {
  return <CheckoutPageClient />;
}
