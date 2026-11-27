// components/CheckoutPageClient.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSession } from "next-auth/react";
import {
  Truck,
  CreditCard,
  Building2,
  Smartphone,
  Upload,
  CheckCircle2,
  ArrowRight,
  Banknote,
} from "lucide-react";
import { useCart } from "@/lib/cart";
import { alertError, alertToast } from "@/lib/alerts";
import { LUXURY_BLUR_DATA_URL } from "@/lib/image-blur";

export function CheckoutPageClient() {
  const { data: session } = useSession();
  const { items, subtotal, clear, isLoaded } = useCart();

  const [formData, setFormData] = useState({
    fullName: session?.user?.name || "",
    email: session?.user?.email || "",
    phone: "",
    address: "",
    city: "Karachi",
    province: "Sindh",
    postalCode: "",
    notes: "",
  });

  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [paymentReference, setPaymentReference] = useState("");
  const [proofImage, setProofImage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState<any>(null);

  const freeShipping = subtotal >= 15000 || subtotal === 0;
  const shippingCost = freeShipping ? 0 : 350;
  const total = subtotal + shippingCost;

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleProofUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProofImage(String(reader.result || ""));
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.fullName || !formData.phone || !formData.address) {
      alertError(
        "Incomplete Delivery Information",
        "Please enter your full name, phone number, and street address to proceed."
      );
      return;
    }

    if (items.length === 0) {
      alertToast("Your bag is empty. Please select fragrances first.", "info");
      return;
    }

    if (paymentMethod === "EASYPAISA" || paymentMethod === "JAZZCASH") {
      if (!paymentReference.trim()) {
        alertError(
          "Transaction ID Required",
          `Please enter your ${
            paymentMethod === "EASYPAISA" ? "Easypaisa" : "JazzCash"
          } Transaction ID (TID) to confirm the order.`
        );
        return;
      }

      if (paymentReference.length !== 11) {
        alertError(
          "Invalid TID",
          "Transaction ID (TID) must be exactly 11 digits long. Please check your TID and try again."
        );
        return;
      }
    }

    if (paymentMethod === "BANK_TRANSFER" && (!proofImage || proofImage.trim() === "")) {
      await alertError(
        "Receipt Required",
        "Please upload your bank transfer payment receipt screenshot to confirm the order."
      );
      return;
    }

    setIsSubmitting(true);

    try {
      const orderPayload = {
        userId: (session?.user as { id?: string })?.id || "guest",
        customerName: formData.fullName,
        customerEmail: formData.email || "guest@maisoncharcoal.com",
        customerPhone: formData.phone,
        shippingAddress: {
          fullName: formData.fullName,
          phone: formData.phone,
          line1: formData.address,
          city: formData.city,
          province: formData.province,
          postalCode: formData.postalCode,
          country: "Pakistan",
        },
        items: items.map((i: any) => ({
          productId: i.id,
          name: i.name,
          price: i.price,
          quantity: i.quantity,
          size: i.size,
          image: i.image,
        })),
        subtotal,
        shippingCost,
        discount: 0,
        total,
        paymentMethod,
        paymentReference: paymentReference.trim(),
        proofImageUrl: proofImage,
        notes: formData.notes,
      };

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderPayload),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "Failed to place order.");
      }

      const createdOrder = await res.json();
      clear();
      setOrderSuccess(createdOrder);
    } catch (err: any) {
      console.error(err);
      alertError(
        "Order Placement Failed",
        err.message || "An error occurred while placing your order."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isLoaded) {
    return (
      <div className="min-h-[60vh] bg-obsidian-950 flex items-center justify-center text-gold">
        <p className="font-serif text-sm">Preparing Secure Concierge...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-obsidian-950 text-neutral-100 py-12 px-4 md:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-10 text-center">
          <span className="text-xs uppercase tracking-[0.25em] text-gold font-semibold">
            Concierge Checkout
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ivory mt-1">
            Complete Your Royal Acquisition
          </h1>
          <p className="text-xs text-neutral-400 mt-1">
            Secure, encrypted order placement with verified Pakistani payment gateways.
          </p>
        </div>

        {/* Order Success Modal */}
        {orderSuccess && (
          <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
            <div className="bg-obsidian-900 border border-gold/50 rounded-3xl p-6 sm:p-10 max-w-md w-full shadow-2xl text-center space-y-5">
              <div className="h-16 w-16 mx-auto rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center shadow-lg">
                <CheckCircle2 size={36} />
              </div>

              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-gold">
                  Acquisition Confirmed
                </span>
                <h2 className="font-serif text-2xl font-bold text-ivory mt-1">
                  Order #{orderSuccess.orderNumber}
                </h2>
                <p className="text-xs text-neutral-300 mt-2 leading-relaxed">
                  Thank you,{" "}
                  <strong className="text-white">{orderSuccess.customerName}</strong>. Your
                  luxury order has been registered and our perfume masters are packaging your flacons.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-obsidian-950/80 border border-neutral-800 text-xs text-left space-y-1.5">
                <div className="flex justify-between text-neutral-400">
                  <span>Payment Method:</span>
                  <span className="font-semibold text-gold">
                    {orderSuccess.paymentMethod === "COD"
                      ? "Cash on Delivery"
                      : orderSuccess.paymentMethod}
                  </span>
                </div>
                <div className="flex justify-between text-neutral-400">
                  <span>Total Amount:</span>
                  <span className="font-semibold text-ivory">
                    PKR {Number(orderSuccess.total).toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between text-neutral-400">
                  <span>Est. Delivery:</span>
                  <span className="font-semibold text-neutral-200">2–3 Business Days</span>
                </div>
              </div>

              <div className="flex flex-col gap-2 pt-2">
                <Link
                  href="/dashboard"
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-gold-600 to-gold text-obsidian-950 font-bold text-xs uppercase tracking-wider shadow-gold-glow text-center"
                >
                  View in My Dashboard &rarr;
                </Link>
                <Link
                  href="/"
                  className="w-full py-2.5 rounded-xl border border-neutral-700 text-neutral-300 text-xs text-center hover:text-white"
                >
                  Return to Home
                </Link>
              </div>
            </div>
          </div>
        )}

        {items.length === 0 && !orderSuccess ? (
          <div className="text-center py-20 bg-obsidian-900/40 rounded-3xl border border-neutral-800 max-w-md mx-auto p-8">
            <p className="text-sm text-neutral-300 font-serif mb-4">
              Your bag is empty. Please select perfumes before checking out.
            </p>
            <Link
              href="/shop"
              className="px-6 py-2.5 rounded-full bg-gold text-obsidian-950 font-semibold text-xs uppercase tracking-wider"
            >
              Explore Boutique
            </Link>
          </div>
        ) : (
          <form
            onSubmit={handlePlaceOrder}
            className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start"
          >
            {/* Left Column: Delivery Address & Payment Methods */}
            <div className="lg:col-span-7 space-y-8">
              <div className="p-6 sm:p-8 rounded-3xl bg-obsidian-900/80 border border-neutral-800 shadow-xl backdrop-blur-md space-y-5">
                <div className="flex items-center gap-2 border-b border-neutral-800 pb-3">
                  <Truck size={18} className="text-gold" />
                  <h2 className="font-serif text-lg font-bold text-ivory">
                    Delivery Address (Pakistan)
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block text-neutral-400 mb-1.5 font-medium">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      name="fullName"
                      required
                      value={formData.fullName}
                      onChange={handleInputChange}
                      placeholder="Enter Full Name"
                      className="w-full bg-obsidian-950 border border-neutral-700 rounded-xl px-4 py-2.5 text-xs text-ivory placeholder:text-neutral-500 focus:outline-none focus:border-gold"
                    />
                  </div>
                  <div>
                    <label className="block text-neutral-400 mb-1.5 font-medium">
                      Phone Number (WhatsApp) *
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      required
                      value={formData.phone}
                      onChange={handleInputChange}
                      placeholder="Enter Phone Number (WhatsApp) *"
                      className="w-full bg-obsidian-950 border border-neutral-700 rounded-xl px-4 py-2.5 text-xs text-ivory placeholder:text-neutral-500 focus:outline-none focus:border-gold"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-neutral-400 mb-1.5 font-medium">
                      Email Address (For Order Tracking)
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      placeholder="Enter Email Address (For Order Tracking)"
                      className="w-full bg-obsidian-950 border border-neutral-700 rounded-xl px-4 py-2.5 text-xs text-ivory placeholder:text-neutral-500 focus:outline-none focus:border-gold"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-neutral-400 mb-1.5 font-medium">
                      Complete Street Address *
                    </label>
                    <textarea
                      name="address"
                      required
                      rows={2}
                      value={formData.address}
                      onChange={handleInputChange}
                      placeholder="Enter Complete Street Address"
                      className="w-full bg-obsidian-950 border border-neutral-700 rounded-xl px-4 py-2.5 text-xs text-ivory placeholder:text-neutral-500 focus:outline-none focus:border-gold resize-none"
                    />
                  </div>

                  <div>
                    <label className="block text-neutral-400 mb-1.5 font-medium">
                      City *
                    </label>
                    <input
                      type="text"
                      name="city"
                      required
                      value={formData.city}
                      onChange={handleInputChange}
                      placeholder="Enter Your City"
                      className="w-full bg-obsidian-950 border border-neutral-700 rounded-xl px-4 py-2.5 text-xs text-ivory focus:outline-none focus:border-gold"
                    />
                  </div>

                  <div>
                    <label className="block text-neutral-400 mb-1.5 font-medium">
                      Province
                    </label>
                    <select
                      name="province"
                      value={formData.province}
                      onChange={handleInputChange}
                      className="w-full bg-obsidian-950 border border-neutral-700 rounded-xl px-4 py-2.5 text-xs text-ivory focus:outline-none focus:border-gold"
                    >
                      <option value="Sindh">Sindh</option>
                      <option value="Punjab">Punjab</option>
                      <option value="Khyber Pakhtunkhwa">Khyber Pakhtunkhwa</option>
                      <option value="Balochistan">Balochistan</option>
                      <option value="Islamabad Capital Territory">
                        Islamabad Capital Territory
                      </option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-neutral-400 mb-1.5 font-medium">
                      Delivery Special Instructions
                    </label>
                    <input
                      type="text"
                      name="notes"
                      value={formData.notes}
                      onChange={handleInputChange}
                      placeholder="e.g. Call before delivery, handle delicate glass flacon with care"
                      className="w-full bg-obsidian-950 border border-neutral-700 rounded-xl px-4 py-2.5 text-xs text-ivory placeholder:text-neutral-500 focus:outline-none focus:border-gold"
                    />
                  </div>
                </div>
              </div>

              {/* Payment Methods Section */}
              <div className="p-6 sm:p-8 rounded-3xl bg-obsidian-900/80 border border-gold/30 shadow-xl backdrop-blur-md space-y-6">
                <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
                  <div className="flex items-center gap-2">
                    <CreditCard size={18} className="text-gold" />
                    <h2 className="font-serif text-lg font-bold text-ivory">
                      Payment Method (Pakistan)
                    </h2>
                  </div>
                  <span className="text-[10px] uppercase font-bold text-gold bg-gold/15 px-2.5 py-0.5 rounded-full border border-gold/30">
                    100% Direct &amp; Verified
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    {
                      id: "COD",
                      label: "Cash on Delivery",
                      sub: "COD — Pay at Door",
                      Icon: Banknote,
                    },
                    {
                      id: "EASYPAISA",
                      label: "Easypaisa",
                      sub: "Mobile Wallet",
                      Icon: Smartphone,
                    },
                    {
                      id: "JAZZCASH",
                      label: "JazzCash",
                      sub: "Instant Transfer",
                      Icon: Smartphone,
                    },
                    {
                      id: "BANK_TRANSFER",
                      label: "Bank Transfer",
                      sub: "Slip Upload",
                      Icon: Building2,
                    },
                  ].map(({ id, label, sub, Icon }) => {
                    const active = paymentMethod === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setPaymentMethod(id)}
                        className={`text-left p-3 rounded-2xl border transition-all duration-200 flex flex-col justify-between ${
                          active
                            ? "bg-gold/15 border-gold shadow-gold-glow"
                            : "bg-obsidian-950 border-neutral-800 hover:border-neutral-700"
                        }`}
                      >
                        <div className="flex items-center justify-between w-full">
                          <Icon
                            size={18}
                            className={active ? "text-gold" : "text-neutral-400"}
                          />
                          <div
                            className={`h-4 w-4 rounded-full border flex items-center justify-center ${
                              active
                                ? "border-gold bg-gold text-obsidian-950"
                                : "border-neutral-600"
                            }`}
                          >
                            {active && (
                              <div className="h-2 w-2 rounded-full bg-obsidian-950" />
                            )}
                          </div>
                        </div>
                        <div className="mt-3">
                          <span className="font-bold text-xs text-ivory block">
                            {label}
                          </span>
                          <span className="text-[10px] text-neutral-400">{sub}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="p-4 rounded-2xl bg-obsidian-950 border border-neutral-800 text-xs space-y-3">
                  {paymentMethod === "COD" && (
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <Banknote size={16} className="text-emerald-400" />
                        <p className="font-semibold text-emerald-400">
                          Cash on Delivery Instructions
                        </p>
                      </div>
                      <ul className="text-[11px] text-neutral-300 leading-relaxed space-y-1.5 list-disc list-inside">
                        <li>Pay in cash when your order arrives.</li>
                        <li>
                          Give the delivery rider the{" "}
                          <strong className="text-gold">
                            exact amount of PKR {total.toLocaleString()}
                          </strong>
                          .
                        </li>
                        <li>
                          Advance Payment:{" "}
                          <strong className="text-emerald-400">
                            0% (No advance required)
                          </strong>
                        </li>
                        <li>
                          Delivery Charges: Karachi: PKR 120 |{" "}
                          <strong className="text-emerald-400">
                            All Pakistan (excluding Karachi): PKR 320.
                          </strong>
                        </li>
                      </ul>
                    </div>
                  )}

                  {(paymentMethod === "EASYPAISA" || paymentMethod === "JAZZCASH") && (
                    <div className="space-y-2">
                      <p className="font-semibold text-gold">
                        {paymentMethod === "EASYPAISA" ? "Easypaisa" : "JazzCash"} Payment Details:
                      </p>
                      <div className="grid grid-cols-2 gap-2 text-neutral-300">
                        <div>
                          Account Title:{" "}
                          <strong className="text-white">Maison Charcoal Perfumes</strong>
                        </div>
                        <div>
                          Account / Mobile:{" "}
                          <strong className="text-gold font-mono">03148759109</strong>
                        </div>
                      </div>
                      <p className="text-[11px] text-neutral-400 leading-relaxed">
                        Send PKR {total.toLocaleString()} to the number above, then enter your
                        11-digit Transaction ID (TID) below:
                      </p>
                      <input
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        required
                        maxLength={11}
                        value={paymentReference}
                        onChange={(e) =>
                          setPaymentReference(e.target.value.replace(/[^0-9]/g, ""))
                        }
                        placeholder={`Enter 11-digit ${
                          paymentMethod === "EASYPAISA" ? "Easypaisa" : "JazzCash"
                        } TID`}
                        className="w-full bg-obsidian-900 border border-neutral-700 rounded-xl px-3 py-2 text-xs text-ivory focus:outline-none focus:border-gold font-mono"
                      />
                    </div>
                  )}

                  {paymentMethod === "BANK_TRANSFER" && (
                    <div className="space-y-3">
                      <p className="font-semibold text-gold">
                        Official Bank Account Information:
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-neutral-300 bg-obsidian-900/60 p-3 rounded-xl border border-neutral-800">
                        <div>
                          Bank Name: <strong className="text-white">Bank Al Habib</strong>
                        </div>
                        <div>
                          Account Title:{" "}
                          <strong className="text-white">Maison Charcoal (Pvt) Ltd</strong>
                        </div>
                        <div>
                          Account Number:{" "}
                          <strong className="text-gold font-mono">03148759109</strong>
                        </div>
                        <div>
                          IBAN:{" "}
                          <strong className="text-gold font-mono text-[10px]">
                            PK78BAHL03148759109001
                          </strong>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="block text-[11px] font-semibold text-neutral-300">
                          Upload Transfer Receipt / Screenshot: *
                        </label>
                        <div className="flex items-center gap-3">
                          <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gold/15 text-gold border border-gold/40 hover:bg-gold hover:text-obsidian-950 transition-colors text-xs font-semibold">
                            <Upload size={14} />
                            <span>Choose Receipt File</span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleProofUpload}
                              required={paymentMethod === "BANK_TRANSFER"}
                              className="hidden"
                            />
                          </label>
                          {proofImage && (
                            <span className="text-[11px] text-emerald-400 flex items-center gap-1 font-medium">
                              <CheckCircle2 size={13} /> Receipt Attached
                            </span>
                          )}
                        </div>
                        {proofImage && (
                          <div className="relative h-20 w-32 rounded-lg overflow-hidden border border-gold/40 mt-2">
                            <Image
                              src={proofImage}
                              alt="Bank transfer receipt preview"
                              fill
                              sizes="128px"
                              className="object-cover"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column: Order Summary */}
            <div className="lg:col-span-5 sticky top-28 space-y-6">
              <div className="p-6 sm:p-8 rounded-3xl bg-obsidian-900/90 border border-gold/30 shadow-2xl backdrop-blur-xl space-y-6">
                <h2 className="font-serif text-lg font-bold text-ivory border-b border-neutral-800 pb-3">
                  Summary &amp; Order Items ({items.length})
                </h2>

                <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                  {items.map((item: any) => (
                    <div
                      key={item.itemKey || item.id}
                      className="flex items-center gap-3 text-xs pb-3 border-b border-neutral-800/60"
                    >
                      <div className="relative h-12 w-12 rounded-lg overflow-hidden bg-obsidian-950 shrink-0">
                        <Image
                          src={item.image || "/images/products/placeholder.jpg"}
                          alt={item.name}
                          fill
                          sizes="48px"
                          placeholder="blur"
                          blurDataURL={LUXURY_BLUR_DATA_URL}
                          className="object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-ivory truncate">{item.name}</p>
                        <p className="text-[10px] text-neutral-400">
                          Qty: {item.quantity} &bull; {item.size}
                        </p>
                      </div>
                      <span className="font-bold text-gold shrink-0">
                        PKR {(item.price * item.quantity).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="space-y-2 text-xs border-t border-neutral-800 pt-3">
                  <div className="flex justify-between text-neutral-400">
                    <span>Subtotal</span>
                    <span className="text-ivory font-semibold">
                      PKR {subtotal.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between text-neutral-400">
                    <span>VIP Express Delivery</span>
                    <span>
                      {shippingCost === 0 ? (
                        <span className="text-emerald-400 font-semibold">
                          FREE (Above 15K)
                        </span>
                      ) : (
                        `PKR ${shippingCost}`
                      )}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-neutral-800 flex justify-between text-base font-bold text-gold">
                    <span>Total Payable</span>
                    <span>PKR {total.toLocaleString()}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-4 rounded-xl bg-gradient-to-r from-gold-600 via-gold to-gold-400 text-obsidian-950 font-bold text-xs uppercase tracking-widest hover:shadow-gold-glow hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <span className="flex items-center gap-2">
                      <span className="h-4 w-4 border-2 border-obsidian-950 border-t-transparent rounded-full animate-spin" />
                      Securing Order...
                    </span>
                  ) : (
                    <>
                      <span>Place Luxury Order (PKR {total.toLocaleString()})</span>
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>

                <p className="text-[10px] text-neutral-500 text-center leading-relaxed">
                  Upon placing your order, our team will verify and process your shipment immediately.
                </p>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
