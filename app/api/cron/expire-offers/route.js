// app/api/cron/expire-offers/route.js
import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * Vercel Cron Job: /api/cron/expire-offers
 * Automatically marks expired offers (end_date < NOW()) as is_active = false.
 *
 * Protected by CRON_SECRET environment variable (Vercel automatically sends
 * `Authorization: Bearer <CRON_SECRET>` when executing scheduled crons).
 */
export async function GET(req) {
  try {
    const cronSecret = process.env.CRON_SECRET;
    if (cronSecret) {
      const authHeader = req.headers.get("authorization");
      if (authHeader !== `Bearer ${cronSecret}`) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
    }

    const now = new Date();
    const result = await prisma.offer.updateMany({
      where: {
        isActive: true,
        endDate: { lt: now },
      },
      data: {
        isActive: false,
      },
    });

    if (result.count > 0) {
      try {
        revalidateTag("offers");
        revalidatePath("/");
        revalidatePath("/offers");
      } catch (err) {
        console.warn("Cron cache revalidation warning:", err?.message || err);
      }
    }

    return NextResponse.json({
      success: true,
      expiredCount: result.count,
      checkedAt: now.toISOString(),
    });
  } catch (err) {
    console.error("Cron expire-offers error:", err);
    return NextResponse.json(
      { error: "Cron job failed.", details: err?.message },
      { status: 500 }
    );
  }
}
