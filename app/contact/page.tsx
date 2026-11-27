// app/contact/page.tsx
import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { ContactClient } from "@/components/ContactClient";
import { JsonLd } from "@/components/JsonLd";
import { buildPageMetadata, buildBreadcrumbJsonLd } from "@/lib/seo";

export const revalidate = 3600;

export const metadata: Metadata = buildPageMetadata({
  title: "Contact Concierge | Private Salons in Karachi & Islamabad",
  description:
    "Reach the Maison Charcoal fragrance concierge for bespoke perfume consultations, bridal trousseaus, aged Cambodian oud vintages, or corporate gifting across Pakistan.",
  path: "/contact",
  image: "/images/products/p7.jpg",
});

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-obsidian-950 text-neutral-100">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", url: "/" },
          { name: "Contact Concierge", url: "/contact" },
        ])}
      />

      <PageHero
        badgeText="Haute Parfumerie Concierge"
        title="Connect With Our"
        highlightText="Master Perfumers"
        subtitle="Whether inquiring about bespoke bridal formulations, Cambodian oud vintages, or private corporate gifts, our concierge is at your service."
        videoSrc="/videos/hero-contact.mp4"
        posterSrc="/images/products/p7.jpg"
      />

      <ContactClient />
    </div>
  );
}
