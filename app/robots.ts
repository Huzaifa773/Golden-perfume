import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/shop",
          "/men",
          "/women",
          "/attar",
          "/product/",
          "/about",
          "/contact",
          "/quiz",
        ],
        disallow: [
          "/admin",
          "/admin/",
          "/dashboard",
          "/dashboard/",
          "/api/",
          "/cart",
          "/checkout",
          "/login",
          "/signup",
          "/register",
          "/verify-otp",
          "/forgot-password",
          "/reset-password",
          "/order-confirmation/",
          "/wishlist",
          "/track-order",
          "/products/",
          "/collections",
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
