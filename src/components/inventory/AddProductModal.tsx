"use client";

import React, { useEffect, useState } from "react";
import { X, Package, AlertCircle } from "lucide-react";
import { Product } from "@/types/erp";
import { useStore } from "@/context/StoreContext";
import { formatLKR, formatPercent } from "@/lib/format";

interface AddProductModalProps {
  open: boolean;
  editingProduct: Product | null;
  onClose: () => void;
}

const CATEGORIES = [
  "Skincare",
  "Electronics",
  "Fashion",
  "Beauty",
  "Wellness",
  "Home & Living",
  "Accessories",
];

export function AddProductModal({
  open,
  editingProduct,
  onClose,
}: AddProductModalProps) {
  const { addProduct, updateProduct } = useStore();

  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [category, setCategory] = useState("Skincare");
  const [costPrice, setCostPrice] = useState("");
  const [sellingPrice, setSellingPrice] = useState("");
  const [currentStock, setCurrentStock] = useState("");
  const [lowStockThreshold, setLowStockThreshold] = useState("5");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editingProduct) {
      setName(editingProduct.name);
      setSku(editingProduct.sku);
      setCategory(editingProduct.category);
      setCostPrice(String(editingProduct.costPrice));
      setSellingPrice(String(editingProduct.sellingPrice));
      setCurrentStock(String(editingProduct.currentStock));
      setLowStockThreshold(String(editingProduct.lowStockThreshold));
    } else {
      setName("");
      setSku("");
      setCategory("Skincare");
      setCostPrice("");
      setSellingPrice("");
      setCurrentStock("10");
      setLowStockThreshold("5");
    }
    setError("");
  }, [open, editingProduct]);

  if (!open) return null;

  const numCost = Math.max(0, Number(costPrice) || 0);
  const numSell = Math.max(0, Number(sellingPrice) || 0);
  const numStock = Math.max(0, Number(currentStock) || 0);
  const unitProfit = numSell - numCost;
  const marginPct = numSell > 0 ? (unitProfit / numSell) * 100 : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Please enter a product name.");
      return;
    }
    if (numSell <= 0) {
      setError("Selling price must be greater than 0 LKR.");
      return;
    }

    setSaving(true);
    try {
      if (editingProduct) {
        await updateProduct(editingProduct.id, {
          name: name.trim(),
          sku: sku.trim() || editingProduct.sku,
          category: category.trim() || "General",
          costPrice: Math.round(numCost),
          sellingPrice: Math.round(numSell),
          currentStock: Math.round(numStock),
          lowStockThreshold: Math.max(
            1,
            Math.round(Number(lowStockThreshold) || 5)
          ),
        });
        onClose();
      } else {
        const created = await addProduct({
          name,
          sku,
          category,
          costPrice: numCost,
          sellingPrice: numSell,
          currentStock: numStock,
          lowStockThreshold: Math.max(
            1,
            Math.round(Number(lowStockThreshold) || 5)
          ),
        });
        if (created) onClose();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-[2px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-product-title"
    >
      <div className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl shadow-2xl border border-slate-200 max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Package className="w-4 h-4" />
            </div>
            <div>
              <h3
                id="add-product-title"
                className="text-base font-bold text-slate-900 leading-tight"
              >
                {editingProduct ? "Edit Product" : "Add Product"}
              </h3>
              <p className="text-xs text-slate-500">
                Set LKR cost, selling price &amp; live inventory count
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

          <div>
            <label
              htmlFor="prod-name"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Product Name
            </label>
            <input
              id="prod-name"
              type="text"
              required
              placeholder="e.g. Organic Aloe Vera Gel (200ml)"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="prod-category"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Category
              </label>
              <input
                id="prod-category"
                type="text"
                list="product-categories"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
              />
              <datalist id="product-categories">
                {CATEGORIES.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>

            <div>
              <label
                htmlFor="prod-sku"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                SKU (optional)
              </label>
              <input
                id="prod-sku"
                type="text"
                placeholder="Auto-generated"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm uppercase text-slate-900 placeholder:normal-case placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="prod-cost"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Cost Price (LKR)
              </label>
              <input
                id="prod-cost"
                type="number"
                inputMode="numeric"
                min={0}
                required
                placeholder="1500"
                value={costPrice}
                onChange={(e) => setCostPrice(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-semibold tabular-nums text-slate-900 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="prod-sell"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Selling Price (LKR)
              </label>
              <input
                id="prod-sell"
                type="number"
                inputMode="numeric"
                min={1}
                required
                placeholder="3500"
                value={sellingPrice}
                onChange={(e) => setSellingPrice(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-semibold tabular-nums text-slate-900 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="prod-stock"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Current Stock (Units)
              </label>
              <input
                id="prod-stock"
                type="number"
                inputMode="numeric"
                min={0}
                required
                value={currentStock}
                onChange={(e) => setCurrentStock(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-semibold tabular-nums text-slate-900 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="prod-threshold"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Low Stock Alert At
              </label>
              <input
                id="prod-threshold"
                type="number"
                inputMode="numeric"
                min={1}
                value={lowStockThreshold}
                onChange={(e) => setLowStockThreshold(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-semibold tabular-nums text-slate-900 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
              />
            </div>
          </div>

          {/* Live Margin Preview */}
          <div className="rounded-xl bg-slate-50 border border-slate-200/90 p-3.5 grid grid-cols-3 gap-2 text-center">
            <div>
              <p className="text-[11px] font-medium text-slate-500">
                Profit / Unit
              </p>
              <p
                className={`mt-0.5 text-sm font-bold tabular-nums ${
                  unitProfit >= 0 ? "text-emerald-700" : "text-rose-600"
                }`}
              >
                {formatLKR(unitProfit)}
              </p>
            </div>
            <div className="border-x border-slate-200">
              <p className="text-[11px] font-medium text-slate-500">Margin</p>
              <p className="mt-0.5 text-sm font-bold text-slate-900 tabular-nums">
                {formatPercent(marginPct)}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-slate-500">
                Stock Cost Value
              </p>
              <p className="mt-0.5 text-sm font-bold text-slate-900 tabular-nums">
                {formatLKR(numCost * numStock)}
              </p>
            </div>
          </div>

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
              {saving
                ? "Saving..."
                : editingProduct
                ? "Save Changes"
                : "Add to Inventory"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
