"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  TrendingUp,
  ArrowRight,
  CheckCircle2,
  Calculator,
  Truck,
  Smartphone,
  ShieldCheck,
  ChevronDown,
  MessageCircle,
  Download,
  Wallet,
  Clock,
  RotateCcw,
  Sparkles,
  Laptop,
  Zap,
} from "lucide-react";
import { BILLING_CONFIG } from "@/lib/billing";

const WHATSAPP_SUPPORT_URL = `https://wa.me/${BILLING_CONFIG.whatsappNumber}?text=${encodeURIComponent(
  "Hi, I have a question about LankaERP."
)}`;

const PRICING_FEATURES = [
  "Unlimited COD & Social Sales Orders (FB, Insta, TikTok, WhatsApp)",
  "Automatic Inventory Deduction & Low-Stock Restock Alerts",
  "Real-Time LKR Net Profit, COGS, Ad Spend & ROAS Tracking",
  "1-Click Koombiyo, PromptXP & Domex Bulk CSV Export",
  "Mobile & PC Friendly Installable PWA with Cloud Sync",
  "Private Seller Database Protected by Row Level Security",
  "24-Hour Free Trial — No Credit Card Required to Start",
];

const FAQ_ITEMS = [
  {
    q: "How does the 24-hour free trial work?",
    a: "Click 'Start 24-Hour Free Trial' and create your seller account with just your email and password — no credit card required. You get full access to every LankaERP Pro feature for 24 hours, including a 1-click Sri Lankan sample store loader so you can test everything immediately.",
  },
  {
    q: "How do I pay for LankaERP Pro in Sri Lanka?",
    a: `No USD card or international subscription needed. Simply transfer Rs. 1,500/month via local bank transfer (${BILLING_CONFIG.bankName}) and tap the WhatsApp button to send your payment slip. Your account is activated for 30 days within minutes.`,
  },
  {
    q: "Which Sri Lankan couriers are supported for CSV Export?",
    a: "LankaERP includes built-in bulk CSV export presets formatted for Koombiyo, PromptXP, and Domex — complete with Customer Name, Address, City, normalized Sri Lankan Phone number, exact COD Amount (selling price + delivery fee), and customizable Waybill / Reference numbers.",
  },
  {
    q: "How is True LKR Net Profit calculated?",
    a: "Unlike basic order sheets that only show gross sales, LankaERP calculates Delivered Revenue minus Product COGS, daily Facebook/TikTok/Instagram ad spend, packaging & operating expenses, and courier fees lost on returned COD parcels — so you always know the exact profit going into your pocket.",
  },
  {
    q: "Can I use LankaERP on both my smartphone and laptop?",
    a: "Yes! LankaERP is built mobile-first with a thumb-friendly bottom navigation bar on phones and a full sidebar dashboard on PC. You can install it directly to your Android, iPhone, or PC home screen as a PWA, and all data syncs live in real time.",
  },
  {
    q: "Is my store's customer, stock, and profit data private?",
    a: "100% private. Every seller account is isolated at the PostgreSQL database level using Supabase Row Level Security (RLS), meaning only you can view or modify your orders, inventory, and ad spend.",
  },
];

const CHART_PREVIEW_BARS = [
  { month: "Jul", rev: 52, cost: 34 },
  { month: "Aug", rev: 64, cost: 40 },
  { month: "Sep", rev: 70, cost: 44 },
  { month: "Oct", rev: 82, cost: 49 },
  { month: "Nov", rev: 94, cost: 55 },
  { month: "Dec", rev: 88, cost: 50 },
];

