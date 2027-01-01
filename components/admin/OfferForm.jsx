// components/admin/OfferForm.jsx
"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Bell,
  Calendar,
  ImagePlus,
  Loader2,
  Package,
  Percent,
  Sparkles,
  Tag,
  Trash2,
  Upload,
} from "lucide-react";
import { alertError, alertSuccess, alertToast } from "@/lib/alerts";
import {
  calculateDiscountedPrice,
  formatDiscountLabel,
} from "@/lib/offer-utils";

function toLocalDateTimeInput(isoValue) {
  if (!isoValue) return "";
  const d = new Date(isoValue);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function getDefaultDates() {
  const start = new Date();
  const end = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  return {
    start: toLocalDateTimeInput(start.toISOString()),
    end: toLocalDateTimeInput(end.toISOString()),
  };
}

export default function OfferForm({ mode = "create", initialOffer = null }) {
  const router = useRouter();
  const fileInputRef = useRef(null);
  const defaults = getDefaultDates();

  const [form, setForm] = useState({
    title: initialOffer?.title || "",
    description: initialOffer?.description || "",
    product_id: initialOffer?.product_id || initialOffer?.product?.id || "",
    discount_type: initialOffer?.discount_type || "percentage",
    discount_value:
      initialOffer?.discount_value !== undefined
        ? String(initialOffer.discount_value)
        : "",
    banner_image_url: initialOffer?.banner_image_url || "",
    start_date: initialOffer?.start_date
      ? toLocalDateTimeInput(initialOffer.start_date)
      : defaults.start,
    end_date: initialOffer?.end_date
      ? toLocalDateTimeInput(initialOffer.end_date)
      : defaults.end,
    is_active:
      initialOffer?.is_active !== undefined ? initialOffer.is_active : true,
  });

  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [notifyOnPublish, setNotifyOnPublish] = useState(false);
  const [errors, setErrors] = useState({});
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/products?limit=200", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : { products: [] }))
      .then((data) => {
        if (!active) return;
        const list = Array.isArray(data) ? data : data.products || [];
        setProducts(list);
      })
      .catch(() => {
        if (active) setProducts([]);
      })
      .finally(() => {
        if (active) setLoadingProducts(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const selectedProduct =
    products.find((p) => p.id === form.product_id) ||
    initialOffer?.product ||
    null;

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[key];
        return copy;
      });
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.title.trim() || form.title.trim().length < 2) {
      nextErrors.title = "Offer title is required (min 2 characters).";
    }

    if (!form.product_id) {
      nextErrors.product_id = "Please select a product for this offer.";
    }

    const numericVal = Number(form.discount_value);
    if (!form.discount_value || Number.isNaN(numericVal) || numericVal <= 0) {
      nextErrors.discount_value = "Discount value must be greater than 0.";
    } else if (form.discount_type === "percentage" && numericVal > 100) {
      nextErrors.discount_value = "Percentage discount cannot exceed 100%.";
    }

    if (form.banner_image_url.trim()) {
      const val = form.banner_image_url.trim();
      if (!val.startsWith("/") && !/^https?:\/\//i.test(val)) {
        nextErrors.banner_image_url =
          "Enter a valid https:// URL or relative image path.";
      }
    }

    if (!form.start_date) {
      nextErrors.start_date = "Start date & time is required.";
    }
    if (!form.end_date) {
      nextErrors.end_date = "End date & time is required.";
    }
    if (form.start_date && form.end_date) {
      const s = new Date(form.start_date).getTime();
      const e = new Date(form.end_date).getTime();
      if (Number.isNaN(s) || Number.isNaN(e)) {
        nextErrors.end_date = "Invalid date format.";
      } else if (e <= s) {
        nextErrors.end_date = "End date must be after start date.";
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alertError("Invalid File", "Please select an image file (JPG, PNG, WebP).");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alertError("File Too Large", "Banner image must be 5MB or smaller.");
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.url) {
        throw new Error(data.error || "Upload failed");
      }
      updateField("banner_image_url", data.url);
      alertToast("Banner uploaded to Cloudinary", "success");
    } catch (err) {
      alertError(
        "Upload Failed",
        err.message || "Could not upload banner image. You can paste a URL instead."
      );
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting || uploading) return;
    if (!validate()) {
      alertToast("Please fix highlighted fields", "warning");
      return;
    }

    setSubmitting(true);
    try {
      const startObj = new Date(form.start_date);
      const endObj = new Date(form.end_date);
      if (Number.isNaN(startObj.getTime()) || Number.isNaN(endObj.getTime())) {
        throw new Error("Start date and end date must be valid timestamps.");
      }

      const payload = {
        ...(mode === "edit" && initialOffer?.id ? { id: initialOffer.id } : {}),
        title: form.title.trim(),
        description: form.description.trim(),
        product_id: form.product_id,
        discount_type: form.discount_type,
        discount_value: Number(Number(form.discount_value).toFixed(2)),
        banner_image_url: form.banner_image_url.trim(),
        start_date: startObj.toISOString(),
        end_date: endObj.toISOString(),
        is_active: Boolean(form.is_active),
      };

      const res = await fetch("/api/offers", {
        method: mode === "edit" ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const rawText = await res.text();
      let data = {};
      try {
        data = rawText ? JSON.parse(rawText) : {};
      } catch {
        data = {
          error: `Server returned HTTP ${res.status}`,
          details: rawText.slice(0, 300),
        };
      }

      if (!res.ok) {
        if (data.fields) setErrors(data.fields);
        const parts = [];
        if (data.error) parts.push(escapeHtml(data.error));
        if (data.code) parts.push(`<span class="text-gold text-xs font-mono">[${escapeHtml(data.code)}]</span>`);
        if (data.hint) {
          parts.push(
            `<div class="mt-2 p-2.5 rounded-lg bg-gold/10 border border-gold/30 text-left text-xs text-gold-200">${escapeHtml(
              data.hint
            )}</div>`
          );
        }
        if (data.details) {
          parts.push(
            `<div class="mt-2 p-2 rounded-lg bg-black/50 border border-neutral-800 text-left text-[11px] font-mono text-rose-300 break-words">${escapeHtml(
              data.details
            )}</div>`
          );
        }

        await alertError(
          `Save Failed (HTTP ${res.status})`,
          parts.join("<br/>") || "Could not save offer. Check terminal logs."
        );
        return;
      }

      if (notifyOnPublish && form.is_active && data.offer?.id) {
        try {
          const notifyRes = await fetch("/api/offers/notify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ offerId: data.offer.id }),
          });
          const notifyData = await notifyRes.json();
          if (notifyRes.ok) {
            alertToast(notifyData.message || "Users notified!", "info");
          }
        } catch {
          // non-blocking
        }
      }

      await alertSuccess(
        mode === "edit" ? "Offer Updated" : "Offer Published",
        `"${escapeHtml(payload.title)}" is now saved in the Maison Charcoal database.`
      );
      router.push("/admin/offers");
      router.refresh();
    } catch (err) {
      console.error("[OfferForm] Submit error:", err);
      alertError(
        "Save Failed",
        escapeHtml(err?.message || "Unexpected error while saving offer.")
      );
    } finally {
      setSubmitting(false);
    }
  };

  const previewBadge =
    Number(form.discount_value) > 0
      ? formatDiscountLabel(form.discount_type, form.discount_value)
      : form.discount_type === "flat"
      ? "Flat PKR 1,000 OFF"
      : "20% OFF";

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/offers"
            className="inline-flex items-center gap-1.5 text-xs text-gold hover:text-gold-light mb-2 transition-colors"
          >
            <ArrowLeft size={14} />
            <span>Back to Offers &amp; Promotions</span>
          </Link>
          <h1 className="font-serif text-2xl md:text-3xl font-bold text-ivory">
            {mode === "edit" ? "Edit Luxury Offer" : "Create New Offer"}
          </h1>
          <p className="text-xs text-neutral-400 mt-1">
            Launch time-limited promotions with live countdown timers across Maison Charcoal.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Form Column */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 rounded-2xl bg-[#0a0a0a] border border-gold/25 p-5 md:p-7 space-y-5 shadow-luxury"
        >
          {/* Title */}
          <div>
            <label
              htmlFor="offer-title"
              className="block text-xs font-semibold uppercase tracking-wider text-gold-300 mb-2"
            >
              Offer Title <span className="text-rose-400">*</span>
            </label>
            <div className="relative">
              <Tag
                size={15}
                className="absolute left-3.5 top-3.5 text-gold/70 pointer-events-none"
              />
              <input
                id="offer-title"
                type="text"
                value={form.title}
                onChange={(e) => updateField("title", e.target.value)}
                placeholder="e.g., Royal Oud Winter Privilege"
                className={`input-field pl-10 ${
                  errors.title ? "!border-rose-500 focus:!ring-rose-500/40" : ""
                }`}
              />
            </div>
            {errors.title && (
              <p className="text-xs text-rose-400 mt-1.5">{errors.title}</p>
            )}
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="offer-description"
              className="block text-xs font-semibold uppercase tracking-wider text-gold-300 mb-2"
            >
              Description
            </label>
            <textarea
              id="offer-description"
              rows={3}
              value={form.description}
              onChange={(e) => updateField("description", e.target.value)}
              placeholder="Indulge in aged Cambodian oud & pure alcohol-free attars with complimentary VIP delivery..."
              className="input-field resize-none"
            />
          </div>

          {/* Select Product */}
          <div>
            <label
              htmlFor="offer-product-id"
              className="block text-xs font-semibold uppercase tracking-wider text-gold-300 mb-2"
            >
              Select Product <span className="text-rose-400">*</span>
            </label>
            <div className="relative">
              <Package
                size={15}
                className="absolute left-3.5 top-3.5 text-gold/70 pointer-events-none"
              />
              <select
                id="offer-product-id"
                value={form.product_id}
                onChange={(e) => updateField("product_id", e.target.value)}
                disabled={loadingProducts}
                className={`select-field pl-10 ${
                  errors.product_id
                    ? "!border-rose-500 focus:!ring-rose-500/40"
                    : ""
                }`}
              >
                <option value="">
                  {loadingProducts
                    ? "Loading Maison Charcoal fragrances..."
                    : "— Choose a perfume / attar product —"}
                </option>
                {products.map((prod) => (
                  <option key={prod.id} value={prod.id}>
                    {prod.name} ({prod.size || "100ml"}) — PKR{" "}
                    {Number(prod.price || 0).toLocaleString()}
                  </option>
                ))}
              </select>
            </div>
            {errors.product_id && (
              <p className="text-xs text-rose-400 mt-1.5">{errors.product_id}</p>
            )}
            {selectedProduct && Number(form.discount_value) > 0 && (() => {
              const preview = calculateDiscountedPrice(
                Number(selectedProduct.price || 0),
                {
                  discount_type: form.discount_type,
                  discount_value: Number(form.discount_value),
                }
              );
              return (
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gold/25 bg-gold/5 px-3.5 py-2 text-xs">
                  <span className="text-neutral-300">
                    Price preview for{" "}
                    <strong className="text-ivory">{selectedProduct.name}</strong>:
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="line-through text-neutral-500">
                      PKR {preview.originalPrice.toLocaleString()}
                    </span>
                    <span className="font-bold text-gold">
                      PKR {preview.discountedPrice.toLocaleString()}
                    </span>
                    {preview.savings > 0 && (
                      <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                        Save PKR {preview.savings.toLocaleString()}
                      </span>
                    )}
                  </span>
                </div>
              );
            })()}
          </div>

          {/* Discount Type & Value */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="offer-discount-type"
                className="block text-xs font-semibold uppercase tracking-wider text-gold-300 mb-2"
              >
                Discount Type <span className="text-rose-400">*</span>
              </label>
              <select
                id="offer-discount-type"
                value={form.discount_type}
                onChange={(e) => updateField("discount_type", e.target.value)}
                className="select-field"
              >
                <option value="percentage">Percentage (%)</option>
                <option value="flat">Flat PKR</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="offer-discount-value"
                className="block text-xs font-semibold uppercase tracking-wider text-gold-300 mb-2"
              >
                Discount Value{" "}
                <span className="text-neutral-500 normal-case font-normal">
                  ({form.discount_type === "percentage" ? "1–100%" : "PKR"})
                </span>{" "}
                <span className="text-rose-400">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-3 text-xs font-semibold text-gold/80 pointer-events-none">
                  {form.discount_type === "percentage" ? (
                    <Percent size={14} className="mt-0.5" />
                  ) : (
                    "PKR"
                  )}
                </span>
                <input
                  id="offer-discount-value"
                  type="number"
                  min="1"
                  max={form.discount_type === "percentage" ? "100" : undefined}
                  step="any"
                  value={form.discount_value}
                  onChange={(e) => updateField("discount_value", e.target.value)}
                  placeholder={form.discount_type === "percentage" ? "20" : "1000"}
                  className={`input-field ${
                    form.discount_type === "percentage" ? "pl-10" : "pl-12"
                  } ${
                    errors.discount_value
                      ? "!border-rose-500 focus:!ring-rose-500/40"
                      : ""
                  }`}
                />
              </div>
              {errors.discount_value && (
                <p className="text-xs text-rose-400 mt-1.5">
                  {errors.discount_value}
                </p>
              )}
            </div>
          </div>

          {/* Banner Image Upload + URL */}
          <div className="space-y-3">
            <label className="block text-xs font-semibold uppercase tracking-wider text-gold-300">
              Banner Image (Cloudinary Upload or URL)
            </label>

            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImageUpload}
                accept="image/*"
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="btn-secondary !py-2.5 !px-4 text-xs shrink-0"
              >
                {uploading ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    <span>Uploading...</span>
                  </>
                ) : (
                  <>
                    <Upload size={14} />
                    <span>Upload Image</span>
                  </>
                )}
              </button>

              <input
                type="text"
                value={form.banner_image_url}
                onChange={(e) => updateField("banner_image_url", e.target.value)}
                placeholder="https://res.cloudinary.com/... or /images/products/p1.jpg"
                className={`input-field !py-2.5 flex-1 ${
                  errors.banner_image_url ? "!border-rose-500" : ""
                }`}
              />
            </div>

            {errors.banner_image_url && (
              <p className="text-xs text-rose-400">{errors.banner_image_url}</p>
            )}

            {form.banner_image_url && (
              <div className="relative rounded-xl overflow-hidden border border-gold/25 bg-obsidian-950 h-32">
                <img
                  src={form.banner_image_url}
                  alt="Offer banner preview"
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => updateField("banner_image_url", "")}
                  className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/75 border border-rose-500/40 text-rose-300 hover:bg-rose-600 hover:text-white transition-colors"
                  title="Remove image"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            )}
          </div>

          {/* Start Date & End Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="offer-start-date"
                className="block text-xs font-semibold uppercase tracking-wider text-gold-300 mb-2"
              >
                <span className="inline-flex items-center gap-1.5">
                  <Calendar size={12} /> Start Date &amp; Time
                </span>{" "}
                <span className="text-rose-400">*</span>
              </label>
              <input
                id="offer-start-date"
                type="datetime-local"
                value={form.start_date}
                onChange={(e) => updateField("start_date", e.target.value)}
                className={`input-field [color-scheme:dark] ${
                  errors.start_date ? "!border-rose-500" : ""
                }`}
              />
              {errors.start_date && (
                <p className="text-xs text-rose-400 mt-1.5">
                  {errors.start_date}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="offer-end-date"
                className="block text-xs font-semibold uppercase tracking-wider text-gold-300 mb-2"
              >
                <span className="inline-flex items-center gap-1.5">
                  <Calendar size={12} /> End Date &amp; Time
                </span>{" "}
                <span className="text-rose-400">*</span>
              </label>
              <input
                id="offer-end-date"
                type="datetime-local"
                value={form.end_date}
                onChange={(e) => updateField("end_date", e.target.value)}
                className={`input-field [color-scheme:dark] ${
                  errors.end_date ? "!border-rose-500" : ""
                }`}
              />
              {errors.end_date && (
                <p className="text-xs text-rose-400 mt-1.5">{errors.end_date}</p>
              )}
            </div>
          </div>

          {/* Toggles */}
          <div className="pt-2 space-y-3 border-t border-neutral-800/80">
            <label className="flex items-center justify-between gap-4 p-3.5 rounded-xl bg-obsidian-900/70 border border-neutral-800 cursor-pointer hover:border-gold/30 transition-colors">
              <div>
                <p className="text-xs font-semibold text-ivory">
                  Active Status
                </p>
                <p className="text-[11px] text-neutral-400">
                  When enabled, offer shows automatically between start and end dates.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={form.is_active}
                onClick={() => updateField("is_active", !form.is_active)}
                className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border transition-colors ${
                  form.is_active
                    ? "bg-gold border-gold"
                    : "bg-neutral-800 border-neutral-700"
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-obsidian-950 shadow transition-transform mt-[1px] ${
                    form.is_active ? "translate-x-5" : "translate-x-0.5"
                  }`}
                />
              </button>
            </label>

            {mode === "create" && form.is_active && (
              <label className="flex items-center justify-between gap-4 p-3.5 rounded-xl bg-gold/5 border border-gold/25 cursor-pointer hover:border-gold/45 transition-colors">
                <div className="flex items-center gap-2.5">
                  <Bell size={16} className="text-gold shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-gold-300">
                      Notify Users on Publish
                    </p>
                    <p className="text-[11px] text-neutral-400">
                      Sends an alert with this offer &amp; /offers link to all active patrons.
                    </p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={notifyOnPublish}
                  onChange={(e) => setNotifyOnPublish(e.target.checked)}
                  className="h-4 w-4 accent-[#d4af37] rounded"
                />
              </label>
            )}
          </div>

          {/* Submit */}
          <div className="pt-3 flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={submitting || uploading}
              className="btn-primary flex-1 sm:flex-none !px-8"
            >
              {submitting ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Saving Offer...</span>
                </>
              ) : (
                <>
                  <Sparkles size={15} />
                  <span>
                    {mode === "edit" ? "Update Offer" : "Publish Offer"}
                  </span>
                </>
              )}
            </button>

            <Link
              href="/admin/offers"
              className="btn-secondary !py-3 !px-5 text-xs"
            >
              Cancel
            </Link>
          </div>
        </form>

        {/* Live Luxury Preview Column */}
        <div className="lg:col-span-5 space-y-3 lg:sticky lg:top-8">
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-widest text-gold">
            <ImagePlus size={13} />
            <span>Live Customer Preview</span>
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-gold/40 bg-[#0a0a0a] shadow-gold-card">
            {form.banner_image_url ? (
              <div className="relative h-44 w-full overflow-hidden">
                <img
                  src={form.banner_image_url}
                  alt="Preview"
                  className="w-full h-full object-cover opacity-80"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/55 to-transparent" />
              </div>
            ) : (
              <div className="h-24 w-full bg-gradient-to-r from-[#0a0a0a] via-[#1b1508] to-[#0a0a0a] border-b border-gold/15" />
            )}

            <div className="p-5 space-y-3 -mt-6 relative">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-gold-600 via-gold to-gold-400 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-obsidian-950 shadow-gold-glow">
                  <Sparkles size={11} />
                  {previewBadge}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider border ${
                    form.is_active
                      ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/30"
                      : "bg-neutral-800 text-neutral-400 border-neutral-700"
                  }`}
                >
                  {form.is_active ? "Will Publish" : "Draft / Paused"}
                </span>
              </div>

              <h3 className="font-serif text-xl font-bold text-ivory leading-snug">
                {form.title.trim() || "Royal Oud Winter Privilege"}
              </h3>

              <p className="text-xs text-neutral-300 leading-relaxed line-clamp-3">
                {form.description.trim() ||
                  "Discover Maison Charcoal's limited-time privilege on handcrafted extraits de parfum, pure alcohol-free attars, and aged Cambodian oud."}
              </p>

              <div className="grid grid-cols-4 gap-2 pt-1">
                {[
                  { val: "06", label: "Days" },
                  { val: "14", label: "Hrs" },
                  { val: "32", label: "Min" },
                  { val: "48", label: "Sec" },
                ].map((t) => (
                  <div
                    key={t.label}
                    className="rounded-lg bg-black/70 border border-gold/25 py-2 text-center"
                  >
                    <div className="font-serif text-base font-bold text-gold leading-none">
                      {t.val}
                    </div>
                    <div className="text-[9px] uppercase tracking-widest text-neutral-400 mt-1">
                      {t.label}
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-2">
                <div className="w-full py-2.5 rounded-lg bg-gradient-to-r from-gold-600 via-gold to-gold-400 text-obsidian-950 text-xs font-bold uppercase tracking-widest text-center">
                  Shop Now
                </div>
              </div>
            </div>
          </div>

          <p className="text-[11px] text-neutral-500 leading-relaxed">
            Tip: Use a wide landscape image (16:9 or 1200×500px) with dark mood
            lighting to blend seamlessly into Maison Charcoal&apos;s obsidian &amp; gold palette.
          </p>
        </div>
      </div>
    </div>
  );
}
