// app/layout.tsx
import type { Metadata, Viewport } from "next";
import dynamic from "next/dynamic";
import { Playfair_Display, Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { JsonLd } from "@/components/JsonLd";
import {
  DEFAULT_KEYWORDS,
  SITE_NAME,
  SITE_URL,
  buildOrganizationJsonLd,
  buildWebsiteSearchJsonLd,
} from "@/lib/seo";

const Page3DTransition = dynamic(
  () => import("@/components/Page3DTransition").then((m) => m.Page3DTransition),
  { ssr: true }
);

const WhatsAppFloating = dynamic(
  () => import("@/components/WhatsAppFloating").then((m) => m.WhatsAppFloating),
  { ssr: false }
);

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-playfair",
  display: "swap",
  preload: true,
  adjustFontFallback: true,
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
  preload: true,
  adjustFontFallback: true,
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#060608",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Buy Luxury Perfumes & Attars in Pakistan | Maison Charcoal",
    template: "%s | Maison Charcoal",
  },
  description:
    "Shop handcrafted luxury perfumes, pure attars & aged oud at Maison Charcoal. Express delivery across Karachi, Lahore, Islamabad & Pakistan. Order today!",
  keywords: DEFAULT_KEYWORDS,
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  alternates: {
    canonical: "/",
  },
  ...(process.env.NEXT_PUBLIC_GSC_VERIFICATION
    ? { verification: { google: process.env.NEXT_PUBLIC_GSC_VERIFICATION } }
    : {}),
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  icons: {
    icon: [{ url: "/icon.png", type: "image/png" }],
    shortcut: "/icon.png",
    apple: "/icon.png",
  },
  openGraph: {
    title: "Buy Luxury Perfumes & Attars in Pakistan | Maison Charcoal",
    description:
      "Shop handcrafted luxury perfumes, pure attars & aged oud at Maison Charcoal. Express delivery across Karachi, Lahore, Islamabad & Pakistan. Order today!",
    url: SITE_URL,
    siteName: SITE_NAME,
    locale: "en_PK",
    type: "website",
    images: [
      {
        url: "/images/products/p1.jpg",
        width: 1200,
        height: 630,
        alt: "Maison Charcoal Luxury Oud Perfume Bottle & Pure Attars",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Buy Luxury Perfumes & Attars in Pakistan | Maison Charcoal",
    description:
      "Shop handcrafted luxury perfumes, pure attars & aged oud at Maison Charcoal. Express delivery across Karachi, Lahore, Islamabad & Pakistan. Order today!",
    images: ["/images/products/p1.jpg"],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${playfair.variable} ${inter.variable} dark`}>
      <body className="flex min-h-screen flex-col bg-obsidian-950 text-neutral-100 selection:bg-gold/30 selection:text-gold antialiased overflow-x-hidden">
        <JsonLd data={[buildOrganizationJsonLd(), buildWebsiteSearchJsonLd()]} />
        <Providers>
          <Navbar />
          <Page3DTransition>
            <main className="flex-1">{children}</main>
          </Page3DTransition>
          <Footer />
          <WhatsAppFloating />
        </Providers>
      </body>
    </html>
  );
}
