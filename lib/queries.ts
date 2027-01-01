import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";
import { serializeOffer } from "@/lib/offer-utils";

const PLACEHOLDER_IMAGE = "/images/products/placeholder.jpg";

export interface ActiveProductOffer {
  id: string;
  title: string;
  description: string;
  discount_type: "percentage" | "flat";
  discount_value: number;
  banner_image_url: string;
  product_id: string | null;
  start_date: string;
  end_date: string;
  is_active: boolean;
}

export interface SerializedProductCard {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  discountPrice: number | null;
  brand: string;
  size: string;
  fragranceType: string;
  sku: string;
  stock: number;
  isFeatured: boolean;
  isBestSeller: boolean;
  isNewArrival: boolean;
  targetPage: string;
  category: string;
  categorySlug: string | null;
  images: string[];
  variants: {
    id: string;
    size: string;
    price: number;
    discountPrice: number | null;
    stock: number;
  }[];
  rating: number;
  reviewCount: number;
  activeOffer?: ActiveProductOffer | null;
}

async function fetchActiveOffersByProductId(): Promise<
  Record<string, ActiveProductOffer>
> {
  try {
    const now = new Date();
    const rows = await prisma.offer.findMany({
      where: {
        isActive: true,
        productId: { not: null },
        startDate: { lte: now },
        endDate: { gte: now },
      },
      orderBy: [{ endDate: "asc" }, { createdAt: "desc" }],
    });
    const map: Record<string, ActiveProductOffer> = {};
    for (const row of rows) {
      if (row.productId && !map[row.productId]) {
        map[row.productId] = serializeOffer(row) as ActiveProductOffer;
      }
    }
    return map;
  } catch (err) {
    console.warn("fetchActiveOffersByProductId warning:", err);
    return {};
  }
}

const cardSelect = {
  id: true,
  name: true,
  slug: true,
  description: true,
  price: true,
  discountPrice: true,
  brand: true,
  size: true,
  fragranceType: true,
  sku: true,
  stock: true,
  isFeatured: true,
  isBestSeller: true,
  isNewArrival: true,
  targetPage: true,
  image_1: true,
  category: { select: { name: true, slug: true } },
  images: {
    orderBy: { position: "asc" as const },
    take: 1,
    select: { url: true },
  },
  variants: {
    orderBy: [{ position: "asc" as const }, { price: "asc" as const }],
    select: {
      id: true,
      size: true,
      price: true,
      discountPrice: true,
      stock: true,
    },
  },
  reviews: { select: { rating: true } },
};

function serializeCard(
  p: any,
  offersMap: Record<string, ActiveProductOffer> = {}
): SerializedProductCard {
  const firstImg = p.images?.[0]?.url || p.image_1 || PLACEHOLDER_IMAGE;
  const reviewCount = p.reviews?.length || 0;
  const rating =
    reviewCount > 0
      ? Number(
          (
            p.reviews.reduce((sum: number, r: { rating: number }) => sum + r.rating, 0) /
            reviewCount
          ).toFixed(1)
        )
      : 5.0;

  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    description: p.description || "",
    price: Number(p.price),
    discountPrice: p.discountPrice ? Number(p.discountPrice) : null,
    brand: p.brand || "Maison Charcoal",
    size: p.size || "100ml",
    fragranceType: p.fragranceType,
    sku: p.sku,
    stock: p.stock,
    isFeatured: p.isFeatured,
    isBestSeller: p.isBestSeller,
    isNewArrival: p.isNewArrival,
    targetPage: p.targetPage,
    category: p.category?.name || p.category?.slug || "Perfume",
    categorySlug: p.category?.slug || null,
    images: [firstImg],
    variants: (p.variants || []).map((v: any) => ({
      id: v.id,
      size: v.size,
      price: Number(v.price),
      discountPrice: v.discountPrice ? Number(v.discountPrice) : null,
      stock: v.stock,
    })),
    rating,
    reviewCount,
    activeOffer: offersMap[p.id] || null,
  };
}

export const getCachedHomeData = unstable_cache(
  async () => {
    try {
      const [featuredRaw, attarsRaw, offersMap] = await Promise.all([
        prisma.product.findMany({
          where: { isActive: true, targetPage: "home" },
          orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
          take: 8,
          select: cardSelect,
        }),
        prisma.product.findMany({
          where: { isActive: true, targetPage: "attar" },
          orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
          take: 4,
          select: cardSelect,
        }),
        fetchActiveOffersByProductId(),
      ]);

      return {
        featuredProducts: featuredRaw.map((p) => serializeCard(p, offersMap)),
        featuredAttars: attarsRaw.map((p) => serializeCard(p, offersMap)),
      };
    } catch (err) {
      console.error("getCachedHomeData error:", err);
      return { featuredProducts: [], featuredAttars: [] };
    }
  },
  ["home-data-v2"],
  { revalidate: 60, tags: ["products", "offers"] }
);

