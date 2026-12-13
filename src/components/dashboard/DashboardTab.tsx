"use client";

import React, { useMemo } from "react";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  Clock,
  RotateCcw,
  ArrowRight,
  Plus,
  MapPin,
  Sparkles,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import {
  buildMonthlyChartData,
  calculateDashboardMetrics,
} from "@/lib/metrics";
import { formatLKR, formatPercent, formatShortDate } from "@/lib/format";
import { RevenueCostChart } from "@/components/dashboard/RevenueCostChart";
import { SourceBadge, StatusBadge } from "@/components/ui/Badges";

interface DashboardTabProps {
  onNavigateOrders: () => void;
  onQuickAddOrder: () => void;
}

export function DashboardTab({
  onNavigateOrders,
  onQuickAddOrder,
}: DashboardTabProps) {
  const { orders, expenses } = useStore();

  const metrics = useMemo(
    () => calculateDashboardMetrics(orders, expenses),
    [orders, expenses]
  );

  const monthlyData = useMemo(
    () => buildMonthlyChartData(orders, expenses, 6),
    [orders, expenses]
  );

  const recentOrders = useMemo(() => orders.slice(0, 6), [orders]);

  const isProfitable = metrics.netProfit >= 0;

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Desktop Page Header */}
      <div className="hidden md:flex items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Business Dashboard
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Real-time Sri Lanka COD revenue, stock costs, ad spend &amp; true net profit in LKR.
          </p>
        </div>
        <button
          type="button"
          onClick={onQuickAddOrder}
          className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm px-4 py-2.5 rounded-xl shadow-sm shadow-emerald-600/20 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          New Order
        </button>
      </div>

      {/* KPI Cards Grid (2x2 on mobile, 4-col on desktop) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Total Revenue */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 sm:p-5 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-500">
              Total Revenue
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <p className="mt-2.5 text-lg sm:text-2xl font-bold text-slate-900 tabular-nums tracking-tight truncate">
            {formatLKR(metrics.totalRevenue)}
          </p>
          <p className="mt-1 text-[11px] sm:text-xs text-slate-500 truncate">
            {metrics.deliveredCount} delivered orders
          </p>
        </div>

        {/* Net Profit */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 sm:p-5 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-500">
              Net Profit
            </span>
            <div
              className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                isProfitable
                  ? "bg-emerald-50 text-emerald-600"
                  : "bg-rose-50 text-rose-600"
              }`}
            >
              {isProfitable ? (
                <TrendingUp className="w-4 h-4" />
              ) : (
                <TrendingDown className="w-4 h-4" />
              )}
            </div>
          </div>
          <p
            className={`mt-2.5 text-lg sm:text-2xl font-bold tabular-nums tracking-tight truncate ${
              isProfitable ? "text-emerald-700" : "text-rose-600"
            }`}
          >
            {formatLKR(metrics.netProfit)}
          </p>
          <div className="mt-1 flex items-center gap-1.5">
            <span
              className={`inline-flex items-center text-[11px] font-bold px-1.5 py-0.5 rounded-md tabular-nums ${
                isProfitable
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-rose-50 text-rose-700"
              }`}
            >
              {formatPercent(metrics.profitMargin)} margin
            </span>
          </div>
        </div>

        {/* Pending COD */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 sm:p-5 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-500">
              Pending COD
            </span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <p className="mt-2.5 text-lg sm:text-2xl font-bold text-slate-900 tabular-nums tracking-tight truncate">
            {formatLKR(metrics.pendingCod)}
          </p>
          <p className="mt-1 text-[11px] sm:text-xs text-amber-700 font-medium truncate">
            {metrics.pendingCount}{" "}
            {metrics.pendingCount === 1 ? "parcel" : "parcels"} with courier
          </p>
        </div>

        {/* Return Rate % */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 sm:p-5 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-500">
              Return Rate
            </span>
            <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
              <RotateCcw className="w-4 h-4" />
            </div>
          </div>
          <p className="mt-2.5 text-lg sm:text-2xl font-bold text-slate-900 tabular-nums tracking-tight">
            {formatPercent(metrics.returnRate)}
          </p>
          <p className="mt-1 text-[11px] sm:text-xs text-slate-500 truncate">
            {metrics.returnedCount} returned ·{" "}
            {formatLKR(metrics.returnDeliveryLoss)} loss
          </p>
        </div>
      </div>

      {/* Profit Formula Breakdown Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-600" />
            <h3 className="text-sm font-bold text-slate-900">
              True Net Profit Breakdown
            </h3>
          </div>
          <div className="flex items-center gap-3 text-xs font-medium text-slate-500">
            <span>
              ROAS:{" "}
              <strong className="text-slate-900 tabular-nums">
                {metrics.roas.toFixed(2)}x
              </strong>
            </span>
            <span className="text-slate-300">|</span>
            <span>
              Avg Order:{" "}
              <strong className="text-slate-900 tabular-nums">
                {formatLKR(metrics.avgOrderValue)}
              </strong>
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-xs">
          <div className="rounded-xl bg-emerald-50/70 border border-emerald-100 p-2.5">
            <p className="text-emerald-800/80 font-medium">Delivered Rev</p>
            <p className="mt-0.5 text-sm font-bold text-emerald-800 tabular-nums">
              {formatLKR(metrics.totalRevenue)}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-2.5">
            <p className="text-slate-500 font-medium">− Product COGS</p>
            <p className="mt-0.5 text-sm font-bold text-slate-800 tabular-nums">
              {formatLKR(metrics.totalCogs)}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-2.5">
            <p className="text-slate-500 font-medium">− Ad Spend</p>
            <p className="mt-0.5 text-sm font-bold text-rose-700 tabular-nums">
              {formatLKR(metrics.totalAdSpend)}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-2.5">
            <p className="text-slate-500 font-medium">− Other &amp; Returns</p>
            <p className="mt-0.5 text-sm font-bold text-slate-800 tabular-nums">
              {formatLKR(
                metrics.totalOtherExpenses + metrics.returnDeliveryLoss
              )}
            </p>
          </div>
          <div
            className={`col-span-2 sm:col-span-1 rounded-xl border p-2.5 ${
              isProfitable
                ? "bg-emerald-600 text-white border-emerald-600"
                : "bg-rose-600 text-white border-rose-600"
            }`}
          >
            <p className="text-white/80 font-medium">= Net Profit</p>
            <p className="mt-0.5 text-sm font-bold tabular-nums">
              {formatLKR(metrics.netProfit)}
            </p>
          </div>
        </div>
      </div>

      {/* Main Content Split: Chart + Recent Orders */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Monthly Revenue vs. Ad Spend + Cost Chart */}
        <section className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Revenue vs. Ad Spend + Cost
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Last 6 months comparison (tap bars for full LKR breakdown)
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs font-medium text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />
                Revenue
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-rose-500" />
                Ad + Cost
              </span>
            </div>
          </div>

          <RevenueCostChart data={monthlyData} />
        </section>

        {/* Recent Orders */}
        <section className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-xs flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-3.5">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Recent Orders
              </h3>
              <p className="text-xs text-slate-500">Latest COD &amp; social sales</p>
            </div>
            <button
              type="button"
              onClick={onNavigateOrders}
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800 px-2.5 py-1.5 rounded-lg hover:bg-emerald-50 transition-colors cursor-pointer"
            >
              View All
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-slate-100 flex-1">
            {recentOrders.length === 0 ? (
              <div className="py-10 text-center text-sm text-slate-400">
                No orders yet. Tap &ldquo;+ Order&rdquo; to log your first sale.
              </div>
            ) : (
              recentOrders.map((order) => {
                const lineTotal = order.sellingPrice * order.quantity;
                return (
                  <div
                    key={order.id}
                    className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-sm font-semibold text-slate-900 truncate">
                          {order.customerName}
                        </span>
                        <SourceBadge source={order.source} />
                      </div>
                      <p className="text-xs text-slate-600 truncate mt-0.5">
                        {order.quantity}× {order.productName}
                      </p>
                      <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-400">
                        <span className="inline-flex items-center gap-0.5">
                          <MapPin className="w-3 h-3" />
                          {order.city}
                        </span>
                        <span>·</span>
                        <span>{formatShortDate(order.createdAt)}</span>
                      </div>
                    </div>

                    <div className="text-right shrink-0 flex flex-col items-end gap-1">
                      <span className="text-sm font-bold text-slate-900 tabular-nums">
                        {formatLKR(lineTotal)}
                      </span>
                      <StatusBadge status={order.status} />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
