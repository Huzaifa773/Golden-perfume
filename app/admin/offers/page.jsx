// app/admin/offers/page.jsx
"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import {
  Bell,
  Calendar,
  Edit,
  ExternalLink,
  Plus,
  RefreshCw,
  Sparkles,
  Tag,
  Trash2,
} from "lucide-react";
import {
  alertConfirm,
  alertError,
  alertSuccess,
  alertToast,
} from "@/lib/alerts";
import { formatDiscountLabel, getOfferStatus } from "@/lib/offer-utils";

const STATUS_STYLES = {
  active: {
    label: "Live Now",
    className:
      "bg-emerald-500/15 text-emerald-300 border-emerald-500/35",
  },
  scheduled: {
    label: "Scheduled",
    className: "bg-amber-500/15 text-amber-300 border-amber-500/35",
  },
  paused: {
    label: "Paused",
    className: "bg-neutral-800 text-neutral-300 border-neutral-700",
  },
  expired: {
    label: "Expired",
    className: "bg-rose-500/15 text-rose-300 border-rose-500/35",
  },
};

function formatDate(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("en-PK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function AdminOffersPage() {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [notifyingId, setNotifyingId] = useState(null);

  const loadOffers = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/offers?all=true", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load offers");
      setOffers(data.offers || []);
    } catch (err) {
      alertError("Load Failed", err.message || "Could not fetch offers.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOffers();
  }, []);

  const stats = useMemo(() => {
    const counts = { total: offers.length, active: 0, scheduled: 0, expired: 0 };
    for (const o of offers) {
      const s = getOfferStatus(o);
      if (s === "active") counts.active += 1;
      else if (s === "scheduled") counts.scheduled += 1;
      else if (s === "expired") counts.expired += 1;
    }
    return counts;
  }, [offers]);

  const handleToggleActive = async (offer) => {
    setBusyId(offer.id);
    const nextVal = !offer.is_active;
    try {
      const res = await fetch("/api/offers", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: offer.id, is_active: nextVal }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Update failed");
      setOffers((prev) =>
        prev.map((o) => (o.id === offer.id ? data.offer : o))
      );
      alertToast(
        nextVal ? "Offer activated" : "Offer paused",
        nextVal ? "success" : "info"
      );
    } catch (err) {
      alertError("Toggle Failed", err.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (offer) => {
    const confirmed = await alertConfirm(
      "Delete Offer?",
      `Permanently remove "${offer.title}" from Maison Charcoal?`,
      "Delete",
      "Cancel",
      "warning"
    );
    if (!confirmed) return;

    setBusyId(offer.id);
    try {
      const res = await fetch(`/api/offers?id=${encodeURIComponent(offer.id)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Delete failed");
      setOffers((prev) => prev.filter((o) => o.id !== offer.id));
      alertToast("Offer deleted", "success");
    } catch (err) {
      alertError("Delete Failed", err.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleNotifyUsers = async (offer) => {
    const confirmed = await alertConfirm(
      "Notify All Patrons?",
      `Send a notification for "${offer.title}" (${formatDiscountLabel(
        offer.discount_type,
        offer.discount_value
      )}) with link to /offers?`,
      "Send Notification",
      "Cancel",
      "question"
    );
    if (!confirmed) return;

    setNotifyingId(offer.id);
    try {
      const res = await fetch("/api/offers/notify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ offerId: offer.id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Notification failed");
      alertSuccess("Patrons Notified", data.message || "Broadcast complete.");
    } catch (err) {
      alertError("Notification Failed", err.message);
    } finally {
      setNotifyingId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="p-5 md:p-7 rounded-2xl bg-gradient-to-r from-[#0a0a0a] via-obsidian-900 to-[#0a0a0a] border border-gold/35 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-luxury">
        <div>
          <div className="flex items-center gap-2 text-gold text-[10px] md:text-xs font-bold uppercase tracking-widest mb-1">
            <Sparkles size={13} />
            <span>Promotions &amp; Privilege Manager</span>
          </div>
          <h1 className="font-serif text-2xl md:text-3xl font-bold text-ivory">
            Offers &amp; Campaigns
          </h1>
          <p className="text-xs text-neutral-400 mt-1">
            Expired offers automatically hide from customers based on start/end timestamps.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={loadOffers}
            className="btn-secondary !py-2.5 !px-3.5 text-xs"
            title="Refresh list"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            <span className="hidden sm:inline">Refresh</span>
          </button>

          <Link
            href="/offers"
            target="_blank"
            className="btn-secondary !py-2.5 !px-3.5 text-xs"
          >
            <ExternalLink size={14} />
            <span>View /offers</span>
          </Link>

          <Link
            href="/admin/offers/create"
            className="btn-primary !py-2.5 !px-5 text-xs"
          >
            <Plus size={14} />
            <span>Create Offer</span>
          </Link>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        {[
          { label: "Total Offers", value: stats.total, color: "text-ivory" },
          { label: "Live Now", value: stats.active, color: "text-emerald-400" },
          { label: "Scheduled", value: stats.scheduled, color: "text-amber-300" },
          { label: "Expired", value: stats.expired, color: "text-rose-400" },
        ].map((card) => (
          <div
            key={card.label}
            className="p-4 rounded-xl bg-[#0a0a0a] border border-neutral-800/90"
          >
            <p className="text-[10px] uppercase tracking-wider text-neutral-400">
              {card.label}
            </p>
            <p className={`font-serif text-2xl font-bold mt-1 ${card.color}`}>
              {loading ? "—" : card.value}
            </p>
          </div>
        ))}
      </div>

      {/* Content */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-24 rounded-2xl bg-obsidian-900/70 border border-neutral-800 animate-pulse"
            />
          ))}
        </div>
      ) : offers.length === 0 ? (
        <div className="rounded-2xl border border-gold/25 bg-[#0a0a0a] p-12 text-center space-y-4">
          <div className="mx-auto h-14 w-14 rounded-2xl bg-gold/10 border border-gold/30 flex items-center justify-center text-gold">
            <Tag size={24} />
          </div>
          <h3 className="font-serif text-xl font-bold text-ivory">
            No Promotional Offers Yet
          </h3>
          <p className="text-xs text-neutral-400 max-w-md mx-auto">
            Create your first luxury offer to display a countdown banner on the
            homepage and drive conversions on Maison Charcoal perfumes &amp; aged oud.
          </p>
          <Link href="/admin/offers/create" className="btn-primary !text-xs">
            <Plus size={14} />
            <span>Create First Offer</span>
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-neutral-800 bg-[#0a0a0a]">
          <table className="w-full min-w-[780px] text-left text-xs text-neutral-300">
            <thead className="bg-obsidian-950 text-neutral-400 uppercase tracking-wider text-[10px] border-b border-neutral-800">
              <tr>
                <th className="p-4">Offer</th>
                <th className="p-4">Linked Product</th>
                <th className="p-4">Discount</th>
                <th className="p-4">Schedule</th>
                <th className="p-4">Status</th>
                <th className="p-4">Active</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800/70">
              {offers.map((offer) => {
                const statusKey = getOfferStatus(offer);
                const statusMeta = STATUS_STYLES[statusKey];
                const isBusy = busyId === offer.id;
                const isNotifying = notifyingId === offer.id;

                return (
                  <tr
                    key={offer.id}
                    className="hover:bg-gold/[0.03] transition-colors"
                  >
                    <td className="p-4">
                      <div className="flex items-center gap-3 max-w-xs">
                        {offer.banner_image_url ? (
                          <img
                            src={offer.banner_image_url}
                            alt={offer.title}
                            className="h-12 w-16 rounded-lg object-cover border border-gold/25 shrink-0"
                          />
                        ) : (
                          <div className="h-12 w-16 rounded-lg bg-gold/10 border border-gold/25 flex items-center justify-center text-gold shrink-0">
                            <Tag size={16} />
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="font-serif text-sm font-semibold text-ivory truncate">
                            {offer.title}
                          </p>
                          <p className="text-[11px] text-neutral-400 line-clamp-1 mt-0.5">
                            {offer.description || "No description"}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="p-4 whitespace-nowrap">
                      {offer.product ? (
                        <Link
                          href={`/product/${offer.product.slug || offer.product.id}`}
                          target="_blank"
                          className="group/prod flex items-center gap-2.5 max-w-[200px]"
                        >
                          <img
                            src={
                              offer.product.image ||
                              "/images/products/placeholder.jpg"
                            }
                            alt={offer.product.name}
                            className="h-9 w-9 rounded-lg object-cover border border-gold/25 shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-ivory group-hover/prod:text-gold transition-colors truncate">
                              {offer.product.name}
                            </p>
                            <p className="text-[10px] text-neutral-400">
                              PKR {Number(offer.product.price || 0).toLocaleString()}
                            </p>
                          </div>
                        </Link>
                      ) : (
                        <span className="text-[11px] text-neutral-500 italic">
                          Not linked
                        </span>
                      )}
                    </td>

                    <td className="p-4 whitespace-nowrap">
                      <span className="inline-flex items-center rounded-full bg-gold/15 border border-gold/35 px-3 py-1 text-[11px] font-bold text-gold">
                        {formatDiscountLabel(
                          offer.discount_type,
                          offer.discount_value
                        )}
                      </span>
                    </td>

                    <td className="p-4 whitespace-nowrap text-[11px] text-neutral-400">
                      <div className="flex items-center gap-1.5 text-neutral-300">
                        <Calendar size={11} className="text-gold/70" />
                        <span>{formatDate(offer.start_date)}</span>
                      </div>
                      <div className="mt-1 pl-4 text-neutral-500">
                        to {formatDate(offer.end_date)}
                      </div>
                    </td>

                    <td className="p-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${statusMeta.className}`}
                      >
                        {statusMeta.label}
                      </span>
                    </td>

                    <td className="p-4">
                      <button
                        type="button"
                        role="switch"
                        disabled={isBusy}
                        aria-checked={offer.is_active}
                        onClick={() => handleToggleActive(offer)}
                        className={`relative inline-flex h-5 w-10 rounded-full border transition-colors disabled:opacity-50 ${
                          offer.is_active
                            ? "bg-gold border-gold"
                            : "bg-neutral-800 border-neutral-700"
                        }`}
                        title="Toggle active state"
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-obsidian-950 shadow transition-transform mt-[1px] ${
                            offer.is_active ? "translate-x-5" : "translate-x-0.5"
                          }`}
                        />
                      </button>
                    </td>

                    <td className="p-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleNotifyUsers(offer)}
                          disabled={isNotifying || statusKey === "expired"}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-gold/10 border border-gold/30 text-gold hover:bg-gold hover:text-obsidian-950 text-[10px] font-semibold uppercase tracking-wider transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                          title="Notify Users"
                        >
                          <Bell
                            size={12}
                            className={isNotifying ? "animate-bounce" : ""}
                          />
                          <span>Notify</span>
                        </button>

                        <Link
                          href={`/admin/offers/edit/${offer.id}`}
                          className="inline-flex p-2 rounded-lg bg-neutral-900 border border-neutral-800 hover:border-gold hover:text-gold text-neutral-300 transition-colors"
                          title="Edit Offer"
                        >
                          <Edit size={13} />
                        </Link>

                        <button
                          type="button"
                          onClick={() => handleDelete(offer)}
                          disabled={isBusy}
                          className="inline-flex p-2 rounded-lg bg-neutral-900 border border-neutral-800 hover:bg-rose-600 hover:border-rose-500 hover:text-white text-neutral-300 transition-colors disabled:opacity-50"
                          title="Delete Offer"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
