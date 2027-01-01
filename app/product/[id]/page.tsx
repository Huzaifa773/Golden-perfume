// app/product/[id]/page.tsx
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDetailClient } from "@/components/ProductDetailClient";
import { JsonLd } from "@/components/JsonLd";
import { getCachedProductDetail } from "@/lib/queries";
import { calculateDiscountedPrice } from "@/lib/offer-utils";
import {
  buildPageMetadata,
  buildProductJsonLd,
  buildBreadcrumbJsonLd,
  getCategoryHref,
} from "@/lib/seo";

export const revalidate = 120;

interface ProductPageProps {
  params: { id: string };
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const data = await getCachedProductDetail(params.id);

  if (!data?.product) {
    return buildPageMetadata({
      title: "Fragrance Not Found",
      description: "The requested Maison Charcoal fragrance could not be found.",
      path: `/product/${params.id}`,
      noIndex: true,
    });
  }

  const { product } = data;
  const baseEffective =
    product.discountPrice && product.discountPrice > 0
      ? product.discountPrice
      : product.price;
  const effectivePrice = product.activeOffer
    ? Math.min(
        calculateDiscountedPrice(product.price, product.activeOffer)
          .discountedPrice,
        baseEffective
      )
    : baseEffective;
  const canonicalPath = `/product/${product.slug || product.id}`;
  const description = `${product.description?.slice(0, 110) || product.name} — PKR ${effectivePrice.toLocaleString()} with express COD delivery in Pakistan.`;

  return buildPageMetadata({
    title: `${product.name} (${product.size}) — Buy Online in Pakistan`,
    description,
    path: canonicalPath,
    image: product.images[0] || "/images/products/p1.jpg",
    keywords: [
      product.name,
      `${product.name} price in Pakistan`,
      product.categoryName,
      "Maison Charcoal",
    ],
  });
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const data = await getCachedProductDetail(params.id);

  if (!data?.product) {
    notFound();
  }

  const { product, relatedProducts } = data;
  const canonicalPath = `/product/${product.slug || product.id}`;
  const baseEffective =
    product.discountPrice && product.discountPrice > 0
      ? product.discountPrice
      : product.price;
  const effectiveDiscountPrice = product.activeOffer
    ? Math.min(
        calculateDiscountedPrice(product.price, product.activeOffer)
          .discountedPrice,
        baseEffective
      )
    : product.discountPrice;

  return (
    <>
      <JsonLd
        data={[
          buildProductJsonLd({
            id: product.id,
            slug: product.slug,
            name: product.name,
            description: product.description,
            brand: product.brand,
            sku: product.sku,
            price: product.price,
            discountPrice: effectiveDiscountPrice,
            stock: product.stock,
            images: product.images,
            rating: product.rating,
            reviewCount: product.reviewCount,
            categoryName: product.categoryName,
            reviews: product.reviews,
          }),
          buildBreadcrumbJsonLd([
            { name: "Home", url: "/" },
            { name: "Shop", url: "/shop" },
            {
              name: product.categoryName || "Perfume",
              url: getCategoryHref(product.categoryName || product.category),
            },
            { name: product.name, url: canonicalPath },
          ]),
        ]}
      />

      <ProductDetailClient product={product} relatedProducts={relatedProducts} />
    </>
  );
}
