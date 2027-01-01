// app/api/offers/notify/route.js
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDiscountLabel } from "@/lib/offers";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * POST /api/offers/notify (ADMIN ONLY)
 * Broadcasts an active offer to all active Maison Charcoal users via:
 * 1) In-app Notification records (existing Prisma `notifications` table)
 * 2) Optional Web Push Notification API hook (if WEB_PUSH_API_URL is configured)
 */
export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);
    const role = session?.user?.role?.toUpperCase();
    if (!session?.user || role !== "ADMIN") {
      return NextResponse.json(
        { error: "Forbidden. Admin access required." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { offerId } = body || {};

    if (!offerId) {
      return NextResponse.json(
        { error: "offerId is required." },
        { status: 400 }
      );
    }

    const offer = await prisma.offer.findUnique({ where: { id: offerId } });
    if (!offer) {
      return NextResponse.json({ error: "Offer not found." }, { status: 404 });
    }

    const discountText = formatDiscountLabel(
      offer.discountType,
      Number(offer.discountValue)
    );
    const notifTitle = `${offer.title} — ${discountText}`;
    const notifMessage = offer.description
      ? `${offer.description} Explore exclusive offers at /offers.`
      : `Enjoy ${discountText} on Maison Charcoal luxury perfumes, pure attars & aged oud. Visit /offers before it expires!`;

    // 1. Broadcast in-app notifications to all active users
    const users = await prisma.user.findMany({
      where: { isActive: true },
      select: { id: true },
    });

    let inAppCount = 0;
    if (users.length > 0) {
      const result = await prisma.notification.createMany({
        data: users.map((u) => ({
          userId: u.id,
          title: notifTitle,
          message: notifMessage,
          isRead: false,
        })),
      });
      inAppCount = result.count;
    }

    // 2. Optional Web Push API integration (if you have an external/internal push endpoint)
    let webPushSent = false;
    const pushEndpoint = process.env.WEB_PUSH_API_URL;
    if (pushEndpoint) {
      try {
        const pushRes = await fetch(pushEndpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(process.env.WEB_PUSH_API_KEY
              ? { Authorization: `Bearer ${process.env.WEB_PUSH_API_KEY}` }
              : {}),
          },
          body: JSON.stringify({
            title: notifTitle,
            body: notifMessage,
            url: "/offers",
            icon: "/icon.png",
            image: offer.bannerImageUrl || undefined,
          }),
        });
        webPushSent = pushRes.ok;
      } catch (pushErr) {
        console.warn("Web Push hook warning:", pushErr?.message || pushErr);
      }
    }

    return NextResponse.json({
      success: true,
      message: webPushSent
        ? `Sent to ${inAppCount} patrons + Web Push triggered.`
        : `Sent in-app notification to ${inAppCount} patrons.`,
      inAppCount,
      webPushSent,
      url: "/offers",
    });
  } catch (err) {
    console.error("POST /api/offers/notify error:", err);
    return NextResponse.json(
      { error: "Failed to notify users.", details: err?.message },
      { status: 500 }
    );
  }
}
