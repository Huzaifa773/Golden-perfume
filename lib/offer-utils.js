// lib/offer-utils.js
// Pure client- & server-safe helpers for Maison Charcoal Offers & Promotions

export function serializeOffer(offer) {
  const linkedProduct = offer.product
    ? {
        id: offer.product.id,
        name: offer.product.name,
        slug: offer.product.slug || offer.product.id,
        price: Number(offer.product.price),
        discountPrice: offer.product.discountPrice
          ? Number(offer.product.discountPrice)
          : null,
        size: offer.product.size || "100ml",
        image:
          offer.product.images?.[0]?.url ||
          offer.product.image_1 ||
          "/images/products/placeholder.jpg",
        category:
          offer.product.category?.name ||
          offer.product.category?.slug ||
          "Perfume",
      }
    : null;

  return {
    id: offer.id,
    title: offer.title,
    description: offer.description || "",
    discount_type: offer.discountType === "flat" ? "flat" : "percentage",
    discount_value: Number(offer.discountValue),
    banner_image_url: offer.bannerImageUrl || "",
    product_id: offer.productId || linkedProduct?.id || null,
    product: linkedProduct,
    start_date:
      offer.startDate instanceof Date
        ? offer.startDate.toISOString()
        : String(offer.startDate),
    end_date:
      offer.endDate instanceof Date
        ? offer.endDate.toISOString()
        : String(offer.endDate),
    is_active: Boolean(offer.isActive),
    created_at:
      offer.createdAt instanceof Date
        ? offer.createdAt.toISOString()
        : String(offer.createdAt),
    updated_at:
      offer.updatedAt instanceof Date
        ? offer.updatedAt.toISOString()
        : String(offer.updatedAt),
  };
}

export function formatDiscountLabel(discountType, discountValue) {
  const num = Number(discountValue) || 0;
  if (discountType === "flat") {
    return `Flat PKR ${num.toLocaleString("en-PK")} OFF`;
  }
  const cleanPct = Number.isInteger(num) ? num : Number(num.toFixed(1));
  return `${cleanPct}% OFF`;
}

/**
 * Calculate discounted price from a product/variant base price and an active offer.
 * Handles both 'percentage' and 'flat' discounts safely (never drops below 0).
 */
export function calculateDiscountedPrice(basePrice, offer) {
  const original = Math.max(0, Number(basePrice) || 0);
  if (!offer || original <= 0) {
    return {
      originalPrice: original,
      discountedPrice: original,
      savings: 0,
      discountPercent: 0,
      hasOffer: false,
    };
  }

  const type = String(offer.discount_type ?? offer.discountType ?? "percentage").toLowerCase();
  const value = Math.max(0, Number(offer.discount_value ?? offer.discountValue) || 0);

  if (value <= 0) {
    return {
      originalPrice: original,
      discountedPrice: original,
      savings: 0,
      discountPercent: 0,
      hasOffer: false,
    };
  }

  let discounted = original;
  if (type === "flat") {
    discounted = Math.max(0, original - value);
  } else {
    const pct = Math.min(100, value);
    discounted = Math.max(0, original * (1 - pct / 100));
  }

  const roundedDiscounted = Math.round(discounted);
  const savings = Math.max(0, original - roundedDiscounted);
  const discountPercent =
    original > 0 ? Math.round((savings / original) * 100) : 0;

  return {
    originalPrice: original,
    discountedPrice: roundedDiscounted,
    savings,
    discountPercent,
    hasOffer: savings > 0,
  };
}

/**
 * Return the direct product page URL for an offer (or fallback to /shop).
 */
export function getOfferProductHref(offer) {
  if (offer?.product?.slug) return `/product/${offer.product.slug}`;
  if (offer?.product?.id) return `/product/${offer.product.id}`;
  if (offer?.product_id) return `/product/${offer.product_id}`;
  return "/shop";
}

export function getOfferStatus(offer) {
  const now = Date.now();
  const start = new Date(offer.start_date).getTime();
  const end = new Date(offer.end_date).getTime();

  if (end < now) return "expired";
  if (!offer.is_active) return "paused";
  if (start > now) return "scheduled";
  return "active";
}

