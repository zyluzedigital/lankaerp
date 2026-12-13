"use client";

import React, { useEffect, useMemo, useState } from "react";
import { X, Minus, Plus, AlertCircle, ShoppingBag } from "lucide-react";
import { OrderSource, OrderStatus } from "@/types/erp";
import { useStore } from "@/context/StoreContext";
import {
  formatLKR,
  isColomboArea,
  SRI_LANKAN_CITIES,
} from "@/lib/format";

interface AddOrderModalProps {
  open: boolean;
  onClose: () => void;
}

const SOURCES: OrderSource[] = ["FB", "Insta", "TikTok", "WhatsApp"];
const STATUSES: OrderStatus[] = ["Pending", "Delivered", "Returned"];
const DELIVERY_PRESETS = [
  { label: "Colombo", fee: 350 },
  { label: "Outstation", fee: 450 },
  { label: "Free", fee: 0 },
];

export function AddOrderModal({ open, onClose }: AddOrderModalProps) {
  const { products, addOrder } = useStore();

  const defaultProduct = products[0];

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("Colombo");
  const [productId, setProductId] = useState(defaultProduct?.id ?? "");
  const [quantity, setQuantity] = useState(1);
  const [sellingPrice, setSellingPrice] = useState(
    defaultProduct ? String(defaultProduct.sellingPrice) : ""
  );
  const [deliveryFee, setDeliveryFee] = useState("350");
  const [deliveryFeeTouched, setDeliveryFeeTouched] = useState(false);
  const [source, setSource] = useState<OrderSource>("FB");
  const [status, setStatus] = useState<OrderStatus>("Pending");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      const firstAvailable =
        products.find((p) => p.currentStock > 0) ?? products[0];
      setCustomerName("");
      setPhone("");
      setAddress("");
      setCity("Colombo");
      setProductId(firstAvailable?.id ?? "");
      setQuantity(1);
      setSellingPrice(
        firstAvailable ? String(firstAvailable.sellingPrice) : ""
      );
      setDeliveryFee("350");
      setDeliveryFeeTouched(false);
      setSource("FB");
      setStatus("Pending");
      setNotes("");
      setError("");
    }
  }, [open, products]);

  const selectedProduct = useMemo(
    () => products.find((p) => p.id === productId),
    [products, productId]
  );

  const handleProductChange = (nextId: string) => {
    setProductId(nextId);
    const prod = products.find((p) => p.id === nextId);
    if (prod) {
      setSellingPrice(String(prod.sellingPrice));
    }
    setError("");
  };

  const handleCityChange = (nextCity: string) => {
    setCity(nextCity);
    if (!deliveryFeeTouched && nextCity.trim().length >= 3) {
      setDeliveryFee(isColomboArea(nextCity) ? "350" : "450");
    }
  };

  const numericPrice = Math.max(0, Number(sellingPrice) || 0);
  const numericDelivery = Math.max(0, Number(deliveryFee) || 0);
  const itemSubtotal = numericPrice * quantity;
  const codTotal = itemSubtotal + numericDelivery;
  const estGrossProfit = selectedProduct
    ? (numericPrice - selectedProduct.costPrice) * quantity
    : 0;

  const isInsufficientStock =
    selectedProduct &&
    status !== "Returned" &&
    quantity > selectedProduct.currentStock;

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!customerName.trim()) {
      setError("Please enter the customer's name.");
      return;
    }
    if (!phone.trim()) {
      setError("Please enter a valid Sri Lankan phone number.");
      return;
    }
    if (!city.trim()) {
      setError("Please enter the delivery city.");
      return;
    }
    if (!selectedProduct) {
      setError("Please add a product in Inventory before creating an order.");
      return;
    }
    if (numericPrice <= 0) {
      setError("Selling price must be greater than 0 LKR.");
      return;
    }

    setSaving(true);
    try {
      const created = await addOrder({
        customerName,
        phone,
        address,
        city,
        productId: selectedProduct.id,
        quantity,
        sellingPrice: numericPrice,
        deliveryFee: numericDelivery,
        source,
        status,
        notes,
      });
      if (created) onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-[2px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-order-title"
    >
      <div className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl shadow-2xl border border-slate-200 max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <div>
              <h3
                id="add-order-title"
                className="text-base font-bold text-slate-900 leading-tight"
              >
                Quick Add Order
              </h3>
              <p className="text-xs text-slate-500">
                Stock auto-deducts when order is saved
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form
          onSubmit={handleSubmit}
          className="overflow-y-auto px-5 py-4 space-y-4 flex-1"
        >
          {error && (
            <div className="flex items-center gap-2 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium px-3 py-2.5 rounded-xl">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Product & Qty */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-8">
              <label
                htmlFor="order-product"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Product
              </label>
              <select
                id="order-product"
                value={productId}
                onChange={(e) => handleProductChange(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-900 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
              >
                {products.length === 0 ? (
                  <option value="">No products in inventory</option>
                ) : (
                  products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.currentStock} left · {formatLKR(p.sellingPrice)})
                    </option>
                  ))
                )}
              </select>
            </div>

            <div className="sm:col-span-4">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Quantity
              </label>
              <div className="flex items-center justify-between rounded-xl border border-slate-300 bg-slate-50 px-1.5 py-1">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-100 active:scale-95 transition-all cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="text-sm font-bold text-slate-900 tabular-nums px-2">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-100 active:scale-95 transition-all cursor-pointer"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {isInsufficientStock && selectedProduct && (
            <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-800 text-xs font-medium px-3 py-2 rounded-xl">
              <AlertCircle className="w-4 h-4 shrink-0 text-amber-600" />
              <span>
                Only {selectedProduct.currentStock} in stock. Saving will clamp
                stock to 0.
              </span>
            </div>
          )}

          {/* Customer Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="order-customer"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Customer Name
              </label>
              <input
                id="order-customer"
                type="text"
                required
                placeholder="e.g. Kasun Perera"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="order-phone"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Phone (Sri Lanka)
              </label>
              <input
                id="order-phone"
                type="tel"
                inputMode="tel"
                required
                placeholder="077 123 4567"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
              />
            </div>
          </div>

          {/* Address & City */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-7">
              <label
                htmlFor="order-address"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Delivery Address (for Courier CSV)
              </label>
              <input
                id="order-address"
                type="text"
                placeholder="e.g. No. 45, High Level Rd"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
              />
            </div>

            <div className="sm:col-span-5">
              <label
                htmlFor="order-city"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                City / Town
              </label>
              <input
                id="order-city"
                type="text"
                list="sl-cities-list"
                required
                placeholder="e.g. Colombo, Kandy..."
                value={city}
                onChange={(e) => handleCityChange(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
              />
              <datalist id="sl-cities-list">
                {SRI_LANKAN_CITIES.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>
          </div>

          {/* Pricing: Selling Price + Delivery Fee */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="order-price"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Selling Price (LKR)
              </label>
              <input
                id="order-price"
                type="number"
                inputMode="numeric"
                min={0}
                required
                value={sellingPrice}
                onChange={(e) => setSellingPrice(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-semibold tabular-nums text-slate-900 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="order-delivery"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Delivery Fee (LKR)
              </label>
              <input
                id="order-delivery"
                type="number"
                inputMode="numeric"
                min={0}
                required
                value={deliveryFee}
                onChange={(e) => {
                  setDeliveryFee(e.target.value);
                  setDeliveryFeeTouched(true);
                }}
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-semibold tabular-nums text-slate-900 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
              />
            </div>
          </div>

          {/* Delivery Fee Quick Presets */}
          <div className="flex items-center gap-1.5 flex-wrap -mt-1.5">
            <span className="text-[11px] font-medium text-slate-400 mr-1">
              Courier preset:
            </span>
            {DELIVERY_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setDeliveryFee(String(preset.fee));
                  setDeliveryFeeTouched(true);
                }}
                className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg border transition-colors cursor-pointer ${
                  Number(deliveryFee) === preset.fee
                    ? "bg-emerald-50 border-emerald-300 text-emerald-700"
                    : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                }`}
              >
                {preset.label} ({preset.fee === 0 ? "Free" : `Rs. ${preset.fee}`})
              </button>
            ))}
          </div>

          {/* Order Source */}
          <div>
            <span className="block text-xs font-semibold text-slate-700 mb-1.5">
              Order Source
            </span>
            <div className="grid grid-cols-4 gap-2">
              {SOURCES.map((src) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setSource(src)}
                  className={`py-2.5 px-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    source === src
                      ? "bg-slate-900 text-white border-slate-900 shadow-xs"
                      : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  {src}
                </button>
              ))}
            </div>
          </div>

          {/* Order Status */}
          <div>
            <span className="block text-xs font-semibold text-slate-700 mb-1.5">
              Initial Status
            </span>
            <div className="grid grid-cols-3 gap-2">
              {STATUSES.map((st) => {
                const activeStyles =
                  st === "Delivered"
                    ? "bg-emerald-600 text-white border-emerald-600"
                    : st === "Pending"
                    ? "bg-amber-500 text-white border-amber-500"
                    : "bg-rose-600 text-white border-rose-600";

                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatus(st)}
                    className={`py-2.5 px-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      status === st
                        ? `${activeStyles} shadow-xs`
                        : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    {st}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Summary Preview */}
          <div className="rounded-xl bg-slate-50 border border-slate-200/90 p-3.5 space-y-1.5 text-xs">
            <div className="flex items-center justify-between text-slate-600">
              <span>COD Collection Total (incl. delivery)</span>
              <span className="text-sm font-bold text-slate-900 tabular-nums">
                {formatLKR(codTotal)}
              </span>
            </div>
            {selectedProduct && (
              <div className="flex items-center justify-between text-slate-500">
                <span>Est. Gross Profit (before ads)</span>
                <span
                  className={`font-semibold tabular-nums ${
                    estGrossProfit >= 0 ? "text-emerald-700" : "text-rose-600"
                  }`}
                >
                  {formatLKR(estGrossProfit, { signed: true })}
                </span>
              </div>
            )}
          </div>

          {/* Submit */}
          <div className="pt-1 pb-2 flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 px-4 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-[2] py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 active:scale-[0.99] text-white text-sm font-bold shadow-sm shadow-emerald-600/20 transition-all cursor-pointer"
            >
              {saving ? "Saving..." : `Save Order (${formatLKR(codTotal)})`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
