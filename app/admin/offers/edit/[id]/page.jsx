// app/admin/offers/edit/[id]/page.jsx
"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Tag } from "lucide-react";
import OfferForm from "@/components/admin/OfferForm";

export default function EditOfferPage() {
  const params = useParams();
  const id = params?.id;

  const [offer, setOffer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;
    let active = true;
    (async () => {
      try {
        const res = await fetch(`/api/offers?id=${encodeURIComponent(id)}`, {
          cache: "no-store",
        });
        const data = await res.json();
        if (!res.ok || !data.offer) {
          throw new Error(data.error || "Offer not found");
        }
        if (active) setOffer(data.offer);
      } catch (err) {
        if (active) setError(err.message || "Could not load offer.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="h-10 w-64 rounded-xl bg-obsidian-900 animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 h-[520px] rounded-2xl bg-obsidian-900/70 border border-neutral-800 animate-pulse" />
          <div className="lg:col-span-5 h-80 rounded-2xl bg-obsidian-900/70 border border-neutral-800 animate-pulse" />
        </div>
      </div>
    );
  }

  if (error || !offer) {
    return (
      <div className="max-w-lg mx-auto mt-16 rounded-2xl border border-gold/25 bg-[#0a0a0a] p-10 text-center space-y-4">
        <div className="mx-auto h-12 w-12 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400">
          <Tag size={20} />
        </div>
        <h2 className="font-serif text-xl font-bold text-ivory">
          Offer Not Found
        </h2>
        <p className="text-xs text-neutral-400">
          {error || "This promotion may have been deleted."}
        </p>
        <Link href="/admin/offers" className="btn-secondary !text-xs">
          <ArrowLeft size={14} />
          <span>Back to Offers</span>
        </Link>
      </div>
    );
  }

  return <OfferForm mode="edit" initialOffer={offer} />;
}