export async function getCachedCatalogProducts({
  targetPage = "all",
  category = "all",
  sort = "featured",
  page = 1,
  limit = 20,
  search = "",
}: {
  targetPage?: string;
  category?: string;
  sort?: string;
  page?: number;
  limit?: number;
  search?: string;
}) {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(48, Math.max(1, Number(limit) || 20));
  const cleanSearch = (search || "").trim();

  const runQuery = unstable_cache(
    async () => {
      try {
        const where: any = { isActive: true };

        if (category && category !== "all") {
          where.category = { slug: category };
        }
        if (targetPage && targetPage !== "all" && targetPage !== "shop") {
          where.targetPage = targetPage;
        }
        if (cleanSearch) {
          where.OR = [
            { name: { contains: cleanSearch } },
            { brand: { contains: cleanSearch } },
            { description: { contains: cleanSearch } },
          ];
        }

        let orderBy: any = [{ isFeatured: "desc" }, { createdAt: "desc" }];
        if (sort === "price-asc") orderBy = { price: "asc" };
        else if (sort === "price-desc") orderBy = { price: "desc" };
        else if (sort === "newest") orderBy = { createdAt: "desc" };
        else if (sort === "rating") orderBy = { reviews: { _count: "desc" } };

        const [rows, total, offersMap] = await Promise.all([
          prisma.product.findMany({
            where,
            orderBy,
            skip: (safePage - 1) * safeLimit,
            take: safeLimit,
            select: cardSelect,
          }),
          prisma.product.count({ where }),
          fetchActiveOffersByProductId(),
        ]);

        const totalPages = Math.max(1, Math.ceil(total / safeLimit));
        return {
          products: rows.map((p) => serializeCard(p, offersMap)),
          total,
          page: safePage,
          limit: safeLimit,
          totalPages,
          hasNextPage: safePage < totalPages,
          hasPrevPage: safePage > 1,
        };
      } catch (err) {
        console.error("getCachedCatalogProducts error:", err);
        return {
          products: [],
          total: 0,
          page: safePage,
          limit: safeLimit,
          totalPages: 1,
          hasNextPage: false,
          hasPrevPage: false,
        };
      }
    },
    ["catalog-v2", targetPage, category, sort, String(safePage), String(safeLimit), cleanSearch],
    { revalidate: 60, tags: ["products", "offers"] }
  );

  return runQuery();
}

export async function getCachedProductDetail(idOrSlug: string) {
  const runQuery = unstable_cache(
    async () => {
      try {
        const product = await prisma.product.findFirst({
          where: {
            isActive: true,
            OR: [{ id: idOrSlug }, { slug: idOrSlug }],
          },
          include: {
            category: { select: { id: true, name: true, slug: true } },
            images: {
              orderBy: { position: "asc" },
              select: { url: true, altText: true },
            },
            variants: {
              orderBy: [{ position: "asc" }, { price: "asc" }],
              select: {
                id: true,
                size: true,
                price: true,
                discountPrice: true,
                stock: true,
                position: true,
              },
            },
            reviews: {
              orderBy: { createdAt: "desc" },
              take: 20,
              select: {
                id: true,
                rating: true,
                comment: true,
                createdAt: true,
                user: { select: { name: true, image: true } },
              },
            },
          },
        });

        if (!product) return null;

        const [relatedRaw, offersMap] = await Promise.all([
          prisma.product.findMany({
            where: {
              isActive: true,
              id: { not: product.id },
              ...(product.categoryId ? { categoryId: product.categoryId } : {}),
            },
            orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
            take: 4,
            select: cardSelect,
          }),
          fetchActiveOffersByProductId(),
        ]);

        const reviewCount = product.reviews.length;
        const averageRating =
          reviewCount > 0
            ? Number(
                (
                  product.reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount
                ).toFixed(1)
              )
            : 5.0;

        const images = product.images.map((i) => i.url).filter(Boolean);
        if (product.image_1 && !images.includes(product.image_1)) images.unshift(product.image_1);
        if (images.length === 0) images.push(PLACEHOLDER_IMAGE);

        return {
          product: {
            id: product.id,
            name: product.name,
            slug: product.slug,
            description: product.description,
            price: Number(product.price),
            discountPrice: product.discountPrice ? Number(product.discountPrice) : null,
            brand: product.brand,
            size: product.size,
            fragranceType: product.fragranceType,
            sku: product.sku,
            stock: product.stock,
            isFeatured: product.isFeatured,
            isBestSeller: product.isBestSeller,
            isNewArrival: product.isNewArrival,
            notes: product.notes as { top?: string[]; heart?: string[]; base?: string[] } | null,
            targetPage: product.targetPage,
            category: product.category?.slug || "shop",
            categoryName: product.category?.name || "Luxury Perfume",
            images,
            variants: product.variants.map((v, idx) => ({
              id: v.id,
              size: v.size,
              price: Number(v.price),
              discountPrice: v.discountPrice ? Number(v.discountPrice) : null,
              stock: v.stock,
              position: v.position ?? idx,
            })),
            rating: averageRating,
            reviewCount,
            activeOffer: offersMap[product.id] || null,
            reviews: product.reviews.map((r) => ({
              id: r.id,
              rating: r.rating,
              comment: r.comment,
              createdAt: r.createdAt.toISOString(),
              userName: r.user?.name || "Verified Patron",
              userImage: r.user?.image || null,
            })),
            createdAt: product.createdAt.toISOString(),
            updatedAt: product.updatedAt.toISOString(),
          },
          relatedProducts: relatedRaw.map((p) => serializeCard(p, offersMap)),
        };
      } catch (err) {
        console.error("getCachedProductDetail error:", err);
        return null;
      }
    },
    ["product-detail-v2", idOrSlug],
    { revalidate: 60, tags: ["products", "offers"] }
  );

  return runQuery();
}

export async function getAllProductRoutesForSitemap() {
  try {
    return await prisma.product.findMany({
      where: { isActive: true },
      select: { slug: true, id: true, updatedAt: true },
      orderBy: { updatedAt: "desc" },
    });
  } catch {
    return [];
  }
}
