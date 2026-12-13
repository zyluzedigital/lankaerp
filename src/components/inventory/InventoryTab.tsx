"use client";

import React, { useMemo, useState } from "react";
import {
  Plus,
  Search,
  Package,
  AlertTriangle,
  Boxes,
  Banknote,
  Pencil,
  Trash2,
  PackagePlus,
  Check,
  X,
} from "lucide-react";
import { Product } from "@/types/erp";
import { useStore } from "@/context/StoreContext";
import { formatLKR, formatPercent } from "@/lib/format";

interface InventoryTabProps {
  onOpenAddProduct: () => void;
  onEditProduct: (product: Product) => void;
}

export function InventoryTab({
  onOpenAddProduct,
  onEditProduct,
}: InventoryTabProps) {
  const { products, restockProduct, deleteProduct } = useStore();
  const [search, setSearch] = useState("");
  const [restockId, setRestockId] = useState<string | null>(null);
  const [restockQty, setRestockQty] = useState("10");
  const [restockCost, setRestockCost] = useState("");

  const stats = useMemo(() => {
    let totalUnits = 0;
    let totalCostValue = 0;
    let lowStockCount = 0;

    for (const p of products) {
      totalUnits += p.currentStock;
      totalCostValue += p.currentStock * p.costPrice;
      if (p.currentStock <= p.lowStockThreshold) {
        lowStockCount += 1;
      }
    }

    return {
      totalSkus: products.length,
      totalUnits,
      totalCostValue,
      lowStockCount,
    };
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }, [products, search]);

  const openRestock = (product: Product) => {
    setRestockId(product.id);
    setRestockQty("10");
    setRestockCost(String(product.costPrice));
  };

  const confirmRestock = (productId: string) => {
    const qty = Number(restockQty);
    if (!qty || qty <= 0) return;
    const parsedCost = restockCost.trim() !== "" ? Number(restockCost) : undefined;
    restockProduct(
      productId,
      qty,
      Number.isFinite(parsedCost) ? parsedCost : undefined
    );
    setRestockId(null);
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Desktop Header */}
      <div className="hidden md:flex items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Inventory &amp; Purchases
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Manage LKR cost prices, margins, and stock levels. Orders auto-deduct stock live.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenAddProduct}
          className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm px-4 py-2.5 rounded-xl shadow-sm shadow-emerald-600/20 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          Add Product
        </button>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 sm:p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Products</span>
            <Package className="w-4 h-4 text-slate-400" />
          </div>
          <p className="mt-2 text-xl font-bold text-slate-900 tabular-nums">
            {stats.totalSkus}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">Active SKUs</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 sm:p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Total Units
            </span>
            <Boxes className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-xl font-bold text-slate-900 tabular-nums">
            {stats.totalUnits}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">Ready to dispatch</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 sm:p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Stock Value
            </span>
            <Banknote className="w-4 h-4 text-sky-600" />
          </div>
          <p className="mt-2 text-lg sm:text-xl font-bold text-slate-900 tabular-nums truncate">
            {formatLKR(stats.totalCostValue)}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">At purchase cost</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 sm:p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Low Stock
            </span>
            <AlertTriangle
              className={`w-4 h-4 ${
                stats.lowStockCount > 0 ? "text-rose-500" : "text-emerald-500"
              }`}
            />
          </div>
          <p
            className={`mt-2 text-xl font-bold tabular-nums ${
              stats.lowStockCount > 0 ? "text-rose-600" : "text-emerald-700"
            }`}
          >
            {stats.lowStockCount}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {stats.lowStockCount > 0 ? "Needs restocking" : "All stocked well"}
          </p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search product name, SKU, or category..."
          className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200/90 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none shadow-xs"
        />
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-10 text-center">
          <p className="text-sm font-semibold text-slate-700">
            No products found
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Add your products with Cost &amp; Selling price to track profit automatically.
          </p>
          <button
            type="button"
            onClick={onOpenAddProduct}
            className="mt-4 inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-4 py-2.5 rounded-xl cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Product
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
          {filteredProducts.map((product) => {
            const unitProfit = product.sellingPrice - product.costPrice;
            const marginPct =
              product.sellingPrice > 0
                ? (unitProfit / product.sellingPrice) * 100
                : 0;
            const isOut = product.currentStock === 0;
            const isLow =
              product.currentStock > 0 &&
              product.currentStock <= product.lowStockThreshold;
            const isRestocking = restockId === product.id;

            return (
              <article
                key={product.id}
                className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex flex-col justify-between gap-3.5"
              >
                {/* Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[11px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                        {product.sku}
                      </span>
                      <span className="text-xs text-slate-400 font-medium">
                        {product.category}
                      </span>
                    </div>
                    <h3 className="mt-1.5 text-base font-bold text-slate-900 leading-snug">
                      {product.name}
                    </h3>
                  </div>

                  {/* Stock Badge */}
                  <div
                    className={`shrink-0 px-2.5 py-1.5 rounded-xl border text-right ${
                      isOut
                        ? "bg-rose-50 border-rose-200 text-rose-700"
                        : isLow
                        ? "bg-amber-50 border-amber-200 text-amber-800"
                        : "bg-emerald-50 border-emerald-200 text-emerald-800"
                    }`}
                  >
                    <p className="text-base font-bold leading-none tabular-nums">
                      {product.currentStock}
                    </p>
                    <p className="text-[10px] font-semibold mt-0.5 uppercase tracking-wide">
                      {isOut ? "Out" : isLow ? "Low Stock" : "In Stock"}
                    </p>
                  </div>
                </div>

                {/* Pricing Metrics */}
                <div className="grid grid-cols-3 gap-2 rounded-xl bg-slate-50 border border-slate-100 p-3 text-xs">
                  <div>
                    <p className="text-slate-500 font-medium">Cost Price</p>
                    <p className="mt-0.5 font-bold text-slate-800 tabular-nums">
                      {formatLKR(product.costPrice)}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500 font-medium">Selling Price</p>
                    <p className="mt-0.5 font-bold text-slate-900 tabular-nums">
                      {formatLKR(product.sellingPrice)}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500 font-medium">Profit / Unit</p>
                    <p className="mt-0.5 font-bold text-emerald-700 tabular-nums">
                      {formatLKR(unitProfit)}{" "}
                      <span className="text-[10px] font-semibold text-emerald-600">
                        ({formatPercent(marginPct)})
                      </span>
                    </p>
                  </div>
                </div>

                {/* Inline Restock Form or Action Row */}
                {isRestocking ? (
                  <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-3 space-y-2.5">
                    <p className="text-xs font-bold text-emerald-900">
                      Log Stock Purchase / Restock
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[11px] font-semibold text-emerald-800 mb-1">
                          Add Quantity
                        </label>
                        <input
                          type="number"
                          inputMode="numeric"
                          min={1}
                          value={restockQty}
                          onChange={(e) => setRestockQty(e.target.value)}
                          className="w-full rounded-lg border border-emerald-300 bg-white px-2.5 py-1.5 text-sm font-bold tabular-nums text-slate-900 outline-none focus:ring-2 focus:ring-emerald-500/30"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-emerald-800 mb-1">
                          Unit Cost (LKR)
                        </label>
                        <input
                          type="number"
                          inputMode="numeric"
                          min={0}
                          value={restockCost}
                          onChange={(e) => setRestockCost(e.target.value)}
                          className="w-full rounded-lg border border-emerald-300 bg-white px-2.5 py-1.5 text-sm font-bold tabular-nums text-slate-900 outline-none focus:ring-2 focus:ring-emerald-500/30"
                        />
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => confirmRestock(product.id)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-2 px-3 rounded-lg cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Confirm +{restockQty || 0} Units
                      </button>
                      <button
                        type="button"
                        onClick={() => setRestockId(null)}
                        className="p-2 text-slate-500 hover:text-slate-800 bg-white border border-slate-200 rounded-lg cursor-pointer"
                        aria-label="Cancel restock"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <button
                      type="button"
                      onClick={() => openRestock(product)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold py-2.5 px-3 rounded-xl transition-colors cursor-pointer"
                    >
                      <PackagePlus className="w-3.5 h-3.5" />
                      Restock / Purchase
                    </button>
                    <button
                      type="button"
                      onClick={() => onEditProduct(product)}
                      className="inline-flex items-center justify-center gap-1 border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold py-2.5 px-3 rounded-xl transition-colors cursor-pointer"
                      aria-label={`Edit ${product.name}`}
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteProduct(product.id)}
                      className="p-2.5 border border-slate-200 hover:border-rose-200 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-xl transition-colors cursor-pointer"
                      aria-label={`Delete ${product.name}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
