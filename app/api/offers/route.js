// app/api/offers/route.js
import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  getActiveOffers,
  getAllOffers,
  offerProductInclude,
  serializeOffer,
  validateOfferPayload,
} from "@/lib/offers";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  const role = session?.user?.role?.toUpperCase();
  if (!session?.user) {
    return { ok: false, status: 401, error: "Unauthorized. Please log in." };
  }
  if (role !== "ADMIN") {
    return { ok: false, status: 403, error: "Forbidden. Admin access required." };
  }
  return { ok: true, session };
}

function refreshOfferCaches(productSlug = null) {
  try {
    revalidateTag("offers");
    revalidateTag("products");
    revalidatePath("/");
    revalidatePath("/offers");
    revalidatePath("/shop");
    revalidatePath("/men");
    revalidatePath("/women");
    revalidatePath("/attar");
    if (productSlug) {
      revalidatePath(`/product/${productSlug}`);
    }
  } catch (err) {
    console.warn("Offer cache revalidation warning:", err?.message || err);
  }
}

function buildErrorResponse(actionLabel, err) {
  const code = err?.code || err?.name || "UNKNOWN_ERROR";
  const rawMessage = err?.message || String(err);

  console.error(`[OFFERS API] ${actionLabel} FAILED`, {
    code,
    name: err?.name,
    message: rawMessage,
    meta: err?.meta,
    stack: err?.stack,
  });

  let status = 500;
  let hint = null;

  if (rawMessage.includes("Cannot read properties of undefined")) {
    hint =
      "Prisma Client is stale. Run `npx prisma generate` and restart `npm run dev`.";
  } else if (code === "P2021") {
    hint =
      "The `offers` table does not exist in your database yet. Run `npx prisma db push` (or execute prisma/migrations/20261231_add_offers/migration.sql in TiDB Cloud SQL Editor).";
  } else if (code === "P2022") {
    hint =
      "A column is missing in the `offers` table (schema mismatch). Run `npx prisma db push` to sync your schema.";
  } else if (code === "P2002") {
    status = 409;
    hint = "An offer with the same unique field already exists.";
  } else if (code === "P1001" || code === "P1002" || code === "P1008") {
    hint =
      "Cannot reach the database server. Check DATABASE_URL in .env.local / Vercel and confirm TiDB Cloud is active.";
  } else if (code === "P1000") {
    hint = "Database authentication failed. Verify DATABASE_URL credentials.";
  } else if (rawMessage.toLowerCase().includes("discount_type")) {
    hint =
      "Invalid `discount_type` enum value. Must be 'percentage' or 'flat'.";
  } else if (rawMessage.toLowerCase().includes("datetime") || rawMessage.toLowerCase().includes("date")) {
    hint =
      "Invalid date format. Send ISO 8601 strings via new Date(value).toISOString().";
  }

  return NextResponse.json(
    {
      success: false,
      error: `Failed to ${actionLabel}.`,
      code,
      details: rawMessage,
      ...(hint ? { hint } : {}),
    },
    { status }
  );
}

async function parseJsonBody(req) {
  try {
    const body = await req.json();
    if (!body || typeof body !== "object") {
      return { ok: false, error: "Request body must be a valid JSON object." };
    }
    return { ok: true, body };
  } catch (err) {
    return {
      ok: false,
      error: `Invalid JSON body: ${err?.message || "Could not parse request."}`,
    };
  }
}

function toIsoDateOrNull(value) {
  if (!value) return null;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toISOString();
}

// ============================================================
// GET /api/offers
// Public: active non-expired offers (is_active = true AND start_date <= NOW() AND end_date >= NOW())
// Admin:  ?all=true returns all offers (including paused, scheduled, expired)
// Single: ?id=<offerId> returns single offer (active only for public, any for admin)
// ============================================================
export async function GET(req) {
  try {
    if (!prisma?.offer) {
      throw new Error(
        "Cannot read properties of undefined (reading 'offer') — run `npx prisma generate` and restart server."
      );
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    const wantAll =
      searchParams.get("all") === "true" ||
      searchParams.get("scope") === "admin";

    if (id) {
      const offer = await prisma.offer.findUnique({
        where: { id },
        include: offerProductInclude,
      });
      if (!offer) {
        return NextResponse.json({ error: "Offer not found." }, { status: 404 });
      }
      const now = new Date();
      const isPubliclyVisible =
        offer.isActive && offer.startDate <= now && offer.endDate >= now;
      if (!isPubliclyVisible) {
        const auth = await requireAdmin();
        if (!auth.ok) {
          return NextResponse.json(
            { error: "Offer not found or expired." },
            { status: 404 }
          );
        }
      }
      return NextResponse.json({
        success: true,
        offer: serializeOffer(offer),
      });
    }

    if (wantAll) {
      const auth = await requireAdmin();
      if (!auth.ok) {
        return NextResponse.json({ error: auth.error }, { status: auth.status });
      }
      const offers = await getAllOffers();
      return NextResponse.json({
        success: true,
        count: offers.length,
        offers,
      });
    }

    const offers = await getActiveOffers();
    return NextResponse.json(
      {
        success: true,
        count: offers.length,
        offers,
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60",
        },
      }
    );
  } catch (err) {
    return buildErrorResponse("fetch offers", err);
  }
}

