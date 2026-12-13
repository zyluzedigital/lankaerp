"use client";

import React, { useEffect, useState } from "react";
import { X, Megaphone, AlertCircle } from "lucide-react";
import { ExpenseCategory } from "@/types/erp";
import { useStore } from "@/context/StoreContext";
import { getTodayYMD } from "@/lib/format";

interface AddExpenseModalProps {
  open: boolean;
  onClose: () => void;
}

const AD_CATEGORY_OPTIONS: ExpenseCategory[] = [
  "FB Ads",
  "TikTok Ads",
  "Insta Ads",
];

const OTHER_CATEGORY_OPTIONS: ExpenseCategory[] = [
  "Packaging",
  "Courier",
  "Staff & Rent",
  "Other",
];

const QUICK_AMOUNTS = [2000, 5000, 10000, 15000];

export function AddExpenseModal({ open, onClose }: AddExpenseModalProps) {
  const { addExpense } = useStore();

  const [category, setCategory] = useState<ExpenseCategory>("FB Ads");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(getTodayYMD());
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setCategory("FB Ads");
      setAmount("");
      setDate(getTodayYMD());
      setNote("");
      setError("");
    }
  }, [open]);

  if (!open) return null;

  const numAmount = Math.max(0, Number(amount) || 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (numAmount <= 0) {
      setError("Please enter an expense amount greater than 0 LKR.");
      return;
    }

    setSaving(true);
    try {
      const created = await addExpense({
        category,
        amount: numAmount,
        date: date || getTodayYMD(),
        note,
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
      aria-labelledby="add-expense-title"
    >
      <div className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl shadow-2xl border border-slate-200 max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <Megaphone className="w-4 h-4" />
            </div>
            <div>
              <h3
                id="add-expense-title"
                className="text-base font-bold text-slate-900 leading-tight"
              >
                Log Ad Spend / Expense
              </h3>
              <p className="text-xs text-slate-500">
                Automatically deducts from Dashboard Net Profit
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

          {/* Ad Spend Categories */}
          <div>
            <span className="block text-xs font-semibold text-slate-700 mb-1.5">
              Marketing / Ad Spend
            </span>
            <div className="grid grid-cols-3 gap-2">
              {AD_CATEGORY_OPTIONS.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`py-2.5 px-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    category === cat
                      ? "bg-slate-900 text-white border-slate-900 shadow-xs"
                      : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Operating Expense Categories */}
          <div>
            <span className="block text-xs font-semibold text-slate-700 mb-1.5">
              Operating Expenses
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {OTHER_CATEGORY_OPTIONS.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`py-2 px-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                    category === cat
                      ? "bg-emerald-600 text-white border-emerald-600 shadow-xs"
                      : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Amount & Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="exp-amount"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Amount (LKR)
              </label>
              <input
                id="exp-amount"
                type="number"
                inputMode="numeric"
                min={1}
                required
                placeholder="5000"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold tabular-nums text-slate-900 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="exp-date"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Date
              </label>
              <input
                id="exp-date"
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-medium text-slate-900 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
              />
            </div>
          </div>

          {/* Quick Amount Pills */}
          <div className="flex items-center gap-1.5 flex-wrap -mt-1">
            <span className="text-[11px] font-medium text-slate-400 mr-1">
              Quick LKR:
            </span>
            {QUICK_AMOUNTS.map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => setAmount(String(val))}
                className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg border transition-colors cursor-pointer tabular-nums ${
                  Number(amount) === val
                    ? "bg-emerald-50 border-emerald-300 text-emerald-700"
                    : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                }`}
              >
                Rs. {val.toLocaleString("en-US")}
              </button>
            ))}
          </div>

          {/* Note */}
          <div>
            <label
              htmlFor="exp-note"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Campaign / Note
            </label>
            <input
              id="exp-note"
              type="text"
              placeholder="e.g. FB Conversion Campaign — Smart Watch"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
            />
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
              {saving ? "Saving..." : `Save ${category}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