export function LandingPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Sticky Top Navbar */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-sm shadow-emerald-600/20">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <span className="text-base font-extrabold tracking-tight text-slate-900 block leading-none">
                LankaERP
              </span>
              <span className="text-[10px] font-semibold text-emerald-700 tracking-wide uppercase">
                Sri Lanka · LKR
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-slate-600">
            <a
              href="#features"
              className="hover:text-emerald-700 transition-colors"
            >
              Features
            </a>
            <a
              href="#pricing"
              className="hover:text-emerald-700 transition-colors"
            >
              Pricing
            </a>
            <a href="#faq" className="hover:text-emerald-700 transition-colors">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Link
              href="/app"
              className="text-xs sm:text-sm font-semibold text-slate-700 hover:text-slate-950 px-3 py-2 rounded-xl hover:bg-slate-100 transition-colors"
            >
              Log In
            </Link>
            <Link
              href="/app?mode=signup"
              className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white text-xs sm:text-sm font-bold px-3.5 sm:px-4 py-2.5 rounded-xl shadow-sm shadow-emerald-600/20 transition-all"
            >
              <span>Start Free Trial</span>
              <ArrowRight className="w-3.5 h-3.5 hidden sm:inline" />
            </Link>
          </div>
        </div>
      </header>

      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-emerald-50/70 via-white to-slate-50 pt-10 sm:pt-16 pb-16 sm:pb-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[680px] h-[340px] rounded-full bg-emerald-300/20 blur-3xl"
        />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200/90 text-emerald-800 text-xs font-bold shadow-2xs">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <span>Sri Lanka&apos;s #1 E-Commerce ERP &amp; LKR Profit Tracker</span>
            </div>

            <h1 className="mt-5 text-3xl sm:text-5xl lg:text-[52px] font-extrabold tracking-tight text-slate-900 leading-[1.12]">
              Stop Losing Money on COD Returns &amp; Ad Spend —{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-600">
                Track Your True LKR Net Profit
              </span>
            </h1>

            <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto">
              Built for Sri Lankan Facebook, Instagram, TikTok, and WhatsApp
              sellers. Automatically deduct stock, subtract daily ad spend &amp;
              courier return losses, and export Koombiyo, PromptXP &amp; Domex
              sheets in one click.
            </p>

            <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                href="/app?mode=signup"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white font-bold text-base px-7 py-3.5 rounded-2xl shadow-lg shadow-emerald-600/25 transition-all"
              >
                <span>Start 24-Hour Free Trial</span>
                <ArrowRight className="w-4 h-4 stroke-[2.5]" />
              </Link>
              <Link
                href="/app"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 font-bold text-base px-6 py-3.5 rounded-2xl shadow-xs transition-all"
              >
                Log In to Dashboard
              </Link>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-medium text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                No credit card required
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                Koombiyo · PromptXP · Domex CSV
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                Rs. 1,500/mo after trial
              </span>
            </div>
          </div>

          {/* Hero Dashboard Visual Mockup */}
          <div className="mt-12 sm:mt-14 max-w-4xl mx-auto">
            <div className="rounded-3xl bg-slate-900 p-2 sm:p-3 shadow-2xl shadow-slate-900/20 border border-slate-800">
              <div className="rounded-2xl bg-slate-50 p-4 sm:p-6 space-y-4">
                {/* Mockup Top Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200/80">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                    <span className="text-xs sm:text-sm font-bold text-slate-900">
                      Live Store Profit Overview (LKR)
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <Zap className="w-3 h-3" />
                    Auto-Synced with Stock &amp; Ads
                  </span>
                </div>

                {/* Mockup KPI Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
                  <div className="bg-white rounded-xl border border-slate-200/80 p-3">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
                      <span>Total Revenue</span>
                      <Wallet className="w-3.5 h-3.5 text-emerald-600" />
                    </div>
                    <p className="mt-1.5 text-base sm:text-lg font-extrabold text-slate-900 tabular-nums">
                      Rs. 398,100
                    </p>
                    <p className="text-[10px] text-slate-400">18 delivered</p>
                  </div>

                  <div className="bg-white rounded-xl border border-emerald-200 p-3 ring-1 ring-emerald-500/15">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-emerald-700">
                      <span>True Net Profit</span>
                      <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
                    </div>
                    <p className="mt-1.5 text-base sm:text-lg font-extrabold text-emerald-700 tabular-nums">
                      Rs. 84,300
                    </p>
                    <p className="text-[10px] font-bold text-emerald-600">
                      21.2% net margin
                    </p>
                  </div>

                  <div className="bg-white rounded-xl border border-slate-200/80 p-3">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
                      <span>Pending COD</span>
                      <Clock className="w-3.5 h-3.5 text-amber-500" />
                    </div>
                    <p className="mt-1.5 text-base sm:text-lg font-extrabold text-slate-900 tabular-nums">
                      Rs. 23,950
                    </p>
                    <p className="text-[10px] text-amber-700 font-medium">
                      3 with courier
                    </p>
                  </div>

                  <div className="bg-white rounded-xl border border-slate-200/80 p-3">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
                      <span>Return Rate</span>
                      <RotateCcw className="w-3.5 h-3.5 text-rose-500" />
                    </div>
                    <p className="mt-1.5 text-base sm:text-lg font-extrabold text-slate-900 tabular-nums">
                      14.3%
                    </p>
                    <p className="text-[10px] text-slate-400">
                      Rs. 1,400 fee loss
                    </p>
                  </div>
                </div>

                {/* Mockup Chart + Pending COD Preview */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                  <div className="md:col-span-7 bg-white rounded-xl border border-slate-200/80 p-3.5">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-bold text-slate-800">
                        Monthly Revenue vs. Ad Spend + Cost
                      </span>
                      <div className="flex items-center gap-2.5 text-[10px] font-semibold text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <span className="w-2 h-2 rounded-xs bg-emerald-500" />
                          Revenue
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <span className="w-2 h-2 rounded-xs bg-rose-500" />
                          Ad + Cost
                        </span>
                      </div>
                    </div>

                    <div className="h-28 flex items-end justify-between gap-2 px-1">
                      {CHART_PREVIEW_BARS.map((bar) => (
                        <div
                          key={bar.month}
                          className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end"
                        >
                          <div className="w-full flex items-end justify-center gap-1 h-20">
                            <div
                              className="w-2.5 sm:w-3.5 rounded-t-md bg-emerald-500"
                              style={{ height: `${bar.rev}%` }}
                            />
                            <div
                              className="w-2.5 sm:w-3.5 rounded-t-md bg-rose-400"
                              style={{ height: `${bar.cost}%` }}
                            />
                          </div>
                          <span className="text-[10px] font-semibold text-slate-400">
                            {bar.month}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="md:col-span-5 bg-white rounded-xl border border-slate-200/80 p-3.5 flex flex-col justify-between gap-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-800">
                        Ready for Courier Pickup
                      </span>
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                        <Download className="w-3 h-3" />
                        CSV Ready
                      </span>
                    </div>

                    <div className="space-y-2 text-[11px]">
                      <div className="flex items-center justify-between rounded-lg bg-slate-50 px-2.5 py-2 border border-slate-100">
                        <div className="min-w-0">
                          <p className="font-bold text-slate-800 truncate">
                            Dilini Fernando · Nugegoda
                          </p>
                          <p className="text-[10px] text-slate-400">
                            ORD-1042 · 2× Vitamin C Serum
                          </p>
                        </div>
                        <span className="font-bold text-slate-900 tabular-nums shrink-0 ml-2">
                          Rs. 7,250
                        </span>
                      </div>
                      <div className="flex items-center justify-between rounded-lg bg-slate-50 px-2.5 py-2 border border-slate-100">
                        <div className="min-w-0">
                          <p className="font-bold text-slate-800 truncate">
                            Kasun Perera · Kandy
                          </p>
                          <p className="text-[10px] text-slate-400">
                            ORD-1041 · 1× Smart Watch S9
                          </p>
                        </div>
                        <span className="font-bold text-slate-900 tabular-nums shrink-0 ml-2">
                          Rs. 8,350
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. FEATURE HIGHLIGHTS */}
      <section id="features" className="py-16 sm:py-24 bg-white border-y border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Built for Sri Lankan Online Sellers
            </span>
            <h2 className="mt-2 text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
              Everything you need to run a profitable COD business
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-600">
              Ditch messy Excel sheets and WhatsApp notebooks. Keep orders,
              stock, ads, and courier sheets synced in one fast workspace.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Feature 1: True LKR Net Profit & ROAS */}
            <div className="rounded-3xl bg-slate-50 border border-slate-200/90 p-6 flex flex-col justify-between gap-6 hover:border-emerald-300 transition-colors">
              <div>
                <div className="w-11 h-11 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <Calculator className="w-5 h-5" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-900">
                  Real-Time LKR Net Profit &amp; ROAS Calculator
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Log daily Facebook, TikTok &amp; Instagram ad spend plus
                  packaging costs. LankaERP deducts product COGS and returned
                  COD delivery fees automatically to show your real profit.
                </p>
              </div>

              {/* Mini Visual Mockup */}
              <div className="rounded-2xl bg-white border border-slate-200/90 p-4 space-y-2 text-xs shadow-2xs tabular-nums">
                <div className="flex justify-between text-slate-600">
                  <span>Delivered Revenue</span>
                  <span className="font-bold text-slate-900">Rs. 398,100</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>− Product COGS</span>
                  <span>Rs. 188,800</span>
                </div>
                <div className="flex justify-between text-rose-600">
                  <span>− FB &amp; TikTok Ads</span>
                  <span>Rs. 107,500</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>− Packaging &amp; Return Fees</span>
                  <span>Rs. 17,500</span>
                </div>
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <span className="font-bold text-emerald-800">
                    True Net Profit (3.7x ROAS)
                  </span>
                  <span className="text-sm font-extrabold text-emerald-700">
                    Rs. 84,300
                  </span>
                </div>
              </div>
            </div>

            {/* Feature 2: 1-Click Sri Lankan Courier CSV Export */}
            <div className="rounded-3xl bg-slate-50 border border-slate-200/90 p-6 flex flex-col justify-between gap-6 hover:border-emerald-300 transition-colors">
              <div>
                <div className="w-11 h-11 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center">
                  <Truck className="w-5 h-5" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-900">
                  1-Click Sri Lankan Courier Bulk CSV Export
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Stop typing addresses twice. Select your pending COD orders,
                  pick <strong>Koombiyo</strong>, <strong>PromptXP</strong>, or{" "}
                  <strong>Domex</strong>, customize Waybill refs, and download a
                  portal-ready CSV in seconds.
                </p>
              </div>

              {/* Mini Visual Mockup */}
              <div className="rounded-2xl bg-white border border-slate-200/90 p-4 space-y-3 shadow-2xs">
                <div className="grid grid-cols-3 gap-1.5 text-center text-[11px] font-bold">
                  <span className="py-1.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-300">
                    Koombiyo ✓
                  </span>
                  <span className="py-1.5 rounded-lg bg-slate-50 text-slate-600 border border-slate-200">
                    PromptXP
                  </span>
                  <span className="py-1.5 rounded-lg bg-slate-50 text-slate-600 border border-slate-200">
                    Domex
                  </span>
                </div>
                <div className="rounded-xl bg-slate-900 text-emerald-300 font-mono text-[10px] p-3 leading-relaxed overflow-hidden">
                  <p className="text-slate-400 truncate">
                    Ref,Name,City,Phone,COD
                  </p>
                  <p className="truncate">
                    ORD-1042,Dilini,Nugegoda,0774589120,7250
                  </p>
                  <p className="truncate">
                    ORD-1041,Kasun,Kandy,0718923341,8350
                  </p>
                </div>
              </div>
            </div>

            {/* Feature 3: Mobile & PC Friendly Installable PWA */}
            <div className="rounded-3xl bg-slate-50 border border-slate-200/90 p-6 flex flex-col justify-between gap-6 hover:border-emerald-300 transition-colors">
              <div>
                <div className="w-11 h-11 rounded-2xl bg-sky-100 text-sky-700 flex items-center justify-center">
                  <Smartphone className="w-5 h-5" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-900">
                  Mobile &amp; PC Friendly (Installable PWA)
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Add orders straight from WhatsApp on your smartphone with a
                  clean bottom navigation bar, or pack bulk orders on your
                  laptop. Install directly to your Home Screen like a native app.
                </p>
              </div>

              {/* Mini Visual Mockup */}
              <div className="rounded-2xl bg-white border border-slate-200/90 p-4 space-y-2.5 shadow-2xs">
                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-2 text-xs font-bold text-slate-800">
                    <Smartphone className="w-4 h-4 text-emerald-600" />
                    <span>Android &amp; iOS Ready</span>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                    PWA
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-2 text-xs font-bold text-slate-800">
                    <Laptop className="w-4 h-4 text-sky-600" />
                    <span>Desktop Sidebar View</span>
                  </div>
                  <span className="text-[10px] font-semibold text-slate-400">
                    Instant Sync
                  </span>
                </div>
                <div className="pt-2 border-t border-slate-100 flex items-center gap-2 text-[11px] font-semibold text-slate-600">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Private seller data isolated via Postgres RLS</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. SIMPLE PRICING SECTION */}
      <section id="pricing" className="py-16 sm:py-24 bg-slate-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Simple, Transparent LKR Pricing
            </span>
            <h2 className="mt-2 text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
              One plan. Everything included.
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-600">
              No hidden commissions per order, no USD credit card headaches.
              Start free for 24 hours and upgrade via local bank transfer.
            </p>
          </div>

          <div className="mt-10 max-w-lg mx-auto">
            <div className="relative rounded-3xl bg-white border-2 border-emerald-500 shadow-xl shadow-emerald-600/10 overflow-hidden">
              <div className="bg-gradient-to-r from-emerald-600 to-teal-600 px-6 py-5 text-white text-center">
                <span className="inline-block text-[11px] font-bold uppercase tracking-wider bg-white/15 px-3 py-1 rounded-full">
                  24-Hour Free Trial Included
                </span>
                <h3 className="mt-2.5 text-2xl font-extrabold">LankaERP Pro</h3>
                <div className="mt-2 flex items-baseline justify-center gap-1">
                  <span className="text-4xl font-extrabold tabular-nums">
                    Rs. 1,500
                  </span>
                  <span className="text-sm font-medium text-emerald-100">
                    / month
                  </span>
                </div>
                <p className="mt-1 text-xs text-emerald-100">
                  Pay easily via Sri Lankan bank transfer · Cancel anytime
                </p>
              </div>

              <div className="p-6 sm:p-8 space-y-6">
                <ul className="space-y-3">
                  {PRICING_FEATURES.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm text-slate-700 font-medium"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="space-y-2.5">
                  <Link
                    href="/app?mode=signup"
                    className="w-full inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white font-bold text-base py-3.5 px-6 rounded-2xl shadow-md shadow-emerald-600/20 transition-all"
                  >
                    <span>Start 24-Hour Free Trial</span>
                    <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                  </Link>
                  <p className="text-center text-xs text-slate-400">
                    No credit card required · Takes less than 30 seconds
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. FAQ SECTION */}
      <section id="faq" className="py-16 sm:py-24 bg-white border-t border-slate-200/80">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Questions &amp; Answers
            </span>
            <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="mt-10 divide-y divide-slate-200 border border-slate-200 rounded-2xl overflow-hidden bg-white">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50/80 transition-colors cursor-pointer"
                  >
                    <span className="text-sm sm:text-base font-bold text-slate-900">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                        isOpen ? "rotate-180 text-emerald-600" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm text-slate-600 leading-relaxed">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Final Conversion Banner */}
      <section className="py-14 bg-slate-900 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Know your true LKR net profit before you scale your next ad
          </h2>
          <p className="text-sm sm:text-base text-slate-300 max-w-xl mx-auto">
            Try LankaERP free for 24 hours with zero risk. Load sample Sri
            Lankan store data or enter your own products in seconds.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
            <Link
              href="/app?mode=signup"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm sm:text-base px-7 py-3.5 rounded-2xl transition-all"
            >
              <span>Start 24-Hour Free Trial</span>
              <ArrowRight className="w-4 h-4 stroke-[2.5]" />
            </Link>
            <a
              href={WHATSAPP_SUPPORT_URL}
              target="_blank"
              rel="noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-semibold text-sm sm:text-base px-6 py-3.5 rounded-2xl transition-all"
            >
              <MessageCircle className="w-4 h-4 text-[#25D366]" />
              <span>Chat on WhatsApp</span>
            </a>
          </div>
        </div>
      </section>

      {/* Clean Footer */}
      <footer className="bg-slate-950 text-slate-400 border-t border-slate-800/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white">
              <TrendingUp className="w-4 h-4" />
            </div>
            <div>
              <span className="text-sm font-bold text-white block leading-tight">
                LankaERP
              </span>
              <span className="text-[11px] text-slate-400">
                Built for Sri Lankan E-Commerce Sellers (LKR)
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-5 text-xs font-semibold">
            <a href="#features" className="hover:text-white transition-colors">
              Features
            </a>
            <a href="#pricing" className="hover:text-white transition-colors">
              Pricing
            </a>
            <a href="#faq" className="hover:text-white transition-colors">
              FAQ
            </a>
            <Link href="/app" className="hover:text-white transition-colors">
              Log In
            </Link>
            <a
              href={WHATSAPP_SUPPORT_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-emerald-400 hover:text-emerald-300 transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              WhatsApp Support ({BILLING_CONFIG.whatsappDisplay})
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
