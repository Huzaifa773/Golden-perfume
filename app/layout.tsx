// app/layout.tsx
import type { Metadata, Viewport } from "next";
import dynamic from "next/dynamic";
import { Playfair_Display, Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { DEFAULT_KEYWORDS, SITE_NAME, SITE_URL } from "@/lib/seo";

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
  variable: "--font-playfair",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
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
    default: "Maison Charcoal | Luxury Perfumes & Pure Attars",
    template: "%s | Maison Charcoal Haute Parfumerie",
  },
  description:
    "Handcrafted French Haute Parfumerie, 100% Pure Non-Alcoholic Attars, and Aged Cambodian Oud Oils. Express VIP delivery across Pakistan with Cash on Delivery, Easypaisa, JazzCash, and Bank Transfer.",
  keywords: DEFAULT_KEYWORDS,
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  alternates: {
    canonical: "/",
  },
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
    title: "Maison Charcoal | Luxury Perfumes & Pure Attars",
    description:
      "Royal Arabian & French Haute Parfumerie for the connoisseur. Discover long-lasting Extraits de Parfum, Pure Attars, and Aged Cambodian Oud.",
    url: SITE_URL,
    siteName: SITE_NAME,
    locale: "en_PK",
    type: "website",
    images: [
      {
        url: "/images/products/p1.jpg",
        width: 1200,
        height: 630,
        alt: "Maison Charcoal Luxury Perfumes & Pure Attars",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Maison Charcoal | Luxury Perfumes & Pure Attars",
    description:
      "Handcrafted French Extraits de Parfum, Pure Non-Alcoholic Attars, and Aged Cambodian Oud Oils across Pakistan.",
    images: ["/images/products/p1.jpg"],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${playfair.variable} ${inter.variable} dark`}>
      <body className="flex min-h-screen flex-col bg-obsidian-950 text-neutral-100 selection:bg-gold/30 selection:text-gold antialiased overflow-x-hidden">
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
