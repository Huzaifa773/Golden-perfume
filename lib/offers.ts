// lib/offers.ts (Server-only Prisma queries for Offers & Promotions)
import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";
import {
  serializeOffer,
  formatDiscountLabel,
  getOfferStatus,
  calculateDiscountedPrice,
  getOfferProductHref,
  validateOfferPayload,
} from "@/lib/offer-utils";

export {
  serializeOffer,
  formatDiscountLabel,
  getOfferStatus,
  calculateDiscountedPrice,
  getOfferProductHref,
  validateOfferPayload,
};

export type DiscountType = "percentage" | "flat";

export interface LinkedOfferProduct {
  id: string;
  name: string;
  slug: string;
  price: number;
  discountPrice: number | null;
  size: string;
  image: string;
  category: string;
}

export interface SerializedOffer {
  id: string;
  title: string;
  description: string;
  discount_type: DiscountType;
  discount_value: number;
  banner_image_url: string;
  product_id: string | null;
  product: LinkedOfferProduct | null;
  start_date: string;
  end_date: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export const offerProductInclude = {
  product: {
    select: {
      id: true,
      name: true,
      slug: true,
      price: true,
      discountPrice: true,
      size: true,
      image_1: true,
      images: {
        orderBy: { position: "asc" as const },
        take: 1,
        select: { url: true },
      },
      category: {
        select: { name: true, slug: true },
      },
    },
  },
};

/**
 * Fetch currently active offers directly from DB, including linked product info.
 * Uses: is_active = true AND start_date <= NOW() AND end_date >= NOW()
 */
export async function getActiveOffers(): Promise<SerializedOffer[]> {
  try {
    const now = new Date();
    const rows = await prisma.offer.findMany({
      where: {
        isActive: true,
        startDate: { lte: now },
        endDate: { gte: now },
      },
      include: offerProductInclude,
      orderBy: [{ endDate: "asc" }, { createdAt: "desc" }],
    });
    return rows.map(serializeOffer) as SerializedOffer[];
  } catch (err) {
    console.error("getActiveOffers error:", err);
    return [];
  }
}

/**
 * Cached map of productId -> best active offer (for fast shop/catalog joins).
 */
export const getCachedActiveOffers = unstable_cache(
  async () => getActiveOffers(),
  ["active-offers-v2"],
  { revalidate: 60, tags: ["offers"] }
);

export async function getActiveOffersMap(): Promise<Record<string, SerializedOffer>> {
  const active = await getCachedActiveOffers();
  const map: Record<string, SerializedOffer> = {};
  for (const offer of active) {
    if (offer.product_id && !map[offer.product_id]) {
      map[offer.product_id] = offer;
    }
  }
  return map;
}

/**
 * Fetch active offer for a single product ID.
 */
export async function getActiveOfferForProduct(
  productId: string
): Promise<SerializedOffer | null> {
  if (!productId) return null;
  try {
    const now = new Date();
    const row = await prisma.offer.findFirst({
      where: {
        productId,
        isActive: true,
        startDate: { lte: now },
        endDate: { gte: now },
      },
      include: offerProductInclude,
      orderBy: [{ endDate: "asc" }, { createdAt: "desc" }],
    });
    return row ? (serializeOffer(row) as SerializedOffer) : null;
  } catch (err) {
    console.error("getActiveOfferForProduct error:", err);
    return null;
  }
}

/**
 * Admin: Fetch all offers regardless of status or expiry, with linked product.
 */
export async function getAllOffers(): Promise<SerializedOffer[]> {
  try {
    const rows = await prisma.offer.findMany({
      include: offerProductInclude,
      orderBy: { createdAt: "desc" },
    });
    return rows.map(serializeOffer) as SerializedOffer[];
  } catch (err) {
    console.error("getAllOffers error:", err);
    return [];
  }
}