// ============================================================
// POST /api/offers (ADMIN ONLY)
// Create a new promotional offer
// ============================================================
export async function POST(req) {
  try {
    const auth = await requireAdmin();
    if (!auth.ok) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    if (!prisma?.offer) {
      throw new Error(
        "Cannot read properties of undefined (reading 'offer') — run `npx prisma generate` and restart server."
      );
    }

    const parsed = await parseJsonBody(req);
    if (!parsed.ok) {
      return NextResponse.json(
        { success: false, error: parsed.error },
        { status: 400 }
      );
    }

    const body = parsed.body;
    const normalizedBody = {
      ...body,
      start_date: toIsoDateOrNull(body.start_date ?? body.startDate),
      end_date: toIsoDateOrNull(body.end_date ?? body.endDate),
    };

    const { valid, errors, data } = validateOfferPayload(normalizedBody, {
      isUpdate: false,
    });

    if (!valid) {
      return NextResponse.json(
        {
          success: false,
          error: "Validation failed.",
          details: Object.values(errors).join(" "),
          fields: errors,
        },
        { status: 400 }
      );
    }

    const startIso = data.startDate.toISOString();
    const endIso = data.endDate.toISOString();

    // Verify linked product exists
    let linkedProduct = null;
    if (data.productId) {
      linkedProduct = await prisma.product.findUnique({
        where: { id: data.productId },
        select: { id: true, slug: true, name: true },
      });
      if (!linkedProduct) {
        return NextResponse.json(
          {
            success: false,
            error: "Selected product not found.",
            fields: { product_id: "Please select a valid product from the catalog." },
          },
          { status: 400 }
        );
      }
    }

    const created = await prisma.offer.create({
      data: {
        title: data.title,
        description: data.description || null,
        discountType: data.discountType,
        discountValue: Number(data.discountValue.toFixed(2)),
        bannerImageUrl: data.bannerImageUrl || null,
        productId: data.productId || null,
        startDate: new Date(startIso),
        endDate: new Date(endIso),
        isActive: data.isActive !== undefined ? data.isActive : true,
      },
      include: offerProductInclude,
    });

    refreshOfferCaches(created.product?.slug || linkedProduct?.slug || null);

    return NextResponse.json(
      {
        success: true,
        message: "Offer created successfully.",
        offer: serializeOffer(created),
      },
      { status: 201 }
    );
  } catch (err) {
    return buildErrorResponse("create offer", err);
  }
}

