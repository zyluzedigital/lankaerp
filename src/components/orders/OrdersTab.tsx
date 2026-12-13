"use client";

import React, { useMemo, useState } from "react";
import {
  Search,
  Plus,
  Phone,
  MapPin,
  Trash2,
  MessageCircle,
  Package,
  SlidersHorizontal,
  Download,
} from "lucide-react";
import { OrderSource, OrderStatus } from "@/types/erp";
import { useStore } from "@/context/StoreContext";
import {
  formatLKR,
  formatShortDate,
  formatSLPhoneForWhatsApp,
} from "@/lib/format";
import { SourceBadge } from "@/components/ui/Badges";
import { CourierExportModal } from "@/components/orders/CourierExportModal";

interface OrdersTabProps {
  onOpenAddOrder: () => void;
}

const STATUS_FILTERS: Array<"All" | OrderStatus> = [
  "All",
  "Pending",
  "Delivered",
  "Returned",
];

const SOURCE_FILTERS: Array<"All" | OrderSource> = [
  "All",
  "FB",
  "Insta",
  "TikTok",
  "WhatsApp",
];

const ORDER_STATUSES: OrderStatus[] = ["Pending", "Delivered", "Returned"];

export function OrdersTab({ onOpenAddOrder }: OrdersTabProps) {
  const { orders, updateOrderStatus, deleteOrder } = useStore();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | OrderStatus>("All");
  const [sourceFilter, setSourceFilter] = useState<"All" | OrderSource>("All");
  const [exportModalOpen, setExportModalOpen] = useState(false);

  const counts = useMemo(() => {
    const map = { All: orders.length, Pending: 0, Delivered: 0, Returned: 0 };
    for (const o of orders) {
      map[o.status] += 1;
    }
    return map;
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== "All" && order.status !== statusFilter) return false;
      if (sourceFilter !== "All" && order.source !== sourceFilter) return false;
      if (!q) return true;
      return (
        order.customerName.toLowerCase().includes(q) ||
        order.phone.toLowerCase().includes(q) ||
        order.city.toLowerCase().includes(q) ||
        (order.address?.toLowerCase().includes(q) ?? false) ||
        order.productName.toLowerCase().includes(q) ||
        order.orderCode.toLowerCase().includes(q)
      );
    });
  }, [orders, search, statusFilter, sourceFilter]);

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Desktop Header */}
      <div className="hidden md:flex items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Sales &amp; Orders
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Track COD orders, export courier sheets, and toggle delivery status in one tap.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setExportModalOpen(true)}
            className="inline-flex items-center gap-2 bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 font-semibold text-sm px-4 py-2.5 rounded-xl shadow-xs transition-all cursor-pointer"
          >
            <Download className="w-4 h-4 text-emerald-600" />
            <span>Courier CSV Export</span>
            {counts.Pending > 0 && (
              <span className="px-1.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 tabular-nums">
                {counts.Pending}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={onOpenAddOrder}
            className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm px-4 py-2.5 rounded-xl shadow-sm shadow-emerald-600/20 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            Add New Order
          </button>
        </div>
      </div>

      {/* Mobile Courier CSV Export Banner Button */}
      <div className="md:hidden">
        <button
          type="button"
          onClick={() => setExportModalOpen(true)}
          className="w-full flex items-center justify-between gap-3 bg-white hover:bg-slate-50 active:scale-[0.99] border border-slate-200/90 rounded-2xl px-4 py-3 shadow-xs transition-all cursor-pointer"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <Download className="w-4 h-4" />
            </div>
            <div className="text-left min-w-0">
              <p className="text-sm font-bold text-slate-900 leading-tight">
                Courier CSV Export
              </p>
              <p className="text-[11px] text-slate-500 truncate">
                Koombiyo · PromptXP · Domex bulk sheet
              </p>
            </div>
          </div>
          <span className="shrink-0 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 tabular-nums">
            {counts.Pending} pending
          </span>
        </button>
      </div>

      {/* Search & Filter Controls */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 sm:p-4 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row gap-2.5">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, phone, city, or #ORD..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all"
            />
          </div>

          {/* Source Filter Dropdown */}
          <div className="relative sm:w-44">
            <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              aria-label="Filter by order source"
              value={sourceFilter}
              onChange={(e) =>
                setSourceFilter(e.target.value as "All" | OrderSource)
              }
              className="w-full pl-8 pr-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white text-sm font-medium text-slate-700 focus:border-emerald-500 outline-none"
            >
              {SOURCE_FILTERS.map((src) => (
                <option key={src} value={src}>
                  {src === "All" ? "All Channels" : `Source: ${src}`}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Status Pills */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {STATUS_FILTERS.map((st) => {
            const active = statusFilter === st;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer border ${
                  active
                    ? "bg-slate-900 text-white border-slate-900 shadow-xs"
                    : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                }`}
              >
                <span>{st}</span>
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[11px] tabular-nums ${
                    active
                      ? "bg-white/20 text-white"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {counts[st]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-10 text-center">
          <p className="text-sm font-semibold text-slate-700">
            No matching orders found
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Try clearing your search filter or log a new COD order.
          </p>
          <button
            type="button"
            onClick={onOpenAddOrder}
            className="mt-4 inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-4 py-2.5 rounded-xl cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add New Order
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
          {filteredOrders.map((order) => {
            const itemSubtotal = order.sellingPrice * order.quantity;
            const codTotal = itemSubtotal + order.deliveryFee;
            const waNumber = formatSLPhoneForWhatsApp(order.phone);

            return (
              <article
                key={order.id}
                className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs hover:border-slate-300/90 transition-colors flex flex-col justify-between gap-3.5"
              >
                {/* Top Meta Row */}
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold text-slate-400 tabular-nums">
                        {order.orderCode}
                      </span>
                      <SourceBadge source={order.source} />
                      <span className="text-[11px] text-slate-400">
                        {formatShortDate(order.createdAt)}
                      </span>
                    </div>
                    <h3 className="mt-1 text-base font-bold text-slate-900 truncate">
                      {order.customerName}
                    </h3>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <a
                      href={`tel:${order.phone.replace(/\s+/g, "")}`}
                      className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                      title={`Call ${order.phone}`}
                      aria-label={`Call ${order.customerName}`}
                    >
                      <Phone className="w-4 h-4" />
                    </a>
                    <a
                      href={`https://wa.me/${waNumber}`}
                      target="_blank"
                      rel="noreferrer"
                      className="p-2 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors"
                      title="Message on WhatsApp"
                      aria-label={`WhatsApp ${order.customerName}`}
                    >
                      <MessageCircle className="w-4 h-4" />
                    </a>
                    <button
                      type="button"
                      onClick={() => deleteOrder(order.id)}
                      className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                      title="Delete order"
                      aria-label={`Delete ${order.orderCode}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Details Block */}
                <div className="rounded-xl bg-slate-50/90 border border-slate-100 p-3 space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <Package className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="text-xs font-semibold text-slate-800 truncate">
                        {order.quantity}× {order.productName}
                      </span>
                    </div>
                    <span className="text-xs font-bold text-slate-900 tabular-nums shrink-0">
                      {formatLKR(itemSubtotal)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="inline-flex items-center gap-1 truncate">
                        <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                        {order.address ? order.address : order.city}
                      </span>
                      <span className="tabular-nums shrink-0">{order.phone}</span>
                    </div>
                    <span className="tabular-nums shrink-0">
                      + {formatLKR(order.deliveryFee)} del.
                    </span>
                  </div>

                  <div className="pt-1.5 mt-1 border-t border-slate-200/70 flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-500">COD Total</span>
                    <span className="font-bold text-slate-900 tabular-nums">
                      {formatLKR(codTotal)}
                    </span>
                  </div>
                </div>

                {/* One-Tap Status Toggle */}
                <div
                  className="grid grid-cols-3 gap-1.5 bg-slate-100/90 p-1 rounded-xl"
                  role="group"
                  aria-label={`Status for ${order.orderCode}`}
                >
                  {ORDER_STATUSES.map((st) => {
                    const isCurrent = order.status === st;
                    const activeClasses =
                      st === "Delivered"
                        ? "bg-emerald-600 text-white shadow-xs"
                        : st === "Pending"
                        ? "bg-amber-500 text-white shadow-xs"
                        : "bg-rose-600 text-white shadow-xs";

                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => updateOrderStatus(order.id, st)}
                        className={`py-2 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          isCurrent
                            ? activeClasses
                            : "text-slate-600 hover:text-slate-900 hover:bg-white/60"
                        }`}
                      >
                        {st}
                      </button>
                    );
                  })}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <CourierExportModal
        open={exportModalOpen}
        onClose={() => setExportModalOpen(false)}
      />
    </div>
  );
}
