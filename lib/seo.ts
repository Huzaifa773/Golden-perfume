import type { Metadata } from "next";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL.replace(/\/$/, "")}`
    : "") ||
  process.env.NEXTAUTH_URL?.replace(/\/$/, "") ||
  "https://golden-perfume-five.vercel.app";

export const SITE_NAME = "Maison Charcoal";
export const SITE_TAGLINE = "Luxury Perfumes, Pure Attars & Aged Oud in Pakistan";

export const DEFAULT_KEYWORDS: string[] = [
  // Core Pakistan Perfume Keywords
  "best perfume in Pakistan",
  "buy perfume online Pakistan",
  "perfume price in Pakistan",
  "original perfume Pakistan",
  "long lasting perfume",
  "long lasting perfume in Pakistan",
  "cheap perfume Pakistan",
  "affordable luxury perfume Pakistan",
  "luxury perfume",
  "perfume shop near me",
  "online perfume store Pakistan",
  // Gender & Category Keywords
  "men's perfume",
  "best men's perfume in Pakistan",
  "women's perfume",
  "best women's perfume in Pakistan",
  "unisex perfume Pakistan",
  "body spray",
  "body spray Pakistan",
  "gift perfume",
  "perfume gift set Pakistan",
  "bridal perfume Pakistan",
  // Attar, Oud & Arabic Niche
  "attar online",
  "pure attar online Pakistan",
  "non alcoholic attar",
  "oud perfume",
  "oud perfume Pakistan",
  "Cambodian oud oil",
  "dehn al oud",
  "arabic perfume",
  "arabic perfume in Pakistan",
  "french perfume in Pakistan",
  "extrait de parfum Pakistan",
  "eau de parfum Pakistan",
  // City-Based Local SEO Keywords
  "perfume shop in Karachi",
  "buy perfume online Karachi",
  "perfume shop in Lahore",
  "buy perfume online Lahore",
  "perfume shop in Islamabad",
  "buy perfume online Islamabad",
  "perfume delivery Rawalpindi",
  "perfume delivery Faisalabad",
  "perfume delivery Multan",
  "perfume delivery Peshawar",
  // Brand & Long-Tail Keywords
  "Maison Charcoal",
  "Maison Charcoal perfumes",
  "Maison Charcoal attar",
  "cash on delivery perfume Pakistan",
  "Easypaisa JazzCash perfume shopping",
  "24 hour lasting perfume Pakistan",
  "wedding gift perfume box Pakistan",
  "Taif rose attar Pakistan",
  "Mysore sandalwood attar",
];

export const HOME_FAQS = [
  {
    q: "Which is the best long lasting perfume in Pakistan?",
    a: "Maison Charcoal Extraits de Parfum (35% pure oil concentration) and non-alcoholic attars last 18 to 48+ hours on skin and garments. Every blend is macerated for 90 days and specifically engineered to hold its sillage in Pakistan's warm coastal and continental climate.",
  },
  {
    q: "How can I buy original luxury perfume and attar online in Pakistan?",
    a: "You can order directly from Maison Charcoal online with Cash on Delivery (COD), Easypaisa, JazzCash, or Bank Transfer. We deliver insured, wax-sealed flacons across Karachi, Lahore, Islamabad, Rawalpindi, Faisalabad, Multan, Peshawar, and 200+ cities nationwide.",
  },
  {
    q: "Are Maison Charcoal attars 100% pure and alcohol-free?",
    a: "Yes. All our attars and aged Cambodian Oud oils are 100% alcohol-free and hydro-distilled in traditional copper degs without synthetic dipropylene glycol extenders, making them skin-safe and ideal for daily wear and prayer.",
  },
  {
    q: "What is the difference between Eau de Parfum, Extrait de Parfum, and Pure Attar?",
    a: "Eau de Parfum typically holds 15% to 20% fragrance oil, whereas Extrait de Parfum contains 30% to 40% aromatic essence for deeper projection and longevity. Pure Attar is a 100% concentrated oil-based perfume free of ethanol that unfolds gradually with body warmth.",
  },
  {
    q: "What are perfume prices and delivery charges in Pakistan?",
    a: "Maison Charcoal offers artisanal luxury perfumes and pure attars starting from accessible everyday discovery sizes up to collector 100ml flacons. Orders above PKR 15,000 qualify for complimentary VIP express delivery anywhere in Pakistan within 24 to 72 hours.",
  },
  {
    q: "Do you offer Cash on Delivery and express shipping in Karachi, Lahore, and Islamabad?",
    a: "Yes. Orders in Karachi are typically delivered within 24 hours, while Lahore, Islamabad, Rawalpindi, and other major cities receive insured courier delivery within 2 to 3 business days with zero advance payment required on COD.",
  },
  {
    q: "Do you have physical perfume salons in Karachi and Islamabad?",
    a: "Yes, you can visit our flagship salon at KDA Scheme 1, Main Tipu Sultan Road in Karachi, or our private consultation lounge at F-7 Markaz, Jinnah Super in Islamabad to sample our extraits and vintage oud oils in person.",
  },
  {
    q: "How should I store my luxury perfume or oud attar in warm weather?",
    a: "Keep your Maison Charcoal bottles and attar vials upright in a cool, dark wardrobe or drawer away from direct sunlight and bathroom humidity. Proper storage preserves delicate top notes and deepens aged oud and amber accords for years.",
  },
];

interface BuildMetaInput {
  title: string;
  description: string;
  path?: string;
  keywords?: string[];
  image?: string;
  noIndex?: boolean;
  absoluteTitle?: boolean;
}

export function buildPageMetadata({
  title,
  description,
  path = "/",
  keywords = [],
  image = "/images/products/p1.jpg",
  noIndex = false,
  absoluteTitle = false,
}: BuildMetaInput): Metadata {
  const canonicalUrl = `${SITE_URL}${path === "/" ? "" : path}`;
  const ogImage = image.startsWith("http") ? image : `${SITE_URL}${image}`;

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    keywords: Array.from(new Set([...keywords, ...DEFAULT_KEYWORDS])),
    alternates: {
      canonical: canonicalUrl,
    },
    robots: noIndex
      ? { index: false, follow: false }
      : {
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
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: SITE_NAME,
      locale: "en_PK",
      type: "website",
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

export function buildOrganizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    alternateName: "Maison Charcoal Haute Parfumerie",
    url: SITE_URL,
    logo: `${SITE_URL}/icon.png`,
    image: `${SITE_URL}/images/products/p1.jpg`,
    description:
      "Buy original long-lasting perfumes, pure alcohol-free attars, Arabic oud, and luxury fragrances online in Pakistan with Cash on Delivery.",
    telephone: "+92-314-8759109",
    email: "concierge@maisoncharcoal.com",
    areaServed: {
      "@type": "Country",
      name: "Pakistan",
    },
    address: [
      {
        "@type": "PostalAddress",
        streetAddress: "KDA Scheme 1, Main Tipu Sultan Road",
        addressLocality: "Karachi",
        addressRegion: "Sindh",
        addressCountry: "PK",
      },
      {
        "@type": "PostalAddress",
        streetAddress: "F-7 Markaz, Jinnah Super",
        addressLocality: "Islamabad",
        addressRegion: "ICT",
        addressCountry: "PK",
      },
    ],
    contactPoint: {
      "@type": "ContactPoint",
      telephone: "+92-314-8759109",
      contactType: "customer service",
      areaServed: "PK",
      availableLanguage: ["English", "Urdu"],
    },
  };
}

export function buildLocalBusinessJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${SITE_URL}/#localbusiness`,
    name: `${SITE_NAME} — Luxury Perfumes & Attars Pakistan`,
    image: `${SITE_URL}/images/products/p1.jpg`,
    logo: `${SITE_URL}/icon.png`,
    url: SITE_URL,
    telephone: "+92-314-8759109",
    email: "concierge@maisoncharcoal.com",
    priceRange: "PKR 2,500 - PKR 45,000",
    currenciesAccepted: "PKR",
    paymentAccepted:
      "Cash on Delivery, Easypaisa, JazzCash, Bank Transfer, Credit Card",
    address: {
      "@type": "PostalAddress",
      streetAddress: "KDA Scheme 1, Main Tipu Sultan Road",
      addressLocality: "Karachi",
      addressRegion: "Sindh",
      postalCode: "75350",
      addressCountry: "PK",
    },
    areaServed: [
      { "@type": "City", name: "Karachi" },
      { "@type": "City", name: "Lahore" },
      { "@type": "City", name: "Islamabad" },
      { "@type": "Country", name: "Pakistan" },
    ],
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
          "Sunday",
        ],
        opens: "11:00",
        closes: "22:00",
      },
    ],
  };
}

