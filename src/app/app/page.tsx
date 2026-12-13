"use client";

import React, { useState } from "react";
import {
  Database,
  Loader2,
  RefreshCw,
  Sparkles,
  TrendingUp,
  AlertTriangle,
} from "lucide-react";
import { Product, TabId } from "@/types/erp";
import { useAuth } from "@/context/AuthContext";
import { useStore } from "@/context/StoreContext";
import { AuthScreen } from "@/components/auth/AuthScreen";
import { PaywallScreen } from "@/components/billing/PaywallScreen";
import { AppShell } from "@/components/layout/AppShell";
import { DashboardTab } from "@/components/dashboard/DashboardTab";
import { OrdersTab } from "@/components/orders/OrdersTab";
import { AddOrderModal } from "@/components/orders/AddOrderModal";
import { InventoryTab } from "@/components/inventory/InventoryTab";
import { AddProductModal } from "@/components/inventory/AddProductModal";
import { ExpensesTab } from "@/components/expenses/ExpensesTab";
import { AddExpenseModal } from "@/components/expenses/AddExpenseModal";

export default function ErpAppPage() {
  const {
    user,
    profile,
    loading: authLoading,
    profileLoading,
    isLocked,
  } = useAuth();
  const {
    products,
    orders,
    expenses,
    loadingData,
    seedingDemo,
    schemaMissing,
    dbError,
    refreshData,
    loadSampleData,
  } = useStore();

  const [activeTab, setActiveTab] = useState<TabId>("dashboard");
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [expenseModalOpen, setExpenseModalOpen] = useState(false);

  if (authLoading || (user && profileLoading && !profile)) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center gap-3 px-4">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-md">
          <TrendingUp className="w-6 h-6" />
        </div>
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-600">
          <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
          <span>Connecting to LankaERP...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

  if (isLocked) {
    return <PaywallScreen />;
  }

  const handleOpenAddProduct = () => {
    setEditingProduct(null);
    setProductModalOpen(true);
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setProductModalOpen(true);
  };

  const isEmptyStore =
    !loadingData &&
    !schemaMissing &&
    !dbError &&
    products.length === 0 &&
    orders.length === 0 &&
    expenses.length === 0;

  return (
    <AppShell
      activeTab={activeTab}
      onTabChange={setActiveTab}
      onQuickAddOrder={() => setOrderModalOpen(true)}
      onQuickAddProduct={handleOpenAddProduct}
      onQuickAddExpense={() => setExpenseModalOpen(true)}
    >
      {/* Database Schema Missing Banner */}
      {schemaMissing && (
        <div className="mb-5 rounded-2xl bg-amber-50 border border-amber-300 p-4 sm:p-5 space-y-3">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-1 flex-1 min-w-0">
              <h3 className="text-sm font-bold text-amber-950">
                One-Time Supabase Database Setup Required
              </h3>
              <p className="text-xs text-amber-900/90 leading-relaxed">
                You&apos;re signed in as <strong>{user.email}</strong>, but the{" "}
                <code className="px-1 py-0.5 rounded bg-amber-100 font-semibold">
                  products
                </code>
                ,{" "}
                <code className="px-1 py-0.5 rounded bg-amber-100 font-semibold">
                  orders
                </code>
                , and{" "}
                <code className="px-1 py-0.5 rounded bg-amber-100 font-semibold">
                  expenses
                </code>{" "}
                tables with Row Level Security haven&apos;t been created in your
                Supabase project yet. Run{" "}
                <code className="px-1 py-0.5 rounded bg-amber-100 font-semibold">
                  supabase/schema.sql
                </code>{" "}
                in your Supabase Dashboard → SQL Editor, then click Retry.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void refreshData()}
            className="inline-flex items-center gap-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold px-3.5 py-2 rounded-xl cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Retry Database Connection
          </button>
        </div>
      )}

      {/* Generic DB Error Banner */}
      {!schemaMissing && dbError && (
        <div className="mb-5 rounded-2xl bg-rose-50 border border-rose-200 p-4 flex items-center justify-between gap-3">
          <div className="text-xs text-rose-800">
            <strong className="font-bold">Database error:</strong> {dbError}
          </div>
          <button
            type="button"
            onClick={() => void refreshData()}
            className="shrink-0 text-xs font-bold text-rose-700 hover:text-rose-900 px-3 py-1.5 rounded-lg bg-rose-100 cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Welcome Empty-Store Quick Start Banner */}
      {isEmptyStore && (
        <div className="mb-5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white p-4 sm:p-5 shadow-md shadow-emerald-600/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold bg-white/15 px-2.5 py-1 rounded-full">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Private Seller Workspace Ready</span>
            </div>
            <h3 className="text-base sm:text-lg font-bold">
              Your Supabase store is connected &amp; empty
            </h3>
            <p className="text-xs text-emerald-50/90 max-w-xl">
              Add your first product in Inventory, or load realistic Sri Lanka
              LKR sample products, COD orders, and ad spend to test everything
              right away.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={seedingDemo}
              onClick={() => void loadSampleData()}
              className="inline-flex items-center gap-2 bg-white text-emerald-800 hover:bg-emerald-50 font-bold text-xs sm:text-sm px-4 py-2.5 rounded-xl shadow-xs transition-all cursor-pointer disabled:opacity-70"
            >
              {seedingDemo ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Database className="w-4 h-4" />
              )}
              {seedingDemo ? "Loading..." : "Load Sample Data"}
            </button>
          </div>
        </div>
      )}

      {activeTab === "dashboard" && (
        <DashboardTab
          onNavigateOrders={() => setActiveTab("orders")}
          onQuickAddOrder={() => setOrderModalOpen(true)}
        />
      )}

      {activeTab === "orders" && (
        <OrdersTab onOpenAddOrder={() => setOrderModalOpen(true)} />
      )}

      {activeTab === "inventory" && (
        <InventoryTab
          onOpenAddProduct={handleOpenAddProduct}
          onEditProduct={handleEditProduct}
        />
      )}

      {activeTab === "expenses" && (
        <ExpensesTab onOpenAddExpense={() => setExpenseModalOpen(true)} />
      )}

      {/* Global Action Modals */}
      <AddOrderModal
        open={orderModalOpen}
        onClose={() => setOrderModalOpen(false)}
      />

      <AddProductModal
        open={productModalOpen}
        editingProduct={editingProduct}
        onClose={() => {
          setProductModalOpen(false);
          setEditingProduct(null);
        }}
      />

      <AddExpenseModal
        open={expenseModalOpen}
        onClose={() => setExpenseModalOpen(false)}
      />
    </AppShell>
  );
}
