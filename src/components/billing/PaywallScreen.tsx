"use client";

import React, { useState } from "react";
import {
  Lock,
  Landmark,
  Copy,
  Check,
  MessageCircle,
  RefreshCw,
  LogOut,
  CheckCircle2,
  TrendingUp,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import {
  BILLING_CONFIG,
  buildUpgradeWhatsAppUrl,
  formatDateTimeLK,
} from "@/lib/billing";
import { formatLKR } from "@/lib/format";

const PRO_FEATURES = [
  "Unlimited COD Sales & Order Tracking",
  "Automatic Stock Deduction & Restock Alerts",
  "True LKR Net Profit & Daily Ad Spend Analytics",
  "1-Click Koombiyo, PromptXP & Domex CSV Export",
];

export function PaywallScreen() {
  const { user, profile, refreshProfile, signOut } = useAuth();
  const [copied, setCopied] = useState(false);
  const [checking, setChecking] = useState(false);
  const [statusNotice, setStatusNotice] = useState("");

  const userEmail = user?.email ?? profile?.email ?? "";
  const whatsappUrl = buildUpgradeWhatsAppUrl(userEmail);

  const handleCopyAccount = async () => {
    try {
      await navigator.clipboard.writeText(
        BILLING_CONFIG.accountNumber.replace(/\s+/g, "")
      );
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard API fallback ignored
    }
  };

  const handleCheckStatus = async () => {
    setChecking(true);
    setStatusNotice("");
    try {
      const latest = await refreshProfile();
      if (latest && latest.planStatus !== "active") {
        setStatusNotice(
          "Your account is still awaiting activation. Send your receipt on WhatsApp and we'll activate it within minutes."
        );
      }
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-900 to-emerald-950 flex flex-col justify-center px-4 py-8">
      <div className="w-full max-w-lg mx-auto space-y-5">
        {/* Brand Top */}
        <div className="flex items-center justify-center gap-2.5 text-white">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-slate-950 shadow-lg">
            <TrendingUp className="w-5 h-5" />
          </div>
          <span className="text-lg font-bold tracking-tight">LankaERP</span>
        </div>

        {/* Paywall Card */}
        <div className="bg-white rounded-3xl shadow-2xl border border-slate-200/80 overflow-hidden">
          {/* Header Banner */}
          <div className="bg-gradient-to-r from-emerald-600 to-teal-600 px-6 py-6 text-white text-center">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider bg-white/15 px-3 py-1 rounded-full">
              <Lock className="w-3.5 h-3.5" />
              {profile?.planStatus === "expired"
                ? "Subscription Expired"
                : "24-Hour Free Trial Ended"}
            </span>
            <h1 className="mt-3 text-2xl font-bold tracking-tight">
              Upgrade to {BILLING_CONFIG.planName}
            </h1>
            <div className="mt-2 flex items-baseline justify-center gap-1">
              <span className="text-3xl font-extrabold tabular-nums">
                {formatLKR(BILLING_CONFIG.monthlyPriceLKR)}
              </span>
              <span className="text-sm font-medium text-emerald-100">
                / month
              </span>
            </div>
            {profile?.trialEndsAt && (
              <p className="mt-1.5 text-xs text-emerald-100/90">
                Trial ended: {formatDateTimeLK(profile.trialEndsAt)}
              </p>
            )}
          </div>

          <div className="p-5 sm:p-6 space-y-5">
            {/* Value List */}
            <ul className="space-y-2">
              {PRO_FEATURES.map((feat) => (
                <li
                  key={feat}
                  className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-700 font-medium"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>

            {/* Bank Transfer Card */}
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-700">
                  <Landmark className="w-4 h-4 text-emerald-600" />
                  <span>Step 1 · Bank Transfer (LKR)</span>
                </div>
                <button
                  type="button"
                  onClick={() => void handleCopyAccount()}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 hover:text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3 h-3" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      Copy Acc #
                    </>
                  )}
                </button>
              </div>

              <dl className="grid grid-cols-2 gap-y-2 gap-x-3 text-xs">
                <div>
                  <dt className="text-slate-400 font-medium">Bank</dt>
                  <dd className="font-bold text-slate-900">
                    {BILLING_CONFIG.bankName}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-400 font-medium">Branch</dt>
                  <dd className="font-bold text-slate-900">
                    {BILLING_CONFIG.branch}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-400 font-medium">Account Name</dt>
                  <dd className="font-bold text-slate-900">
                    {BILLING_CONFIG.accountName}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-400 font-medium">Account Number</dt>
                  <dd className="font-bold text-slate-900 tabular-nums">
                    {BILLING_CONFIG.accountNumber}
                  </dd>
                </div>
                <div className="col-span-2 pt-1.5 border-t border-slate-200/80">
                  <dt className="text-slate-400 font-medium">
                    Amount &amp; Reference
                  </dt>
                  <dd className="font-bold text-emerald-700 break-all">
                    {formatLKR(BILLING_CONFIG.monthlyPriceLKR)} · Ref:{" "}
                    {userEmail}
                  </dd>
                </div>
              </dl>
            </div>

            {/* WhatsApp CTA */}
            <div className="space-y-2.5">
              <p className="text-xs text-slate-500 text-center">
                <strong className="text-slate-700">Step 2:</strong> Tap below to
                send your payment slip via WhatsApp ({BILLING_CONFIG.whatsappDisplay}) for fast 30-day activation.
              </p>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] active:scale-[0.99] text-white font-bold text-sm shadow-md shadow-emerald-600/20 transition-all"
              >
                <MessageCircle className="w-5 h-5" />
                Send Receipt via WhatsApp
              </a>

              <button
                type="button"
                disabled={checking}
                onClick={() => void handleCheckStatus()}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs sm:text-sm transition-colors cursor-pointer disabled:opacity-60"
              >
                <RefreshCw
                  className={`w-4 h-4 ${checking ? "animate-spin text-emerald-600" : ""}`}
                />
                {checking
                  ? "Checking Activation..."
                  : "I've Paid — Check Account Status"}
              </button>

              {statusNotice && (
                <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 text-center">
                  {statusNotice}
                </p>
              )}
            </div>

            {/* Footer Account Row */}
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs text-slate-500">
              <span className="truncate">
                Signed in as <strong className="text-slate-700">{userEmail}</strong>
              </span>
              <button
                type="button"
                onClick={() => void signOut()}
                className="inline-flex items-center gap-1 font-semibold text-slate-600 hover:text-rose-600 shrink-0 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