export function buildWebsiteSearchJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/search?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function buildBreadcrumbJsonLd(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.url.startsWith("http") ? item.url : `${SITE_URL}${item.url}`,
    })),
  };
}

export function buildFaqJsonLd(faqs: { q: string; a: string }[] = HOME_FAQS) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };
}

export function buildProductJsonLd(product: {
  id: string;
  slug: string;
  name: string;
  description: string;
  brand: string;
  sku: string;
  price: number;
  discountPrice?: number | null;
  stock: number;
  images: string[];
  rating?: number;
  reviewCount?: number;
  categoryName?: string;
  reviews?: { userName: string; rating: number; comment?: string | null; createdAt: string }[];
}) {
  const effectivePrice =
    product.discountPrice && product.discountPrice > 0
      ? product.discountPrice
      : product.price;
  const productUrl = `${SITE_URL}/product/${product.slug || product.id}`;
  const imageUrls = (product.images || []).map((img) =>
    img.startsWith("http") ? img : `${SITE_URL}${img}`
  );
  const nextYear = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
    .toISOString()
    .split("T")[0];

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: imageUrls.length > 0 ? imageUrls : [`${SITE_URL}/images/products/p1.jpg`],
    sku: product.sku,
    url: productUrl,
    category: product.categoryName || "Perfume",
    brand: {
      "@type": "Brand",
      name: product.brand || SITE_NAME,
    },
    offers: {
      "@type": "Offer",
      url: productUrl,
      priceCurrency: "PKR",
      price: Number(effectivePrice).toFixed(2),
      priceValidUntil: nextYear,
      availability:
        product.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: {
        "@type": "Organization",
        name: SITE_NAME,
      },
      shippingDetails: {
        "@type": "OfferShippingDetails",
        shippingDestination: {
          "@type": "DefinedRegion",
          addressCountry: "PK",
        },
        deliveryTime: {
          "@type": "ShippingDeliveryTime",
          handlingTime: { "@type": "QuantitativeValue", minValue: 0, maxValue: 1, unitCode: "DAY" },
          transitTime: { "@type": "QuantitativeValue", minValue: 1, maxValue: 3, unitCode: "DAY" },
        },
      },
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: Number(product.rating || 5.0).toFixed(1),
      reviewCount: Math.max(1, product.reviewCount || 1),
      bestRating: 5,
      worstRating: 1,
    },
    ...(product.reviews && product.reviews.length > 0
      ? {
          review: product.reviews.slice(0, 5).map((r) => ({
            "@type": "Review",
            author: { "@type": "Person", name: r.userName },
            datePublished: r.createdAt.split("T")[0],
            reviewBody: r.comment || `Rated ${r.rating}/5 stars`,
            reviewRating: {
              "@type": "Rating",
              ratingValue: r.rating,
              bestRating: 5,
              worstRating: 1,
            },
          })),
        }
      : {}),
  };
}