export function getTimeRemaining(endDateIso) {
  const diff = new Date(endDateIso).getTime() - Date.now();
  if (Number.isNaN(diff) || diff <= 0) {
    return { expired: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  return {
    expired: false,
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

export function validateOfferPayload(body, { isUpdate = false } = {}) {
  const errors = {};

  const title =
    body.title !== undefined ? String(body.title).trim() : undefined;
  const description =
    body.description !== undefined
      ? String(body.description || "").trim()
      : undefined;
  const discountType =
    body.discount_type !== undefined
      ? String(body.discount_type).toLowerCase()
      : body.discountType !== undefined
      ? String(body.discountType).toLowerCase()
      : undefined;
  const rawDiscountVal =
    body.discount_value !== undefined
      ? body.discount_value
      : body.discountValue;
  const discountValue =
    rawDiscountVal !== undefined && rawDiscountVal !== ""
      ? Number(rawDiscountVal)
      : undefined;
  const bannerImageUrl =
    body.banner_image_url !== undefined
      ? String(body.banner_image_url || "").trim()
      : body.bannerImageUrl !== undefined
      ? String(body.bannerImageUrl || "").trim()
      : undefined;
  const rawProductId =
    body.product_id !== undefined
      ? body.product_id
      : body.productId !== undefined
      ? body.productId
      : undefined;
  const productId =
    rawProductId !== undefined ? String(rawProductId || "").trim() : undefined;
  const rawStart = body.start_date ?? body.startDate;
  const rawEnd = body.end_date ?? body.endDate;
  const startDate = rawStart ? new Date(rawStart) : undefined;
  const endDate = rawEnd ? new Date(rawEnd) : undefined;
  const isActive =
    body.is_active !== undefined
      ? Boolean(body.is_active)
      : body.isActive !== undefined
      ? Boolean(body.isActive)
      : undefined;

  if (!isUpdate || title !== undefined) {
    if (!title || title.length < 2) {
      errors.title = "Offer title is required (at least 2 characters).";
    } else if (title.length > 160) {
      errors.title = "Offer title must be 160 characters or less.";
    }
  }

  if (!isUpdate || productId !== undefined) {
    if (!isUpdate && !productId) {
      errors.product_id = "Please select a product for this offer.";
    }
  }

  if (!isUpdate || discountType !== undefined) {
    if (discountType !== "percentage" && discountType !== "flat") {
      errors.discount_type = "Discount type must be 'percentage' or 'flat'.";
    }
  }

  if (!isUpdate || discountValue !== undefined) {
    if (
      discountValue === undefined ||
      Number.isNaN(discountValue) ||
      discountValue <= 0
    ) {
      errors.discount_value = "Discount value must be greater than 0.";
    } else if (discountType === "percentage" && discountValue > 100) {
      errors.discount_value = "Percentage discount cannot exceed 100%.";
    }
  }

  if (bannerImageUrl) {
    const isRelative = bannerImageUrl.startsWith("/");
    const isHttp = /^https?:\/\//i.test(bannerImageUrl);
    if (!isRelative && !isHttp) {
      errors.banner_image_url =
        "Banner image must be a valid https:// URL or relative path.";
    }
  }

  if (!isUpdate || rawStart !== undefined) {
    if (!startDate || Number.isNaN(startDate.getTime())) {
      errors.start_date = "Valid start date is required.";
    }
  }

  if (!isUpdate || rawEnd !== undefined) {
    if (!endDate || Number.isNaN(endDate.getTime())) {
      errors.end_date = "Valid end date is required.";
    }
  }

  if (
    startDate &&
    endDate &&
    !Number.isNaN(startDate.getTime()) &&
    !Number.isNaN(endDate.getTime()) &&
    endDate.getTime() <= startDate.getTime()
  ) {
    errors.end_date = "End date must be after start date.";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    data: {
      title,
      description,
      discountType,
      discountValue,
      bannerImageUrl,
      productId,
      startDate,
      endDate,
      isActive,
    },
  };
}
