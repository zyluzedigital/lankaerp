"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  ShieldAlert,
  ArrowLeft,
  RefreshCw,
  Search,
  Users,
  CheckCircle2,
  Clock,
  XCircle,
  LogOut,
  Loader2,
  Crown,
} from "lucide-react";
import { PlanStatus, UserProfile } from "@/types/erp";
import { useAuth } from "@/context/AuthContext";
import { getSupabaseClient } from "@/lib/supabase/client";
import {
  ADMIN_EMAIL,
  formatDateTimeLK,
  formatTimeRemaining,
  getEffectivePlanStatus,
  isAdminEmail,
} from "@/lib/billing";
import { AuthScreen } from "@/components/auth/AuthScreen";

interface DbProfileRow {
  id: string;
  email: string;
  store_name: string | null;
  plan_status: PlanStatus;
  trial_ends_at: string;
  subscription_ends_at: string | null;
  created_at: string;
  updated_at: string;
}

function mapProfile(row: DbProfileRow): UserProfile {
  return {
    id: row.id,
    email: row.email,
    storeName: row.store_name,
    planStatus: row.plan_status,
    trialEndsAt: row.trial_ends_at,
    subscriptionEndsAt: row.subscription_ends_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export default function AdminPage() {
  const { user, loading: authLoading, isAdmin, signOut } = useAuth();
  const [profiles, setProfiles] = useState<UserProfile[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | PlanStatus>("all");

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const fetchProfiles = useCallback(async () => {
    if (!user || !isAdmin) return;
    setLoadingUsers(true);
    setError(null);
    try {
      const supabase = getSupabaseClient();
      const { data, error: fetchErr } = await supabase
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false });

      if (fetchErr) {
        setError(fetchErr.message);
        return;
      }

      const mapped = ((data ?? []) as DbProfileRow[]).map(mapProfile);
      setProfiles(mapped);

      // Ensure admin's own profile is always set to 'active'
      const adminRow = mapped.find((p) => isAdminEmail(p.email));
      if (adminRow && adminRow.planStatus !== "active") {
        const { error: adminFixErr } = await supabase
          .from("profiles")
          .update({
            plan_status: "active",
            subscription_ends_at: null,
            updated_at: new Date().toISOString(),
          })
          .eq("id", adminRow.id);

        if (!adminFixErr) {
          setProfiles((prev) =>
            prev.map((p) =>
              p.id === adminRow.id
                ? { ...p, planStatus: "active", subscriptionEndsAt: null }
                : p
            )
          );
        }
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load registered users"
      );
    } finally {
      setLoadingUsers(false);
    }
  }, [user, isAdmin]);

  useEffect(() => {
    if (user && isAdmin) {
      void fetchProfiles();
    }
  }, [user, isAdmin, fetchProfiles]);

  const handleSetStatus = async (
    target: UserProfile,
    nextStatus: "active" | "expired"
  ) => {
    if (!isAdmin || isAdminEmail(target.email)) return;

    setUpdatingId(target.id);
    setError(null);
    try {
      const supabase = getSupabaseClient();
      const now = new Date();
      const subEndsAt =
        nextStatus === "active"
          ? new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString()
          : null;

      const { error: updateErr } = await supabase
        .from("profiles")
        .update({
          plan_status: nextStatus,
          subscription_ends_at: subEndsAt,
          updated_at: now.toISOString(),
        })
        .eq("id", target.id);

      if (updateErr) {
        setError(updateErr.message);
        return;
      }

      setProfiles((prev) =>
        prev.map((p) =>
          p.id === target.id
            ? {
                ...p,
                planStatus: nextStatus,
                subscriptionEndsAt: subEndsAt,
                updatedAt: now.toISOString(),
              }
            : p
        )
      );

      showToast(
        nextStatus === "active"
          ? `Activated ${target.email} for 30 days`
          : `Marked ${target.email} as Expired`
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const enrichedProfiles = useMemo(() => {
    return profiles.map((p) => ({
      ...p,
      effectiveStatus: getEffectivePlanStatus(p, p.email),
    }));
  }, [profiles]);

  const counts = useMemo(() => {
    const res = { all: enrichedProfiles.length, active: 0, trial: 0, expired: 0 };
    for (const p of enrichedProfiles) {
      res[p.effectiveStatus] += 1;
    }
    return res;
  }, [enrichedProfiles]);

  const filteredProfiles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enrichedProfiles.filter((p) => {
      if (statusFilter !== "all" && p.effectiveStatus !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        p.email.toLowerCase().includes(q) ||
        (p.storeName?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [enrichedProfiles, search, statusFilter]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-6 h-6 animate-spin text-emerald-600" />
        <p className="text-sm font-semibold text-slate-600">
          Verifying admin access...
        </p>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-lg p-7 text-center space-y-4">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              Admin Access Restricted
            </h1>
            <p className="mt-1.5 text-sm text-slate-500 leading-relaxed">
              This page is restricted to the platform administrator (
              <strong className="text-slate-700">{ADMIN_EMAIL}</strong>). You
              are currently signed in as{" "}
              <strong className="text-slate-700">{user.email}</strong>.
            </p>
          </div>
          <div className="flex items-center gap-2.5 pt-2">
            <Link
              href="/app"
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to ERP
            </Link>
            <button
              type="button"
              onClick={() => void signOut()}
              className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-sm font-semibold cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-12">
      {/* Sticky Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/90">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-slate-900 text-emerald-400 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="text-base font-bold text-slate-900 truncate leading-tight">
                LankaERP SaaS Admin
              </h1>
              <p className="text-[11px] font-medium text-slate-500 truncate">
                {user.email} · Subscription Manager
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/app"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">ERP Dashboard</span>
              <span className="sm:hidden">ERP</span>
            </Link>
            <button
              type="button"
              onClick={() => void fetchProfiles()}
              className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 cursor-pointer"
              title="Refresh users"
              aria-label="Refresh users"
            >
              <RefreshCw
                className={`w-4 h-4 ${loadingUsers ? "animate-spin text-emerald-600" : ""}`}
              />
            </button>
            <button
              type="button"
              onClick={() => void signOut()}
              className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-rose-50 hover:text-rose-600 text-slate-500 cursor-pointer"
              title="Sign Out"
              aria-label="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-5">
        {error && (
          <div className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-medium text-rose-700">
            <strong>Error:</strong> {error}
          </div>
        )}

        {/* Summary KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>Total Sellers</span>
              <Users className="w-4 h-4 text-slate-400" />
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
              {counts.all}
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>Active Pro</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            </div>
            <p className="mt-2 text-2xl font-bold text-emerald-700 tabular-nums">
              {counts.active}
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>24h Free Trial</span>
              <Clock className="w-4 h-4 text-amber-500" />
            </div>
            <p className="mt-2 text-2xl font-bold text-amber-700 tabular-nums">
              {counts.trial}
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>Expired / Locked</span>
              <XCircle className="w-4 h-4 text-rose-500" />
            </div>
            <p className="mt-2 text-2xl font-bold text-rose-600 tabular-nums">
              {counts.expired}
            </p>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 sm:p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search seller email or store name..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {(
              [
                { id: "all", label: "All" },
                { id: "trial", label: "Trial" },
                { id: "active", label: "Active" },
                { id: "expired", label: "Expired" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border whitespace-nowrap cursor-pointer transition-all ${
                  statusFilter === tab.id
                    ? "bg-slate-900 text-white border-slate-900"
                    : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                }`}
              >
                <span>{tab.label}</span>
                <span className="tabular-nums opacity-75">{counts[tab.id]}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Users List */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="px-4 py-3.5 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">
              Registered Sellers ({filteredProfiles.length})
            </h2>
            <span className="text-xs text-slate-400">
              Click Active (30 Days) after receiving bank receipt
            </span>
          </div>

          {loadingUsers && profiles.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500 flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
              Loading registered accounts...
            </div>
          ) : filteredProfiles.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">
              No matching users found.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredProfiles.map((seller) => {
                const isSelfAdmin = isAdminEmail(seller.email);
                const isUpdating = updatingId === seller.id;

                const statusBadgeStyle =
                  seller.effectiveStatus === "active"
                    ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                    : seller.effectiveStatus === "trial"
                    ? "bg-amber-50 text-amber-800 border-amber-200"
                    : "bg-rose-50 text-rose-800 border-rose-200";

                const statusLabel =
                  seller.effectiveStatus === "active"
                    ? "Active"
                    : seller.effectiveStatus === "trial"
                    ? "Trial"
                    : "Expired";

                return (
                  <div
                    key={seller.id}
                    className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 hover:bg-slate-50/70 transition-colors"
                  >
                    <div className="min-w-0 space-y-1 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-bold text-slate-900 break-all">
                          {seller.email}
                        </span>
                        {isSelfAdmin && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-900 text-emerald-400">
                            <Crown className="w-3 h-3" />
                            ADMIN
                          </span>
                        )}
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${statusBadgeStyle}`}
                        >
                          {statusLabel}
                        </span>
                      </div>

                      {seller.storeName && (
                        <p className="text-xs font-medium text-slate-600">
                          Store: {seller.storeName}
                        </p>
                      )}

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500">
                        <span>
                          Signed up:{" "}
                          <strong className="text-slate-700 font-semibold">
                            {formatDateTimeLK(seller.createdAt)}
                          </strong>
                        </span>
                        <span>
                          Trial ends:{" "}
                          <strong className="text-slate-700 font-semibold">
                            {formatDateTimeLK(seller.trialEndsAt)}
                          </strong>{" "}
                          {seller.effectiveStatus === "trial" && (
                            <span className="text-amber-700 font-semibold">
                              ({formatTimeRemaining(seller.trialEndsAt)})
                            </span>
                          )}
                        </span>
                        {seller.subscriptionEndsAt &&
                          seller.effectiveStatus === "active" && (
                            <span>
                              Pro until:{" "}
                              <strong className="text-emerald-700 font-semibold">
                                {formatDateTimeLK(seller.subscriptionEndsAt)} (
                                {formatTimeRemaining(seller.subscriptionEndsAt)})
                              </strong>
                            </span>
                          )}
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-2 shrink-0">
                      {isSelfAdmin ? (
                        <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-xl">
                          Admin (Always Active)
                        </span>
                      ) : (
                        <>
                          <button
                            type="button"
                            disabled={isUpdating}
                            onClick={() => void handleSetStatus(seller, "active")}
                            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-300 text-white text-xs font-bold px-3.5 py-2 rounded-xl shadow-xs transition-all cursor-pointer"
                          >
                            {isUpdating ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            )}
                            Active (30 Days)
                          </button>
                          <button
                            type="button"
                            disabled={isUpdating}
                            onClick={() =>
                              void handleSetStatus(seller, "expired")
                            }
                            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 bg-white hover:bg-rose-50 text-rose-700 border border-rose-200 disabled:opacity-50 text-xs font-bold px-3.5 py-2 rounded-xl transition-all cursor-pointer"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            Expired
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {toast && (
        <div className="fixed bottom-5 right-4 left-4 sm:left-auto sm:right-6 z-50 max-w-sm mx-auto sm:mx-0 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-xl border border-slate-800 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
