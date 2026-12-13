import React from "react";
import Link from "next/link";
import { TrendingUp, ArrowLeft } from "lucide-react";

export const runtime = "edge";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 shadow-lg p-8 text-center space-y-5">
        <div className="w-12 h-12 mx-auto rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-md">
          <TrendingUp className="w-6 h-6" />
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            404 · Page Not Found
          </p>
          <h1 className="mt-1.5 text-2xl font-extrabold text-slate-900">
            We couldn&apos;t find that page
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Head back to LankaERP Home or open your seller dashboard at{" "}
            <code className="text-slate-700 font-semibold">/app</code>.
          </p>
        </div>
        <div className="flex items-center justify-center gap-2.5 pt-1">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Home
          </Link>
          <Link
            href="/app"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold transition-colors"
          >
            Open ERP App
          </Link>
        </div>
      </div>
    </div>
  );
}
