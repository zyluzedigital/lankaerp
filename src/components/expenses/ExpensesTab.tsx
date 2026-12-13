"use client";

import React, { useMemo, useState } from "react";
import {
  Plus,
  Megaphone,
  Receipt,
  Sparkles,
  Trash2,
  Calendar,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { calculateDashboardMetrics, isAdCategory } from "@/lib/metrics";
import { formatFullDate, formatLKR, formatPercent } from "@/lib/format";
import { ExpenseCategoryBadge } from "@/components/ui/Badges";

interface ExpensesTabProps {
  onOpenAddExpense: () => void;
}

type ExpenseFilter = "All" | "Ads" | "Other";

export function ExpensesTab({ onOpenAddExpense }: ExpensesTabProps) {
  const { orders, expenses, deleteExpense } = useStore();
  const [filter, setFilter] = useState<ExpenseFilter>("All");

  const metrics = useMemo(
    () => calculateDashboardMetrics(orders, expenses),
    [orders, expenses]
  );

  const channelBreakdown = useMemo(() => {
    const totals = {
      "FB Ads": 0,
      "TikTok Ads": 0,
      "Insta Ads": 0,
      Other: 0,
    };

    for (const exp of expenses) {
      if (exp.category === "FB Ads") totals["FB Ads"] += exp.amount;
      else if (exp.category === "TikTok Ads") totals["TikTok Ads"] += exp.amount;
      else if (exp.category === "Insta Ads") totals["Insta Ads"] += exp.amount;
      else totals.Other += exp.amount;
    }

    return [
      { label: "FB Ads", amount: totals["FB Ads"], barColor: "bg-blue-500" },
      {
        label: "TikTok Ads",
        amount: totals["TikTok Ads"],
        barColor: "bg-slate-800",
      },
      {
        label: "Insta Ads",
        amount: totals["Insta Ads"],
        barColor: "bg-fuchsia-500",
      },
      {
        label: "Operating & Misc",
        amount: totals.Other,
        barColor: "bg-amber-500",
      },
    ];
  }, [expenses]);

  const filteredExpenses = useMemo(() => {
    const sorted = [...expenses].sort((a, b) => b.date.localeCompare(a.date));
    if (filter === "Ads") return sorted.filter((e) => isAdCategory(e.category));
    if (filter === "Other")
      return sorted.filter((e) => !isAdCategory(e.category));
    return sorted;
  }, [expenses, filter]);

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Desktop Header */}
      <div className="hidden md:flex items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Marketing &amp; Expenses
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Log daily Facebook, TikTok &amp; Instagram ad spend plus packaging costs for true LKR net profit.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenAddExpense}
          className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm px-4 py-2.5 rounded-xl shadow-sm shadow-emerald-600/20 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          Log Expense / Ad Spend
        </button>
      </div>

      {/* Summary KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 sm:p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Total Ad Spend
            </span>
            <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <Megaphone className="w-4 h-4" />
            </div>
          </div>
          <p className="mt-2.5 text-lg sm:text-2xl font-bold text-slate-900 tabular-nums truncate">
            {formatLKR(metrics.totalAdSpend)}
          </p>
          <p className="mt-1 text-[11px] sm:text-xs text-slate-500">
            {metrics.totalExpenses > 0
              ? `${formatPercent(
                  (metrics.totalAdSpend / metrics.totalExpenses) * 100
                )} of total spend`
              : "FB, TikTok & Insta"}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 sm:p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Other Expenses
            </span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Receipt className="w-4 h-4" />
            </div>
          </div>
          <p className="mt-2.5 text-lg sm:text-2xl font-bold text-slate-900 tabular-nums truncate">
            {formatLKR(metrics.totalOtherExpenses)}
          </p>
          <p className="mt-1 text-[11px] sm:text-xs text-slate-500">
            Packaging, courier &amp; ops
          </p>
        </div>

        <div className="col-span-2 lg:col-span-1 bg-white rounded-2xl border border-slate-200/80 p-3.5 sm:p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Blended ROAS
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
          </div>
          <p className="mt-2.5 text-lg sm:text-2xl font-bold text-emerald-700 tabular-nums">
            {metrics.roas.toFixed(2)}x
          </p>
          <p className="mt-1 text-[11px] sm:text-xs text-slate-500">
            Delivered revenue per Rs. 1 ad spend
          </p>
        </div>
      </div>

      {/* Spend Breakdown Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-slate-900">
            Spend Breakdown by Channel
          </h3>
          <span className="text-xs font-bold text-slate-700 tabular-nums">
            Total: {formatLKR(metrics.totalExpenses)}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {channelBreakdown.map((item) => {
            const pct =
              metrics.totalExpenses > 0
                ? (item.amount / metrics.totalExpenses) * 100
                : 0;
            return (
              <div
                key={item.label}
                className="rounded-xl bg-slate-50 border border-slate-100 p-3"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700">
                    {item.label}
                  </span>
                  <span className="text-slate-400 font-medium tabular-nums">
                    {formatPercent(pct)}
                  </span>
                </div>
                <p className="mt-1 text-sm font-bold text-slate-900 tabular-nums">
                  {formatLKR(item.amount)}
                </p>
                <div className="mt-2 h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${item.barColor}`}
                    style={{ width: `${Math.min(100, Math.max(pct, 0))}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Expense Ledger */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2.5">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Expense &amp; Ad Spend Ledger
            </h3>
            <p className="text-xs text-slate-500">
              Showing {filteredExpenses.length}{" "}
              {filteredExpenses.length === 1 ? "entry" : "entries"}
            </p>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
            {(
              [
                { id: "All", label: "All" },
                { id: "Ads", label: "Ad Spend" },
                { id: "Other", label: "Other" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  filter === tab.id
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {filteredExpenses.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-semibold text-slate-700">
              No expenses logged yet
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Log your daily FB or TikTok ad spend to see true Net Profit.
            </p>
            <button
              type="button"
              onClick={onOpenAddExpense}
              className="mt-4 inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-4 py-2.5 rounded-xl cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Log Expense
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredExpenses.map((exp) => (
              <div
                key={exp.id}
                className="px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <ExpenseCategoryBadge category={exp.category} />
                    <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 font-medium">
                      <Calendar className="w-3 h-3" />
                      {formatFullDate(exp.date)}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-slate-900 truncate">
                    {exp.note}
                  </p>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <span className="text-sm sm:text-base font-bold text-rose-600 tabular-nums">
                    −{formatLKR(exp.amount)}
                  </span>
                  <button
                    type="button"
                    onClick={() => deleteExpense(exp.id)}
                    className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                    aria-label={`Delete ${exp.note}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
