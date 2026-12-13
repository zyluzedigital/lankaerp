"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Megaphone,
  TrendingUp,
  Plus,
  LogOut,
  RefreshCw,
  Database,
  Loader2,
  ShieldCheck,
  Clock,
  Crown,
} from "lucide-react";
import { TabId } from "@/types/erp";
import { useAuth } from "@/context/AuthContext";
import { useStore } from "@/context/StoreContext";
import { calculateDashboardMetrics } from "@/lib/metrics";
import { formatLKR } from "@/lib/format";
import { formatTimeRemaining } from "@/lib/billing";
import { ToastStack } from "@/components/ui/Badges";

interface AppShellProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
  onQuickAddOrder: () => void;
  onQuickAddProduct: () => void;
  onQuickAddExpense: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: {
  id: TabId;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    shortLabel: "Home",
    icon: LayoutDashboard,
  },
  {
    id: "orders",
    label: "Sales & Orders",
    shortLabel: "Orders",
    icon: ShoppingBag,
  },
  {
    id: "inventory",
    label: "Inventory & Purchases",
    shortLabel: "Stock",
    icon: Package,
  },
  {
    id: "expenses",
    label: "Marketing & Expenses",
    shortLabel: "Expenses",
    icon: Megaphone,
  },
];

export function AppShell({
  activeTab,
  onTabChange,
  onQuickAddOrder,
  onQuickAddProduct,
  onQuickAddExpense,
  children,
}: AppShellProps) {
  const {
    user,
    profile,
    storeName,
    isAdmin,
    effectiveStatus,
    signOut,
  } = useAuth();
  const {
    orders,
    products,
    expenses,
    loadingData,
    seedingDemo,
    schemaMissing,
    refreshData,
    loadSampleData,
  } = useStore();

  const metrics = useMemo(
    () => calculateDashboardMetrics(orders, expenses),
    [orders, expenses]
  );

  const lowStockCount = useMemo(
    () => products.filter((p) => p.currentStock <= p.lowStockThreshold).length,
    [products]
  );

  const activeNav = NAV_ITEMS.find((n) => n.id === activeTab) ?? NAV_ITEMS[0];

  const handleMobilePrimaryAction = () => {
    if (activeTab === "inventory") {
      onQuickAddProduct();
    } else if (activeTab === "expenses") {
      onQuickAddExpense();
    } else {
      onQuickAddOrder();
    }
  };

  const mobilePrimaryLabel =
    activeTab === "inventory"
      ? "Product"
      : activeTab === "expenses"
      ? "Expense"
      : "Order";

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:flex-col md:w-64 md:fixed md:inset-y-0 bg-white border-r border-slate-200/90 z-30">
        {/* Brand */}
        <div className="px-5 pt-5 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-sm shadow-emerald-600/20 text-white shrink-0">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="text-base font-bold tracking-tight text-slate-900 leading-tight truncate">
                {storeName}
              </h1>
              <p className="text-[11px] font-medium text-slate-500 truncate">
                SL Profit Tracker · LKR
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onQuickAddOrder}
            disabled={schemaMissing}
            className="mt-4 w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 active:scale-[0.99] text-white font-semibold text-sm py-2.5 px-4 rounded-xl shadow-sm shadow-emerald-600/20 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            Quick New Order
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const badgeCount =
              item.id === "orders"
                ? metrics.pendingCount
                : item.id === "inventory"
                ? lowStockCount
                : 0;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                  isActive
                    ? "bg-emerald-50 text-emerald-800 shadow-[inset_0_0_0_1px_rgba(16,185,129,0.2)]"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <Icon
                  className={`w-[18px] h-[18px] shrink-0 ${
                    isActive ? "text-emerald-600" : "text-slate-400"
                  }`}
                />
                <span className="flex-1 text-left truncate">{item.label}</span>
                {badgeCount > 0 && (
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded-full tabular-nums ${
                      item.id === "orders"
                        ? "bg-amber-100 text-amber-800"
                        : "bg-rose-100 text-rose-700"
                    }`}
                  >
                    {badgeCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer: Live Net Profit + Seller Account + Actions */}
        <div className="p-3 border-t border-slate-100 space-y-2.5">
          <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3">
            <div className="flex items-center justify-between text-[11px] font-medium text-slate-500">
              <span>Live Net Profit</span>
              <button
                type="button"
                onClick={() => void refreshData()}
                className="text-slate-400 hover:text-emerald-700 transition-colors cursor-pointer"
                title="Sync with Supabase"
                aria-label="Sync with Supabase"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${loadingData ? "animate-spin text-emerald-600" : ""}`}
                />
              </button>
            </div>
            <p
              className={`mt-1 text-lg font-bold tabular-nums tracking-tight ${
                metrics.netProfit >= 0 ? "text-emerald-700" : "text-rose-600"
              }`}
            >
              {formatLKR(metrics.netProfit)}
            </p>
          </div>

          {!schemaMissing && products.length === 0 && orders.length === 0 && (
            <button
              type="button"
              disabled={seedingDemo}
              onClick={() => void loadSampleData()}
              className="w-full flex items-center justify-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 py-2 px-3 rounded-lg transition-colors cursor-pointer disabled:opacity-60"
            >
              {seedingDemo ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Database className="w-3.5 h-3.5" />
              )}
              {seedingDemo ? "Loading Sample..." : "Load Sample Data"}
            </button>
          )}

          {/* Admin Panel Link (visible only to zyluze@gmail.com) */}
          {isAdmin && (
            <Link
              href="/admin"
              className="w-full flex items-center justify-center gap-1.5 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 py-2 px-3 rounded-lg transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              SaaS Admin Panel
            </Link>
          )}

          {/* Trial / Pro Status Badge */}
          {!isAdmin && effectiveStatus === "trial" && profile?.trialEndsAt && (
            <div className="flex items-center justify-between gap-2 rounded-lg bg-amber-50 border border-amber-200 px-2.5 py-1.5 text-[11px] font-semibold text-amber-800">
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3 h-3 text-amber-600" />
                Free Trial
              </span>
              <span className="tabular-nums">
                {formatTimeRemaining(profile.trialEndsAt)}
              </span>
            </div>
          )}

          {!isAdmin && effectiveStatus === "active" && (
            <div className="flex items-center justify-between gap-2 rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-800">
              <span className="inline-flex items-center gap-1">
                <Crown className="w-3 h-3 text-emerald-600" />
                LankaERP Pro
              </span>
              <span className="tabular-nums">
                {profile?.subscriptionEndsAt
                  ? formatTimeRemaining(profile.subscriptionEndsAt)
                  : "Active"}
              </span>
            </div>
          )}

          {/* Logged-in Seller Profile */}
          <div className="flex items-center justify-between gap-2 px-1 pt-1 border-t border-slate-100">
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-semibold text-slate-800 truncate">
                {user?.email ?? "Seller Account"}
              </p>
              <p className="text-[10px] text-emerald-600 font-medium">
                Supabase RLS Active
              </p>
            </div>
            <button
              type="button"
              onClick={() => void signOut()}
              className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer shrink-0"
              title="Sign Out"
              aria-label="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="md:hidden sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 h-14 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-sm shrink-0">
            <TrendingUp className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h1 className="text-sm font-bold text-slate-900 truncate leading-tight">
              {activeNav.label}
            </h1>
            <p className="text-[11px] font-medium text-slate-500 truncate leading-tight">
              {storeName} · LKR
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {isAdmin && (
            <Link
              href="/admin"
              className="p-2 text-slate-700 hover:text-emerald-700 hover:bg-slate-100 rounded-lg transition-colors"
              title="SaaS Admin Panel"
              aria-label="SaaS Admin Panel"
            >
              <ShieldCheck className="w-4 h-4" />
            </Link>
          )}
          <button
            type="button"
            onClick={() => void refreshData()}
            className="p-2 text-slate-400 hover:text-emerald-700 hover:bg-slate-100 rounded-lg transition-colors"
            title="Sync data"
            aria-label="Sync data"
          >
            <RefreshCw
              className={`w-4 h-4 ${loadingData ? "animate-spin text-emerald-600" : ""}`}
            />
          </button>
          <button
            type="button"
            onClick={() => void signOut()}
            className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
            title="Sign Out"
            aria-label="Sign Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
          <button
            type="button"
            disabled={schemaMissing}
            onClick={handleMobilePrimaryAction}
            className="inline-flex items-center gap-1 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 active:scale-95 text-white text-xs font-semibold px-3 py-2 rounded-xl shadow-sm transition-all"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            {mobilePrimaryLabel}
          </button>
        </div>
      </header>

      {/* Mobile Free Trial Banner */}
      {!isAdmin && effectiveStatus === "trial" && profile?.trialEndsAt && (
        <div className="md:hidden bg-amber-50 border-b border-amber-200 px-4 py-1.5 flex items-center justify-between text-[11px] font-semibold text-amber-900">
          <span className="inline-flex items-center gap-1">
            <Clock className="w-3 h-3 text-amber-600" />
            24h Free Trial Active
          </span>
          <span className="tabular-nums">
            {formatTimeRemaining(profile.trialEndsAt)}
          </span>
        </div>
      )}

      {/* Main Content Area */}
      <main className="md:pl-64 min-h-screen">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-24 md:pb-10">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Primary Mobile Navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 px-2 pt-1.5 pb-[calc(env(safe-area-inset-bottom)+0.35rem)] shadow-[0_-4px_20px_rgba(15,23,42,0.05)]"
      >
        <div className="grid grid-cols-4 gap-1 max-w-md mx-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const badgeCount =
              item.id === "orders"
                ? metrics.pendingCount
                : item.id === "inventory"
                ? lowStockCount
                : 0;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`relative flex flex-col items-center justify-center py-1.5 px-1 rounded-xl transition-all min-h-[50px] ${
                  isActive
                    ? "text-emerald-700 bg-emerald-50/90"
                    : "text-slate-500 active:bg-slate-100"
                }`}
              >
                <div className="relative">
                  <Icon
                    className={`w-5 h-5 ${
                      isActive ? "text-emerald-600 stroke-[2.25]" : "text-slate-400"
                    }`}
                  />
                  {badgeCount > 0 && (
                    <span
                      className={`absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full text-[10px] font-bold flex items-center justify-center text-white ${
                        item.id === "orders" ? "bg-amber-500" : "bg-rose-500"
                      }`}
                    >
                      {badgeCount}
                    </span>
                  )}
                </div>
                <span
                  className={`mt-1 text-[11px] leading-none ${
                    isActive ? "font-bold text-emerald-800" : "font-medium"
                  }`}
                >
                  {item.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      <ToastStack />
    </div>
  );
}