// ============================================================
// PUT /api/offers (ADMIN ONLY)
// Update an existing offer (or quick toggle is_active)
// ============================================================
export async function PUT(req) {
  try {
    const auth = await requireAdmin();
    if (!auth.ok) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    if (!prisma?.offer) {
      throw new Error(
        "Cannot read properties of undefined (reading 'offer') — run `npx prisma generate` and restart server."
      );
    }

    const parsed = await parseJsonBody(req);
    if (!parsed.ok) {
      return NextResponse.json(
        { success: false, error: parsed.error },
        { status: 400 }
      );
    }

    const body = parsed.body;
    const { id } = body;

    if (!id || typeof id !== "string") {
      return NextResponse.json(
        { success: false, error: "Offer ID is required." },
        { status: 400 }
      );
    }

    const existing = await prisma.offer.findUnique({
      where: { id },
      include: { product: { select: { id: true, slug: true } } },
    });
    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Offer not found." },
        { status: 404 }
      );
    }

    const normalizedBody = { ...body };
    if (body.start_date !== undefined || body.startDate !== undefined) {
      normalizedBody.start_date = toIsoDateOrNull(
        body.start_date ?? body.startDate
      );
    }
    if (body.end_date !== undefined || body.endDate !== undefined) {
      normalizedBody.end_date = toIsoDateOrNull(body.end_date ?? body.endDate);
    }

    const { valid, errors, data } = validateOfferPayload(normalizedBody, {
      isUpdate: true,
    });

    if (!valid) {
      return NextResponse.json(
        {
          success: false,
          error: "Validation failed.",
          details: Object.values(errors).join(" "),
          fields: errors,
        },
        { status: 400 }
      );
    }

    // Cross-check final start/end dates & discount rules against existing record
    const finalDiscountType = data.discountType ?? existing.discountType;
    const finalDiscountValue =
      data.discountValue !== undefined
        ? data.discountValue
        : Number(existing.discountValue);
    const finalStart = data.startDate ?? existing.startDate;
    const finalEnd = data.endDate ?? existing.endDate;

    if (finalDiscountType === "percentage" && finalDiscountValue > 100) {
      return NextResponse.json(
        {
          success: false,
          error: "Validation failed.",
          details: "Percentage discount cannot exceed 100%.",
          fields: { discount_value: "Percentage discount cannot exceed 100%." },
        },
        { status: 400 }
      );
    }

    if (finalEnd.getTime() <= finalStart.getTime()) {
      return NextResponse.json(
        {
          success: false,
          error: "Validation failed.",
          details: "End date must be after start date.",
          fields: { end_date: "End date must be after start date." },
        },
        { status: 400 }
      );
    }

    const updateData = {};
    if (data.title !== undefined) updateData.title = data.title;
    if (data.description !== undefined)
      updateData.description = data.description || null;
    if (data.discountType !== undefined)
      updateData.discountType = data.discountType;
    if (data.discountValue !== undefined)
      updateData.discountValue = Number(data.discountValue.toFixed(2));
    if (data.bannerImageUrl !== undefined)
      updateData.bannerImageUrl = data.bannerImageUrl || null;
    if (data.productId !== undefined) {
      if (data.productId) {
        const existsProd = await prisma.product.findUnique({
          where: { id: data.productId },
          select: { id: true },
        });
        if (!existsProd) {
          return NextResponse.json(
            {
              success: false,
              error: "Selected product not found.",
              fields: { product_id: "Please select a valid product from the catalog." },
            },
            { status: 400 }
          );
        }
        updateData.productId = data.productId;
      } else {
        updateData.productId = null;
      }
    }
    if (data.startDate !== undefined)
      updateData.startDate = new Date(data.startDate.toISOString());
    if (data.endDate !== undefined)
      updateData.endDate = new Date(data.endDate.toISOString());
    if (data.isActive !== undefined) updateData.isActive = data.isActive;

    const updated = await prisma.offer.update({
      where: { id },
      data: updateData,
      include: offerProductInclude,
    });

    refreshOfferCaches(updated.product?.slug || existing.product?.slug || null);

    return NextResponse.json({
      success: true,
      message: "Offer updated successfully.",
      offer: serializeOffer(updated),
    });
  } catch (err) {
    return buildErrorResponse("update offer", err);
  }
}

// ============================================================
// DELETE /api/offers?id=<id> OR JSON body { id } (ADMIN ONLY)
// ============================================================
export async function DELETE(req) {
  try {
    const auth = await requireAdmin();
    if (!auth.ok) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    if (!prisma?.offer) {
      throw new Error(
        "Cannot read properties of undefined (reading 'offer') — run `npx prisma generate` and restart server."
      );
    }

    const { searchParams } = new URL(req.url);
    let id = searchParams.get("id");

    if (!id) {
      try {
        const body = await req.json();
        id = body?.id;
      } catch {
        // ignore empty body
      }
    }

    if (!id || typeof id !== "string") {
      return NextResponse.json(
        { success: false, error: "Offer ID is required." },
        { status: 400 }
      );
    }

    const existing = await prisma.offer.findUnique({
      where: { id },
      include: { product: { select: { id: true, slug: true } } },
    });
    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Offer not found." },
        { status: 404 }
      );
    }

    await prisma.offer.delete({ where: { id } });
    refreshOfferCaches(existing.product?.slug || null);

    return NextResponse.json({
      success: true,
      message: "Offer deleted successfully.",
      deletedId: id,
    });
  } catch (err) {
    return buildErrorResponse("delete offer", err);
  }
}
