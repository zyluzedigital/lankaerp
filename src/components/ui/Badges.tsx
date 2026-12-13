"use client";

import React from "react";
import { ExpenseCategory, OrderSource, OrderStatus } from "@/types/erp";
import { CheckCircle2, Info, AlertTriangle, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";

const SOURCE_STYLES: Record<OrderSource, string> = {
  FB: "bg-blue-50 text-blue-700 border-blue-200/80",
  Insta: "bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200/80",
  TikTok: "bg-slate-900 text-white border-slate-800",
  WhatsApp: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
};

export function SourceBadge({ source }: { source: OrderSource }) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border tracking-tight ${SOURCE_STYLES[source]}`}
    >
      {source}
    </span>
  );
}

const STATUS_STYLES: Record<
  OrderStatus,
  { badge: string; dot: string }
> = {
  Pending: {
    badge: "bg-amber-50 text-amber-800 border-amber-200",
    dot: "bg-amber-500",
  },
  Delivered: {
    badge: "bg-emerald-50 text-emerald-800 border-emerald-200",
    dot: "bg-emerald-500",
  },
  Returned: {
    badge: "bg-rose-50 text-rose-800 border-rose-200",
    dot: "bg-rose-500",
  },
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  const style = STATUS_STYLES[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${style.badge}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
      {status}
    </span>
  );
}

const EXPENSE_STYLES: Record<ExpenseCategory, string> = {
  "FB Ads": "bg-blue-50 text-blue-700 border-blue-200",
  "TikTok Ads": "bg-slate-900 text-white border-slate-800",
  "Insta Ads": "bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200",
  Packaging: "bg-amber-50 text-amber-800 border-amber-200",
  Courier: "bg-cyan-50 text-cyan-800 border-cyan-200",
  "Staff & Rent": "bg-indigo-50 text-indigo-700 border-indigo-200",
  Other: "bg-slate-100 text-slate-700 border-slate-200",
};

export function ExpenseCategoryBadge({
  category,
}: {
  category: ExpenseCategory;
}) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${EXPENSE_STYLES[category]}`}
    >
      {category}
    </span>
  );
}

export function ToastStack() {
  const { toasts, dismissToast } = useStore();
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-20 md:bottom-6 right-3 left-3 md:left-auto md:right-6 z-50 flex flex-col gap-2 pointer-events-none max-w-md md:w-96 mx-auto md:mx-0">
      {toasts.map((toast) => {
        const Icon =
          toast.tone === "success"
            ? CheckCircle2
            : toast.tone === "warning"
            ? AlertTriangle
            : Info;
        const iconColor =
          toast.tone === "success"
            ? "text-emerald-400"
            : toast.tone === "warning"
            ? "text-amber-400"
            : "text-sky-400";

        return (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-center gap-2.5 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-lg border border-slate-800 text-sm font-medium"
          >
            <Icon className={`w-4 h-4 shrink-0 ${iconColor}`} />
            <span className="flex-1 leading-snug">{toast.text}</span>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="text-slate-400 hover:text-white p-0.5 rounded-md transition-colors"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
