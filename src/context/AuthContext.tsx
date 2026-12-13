"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { Session, User } from "@supabase/supabase-js";
import { PlanStatus, UserProfile } from "@/types/erp";
import { getSupabaseClient } from "@/lib/supabase/client";
import { getEffectivePlanStatus, isAdminEmail } from "@/lib/billing";

export interface AuthActionResult {
  error?: string;
  needsEmailConfirmation?: boolean;
}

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

interface AuthContextValue {
  user: User | null;
  session: Session | null;
  profile: UserProfile | null;
  loading: boolean;
  profileLoading: boolean;
  storeName: string;
  isAdmin: boolean;
  effectiveStatus: PlanStatus;
  isLocked: boolean;
  refreshProfile: () => Promise<UserProfile | null>;
  signIn: (email: string, password: string) => Promise<AuthActionResult>;
  signUp: (
    email: string,
    password: string,
    storeName?: string
  ) => Promise<AuthActionResult>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [profileLoading, setProfileLoading] = useState(false);

  const fetchProfileForUser = useCallback(
    async (targetUser: User | null): Promise<UserProfile | null> => {
      if (!targetUser) {
        setProfile(null);
        setProfileLoading(false);
        return null;
      }

      setProfileLoading(true);
      try {
        const supabase = getSupabaseClient();
        const { data, error } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", targetUser.id)
          .maybeSingle();

        if (!error && data) {
          const mapped = mapProfile(data as DbProfileRow);
          setProfile(mapped);
          return mapped;
        }

        // Fallback profile shape if trigger row is momentarily delayed
        const fallback: UserProfile = {
          id: targetUser.id,
          email: targetUser.email ?? "",
          storeName:
            typeof targetUser.user_metadata?.store_name === "string"
              ? targetUser.user_metadata.store_name
              : null,
          planStatus: isAdminEmail(targetUser.email) ? "active" : "trial",
          trialEndsAt: new Date(
            new Date(targetUser.created_at ?? Date.now()).getTime() +
              24 * 60 * 60 * 1000
          ).toISOString(),
          subscriptionEndsAt: null,
          createdAt: targetUser.created_at ?? new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        setProfile(fallback);
        return fallback;
      } catch {
        setProfile(null);
        return null;
      } finally {
        setProfileLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    const supabase = getSupabaseClient();
    let mounted = true;

    supabase.auth
      .getSession()
      .then(async ({ data, error }) => {
        if (!mounted) return;
        const nextSession = !error ? data.session ?? null : null;
        const nextUser = nextSession?.user ?? null;
        setSession(nextSession);
        setUser(nextUser);
        setLoading(false);
        if (nextUser) {
          await fetchProfileForUser(nextUser);
        }
      })
      .catch(() => {
        if (mounted) setLoading(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return;
      const nextUser = nextSession?.user ?? null;
      setSession(nextSession ?? null);
      setUser(nextUser);
      setLoading(false);
      void fetchProfileForUser(nextUser);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [fetchProfileForUser]);

  const refreshProfile = useCallback(async (): Promise<UserProfile | null> => {
    return fetchProfileForUser(user);
  }, [fetchProfileForUser, user]);

  const signIn = useCallback(
    async (email: string, password: string): Promise<AuthActionResult> => {
      const supabase = getSupabaseClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        return { error: error.message };
      }
      return {};
    },
    []
  );

  const signUp = useCallback(
    async (
      email: string,
      password: string,
      storeName?: string
    ): Promise<AuthActionResult> => {
      const supabase = getSupabaseClient();
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            store_name: storeName?.trim() || "My Lanka Store",
          },
        },
      });

      if (error) {
        return { error: error.message };
      }

      if (data.user && !data.session) {
        return { needsEmailConfirmation: true };
      }

      return {};
    },
    []
  );

  const signOut = useCallback(async () => {
    const supabase = getSupabaseClient();
    await supabase.auth.signOut();
    setProfile(null);
  }, []);

  const isAdmin = useMemo(() => isAdminEmail(user?.email), [user]);

  const effectiveStatus = useMemo(
    () => getEffectivePlanStatus(profile, user?.email),
    [profile, user]
  );

  const isLocked = useMemo(
    () => Boolean(user) && !isAdmin && effectiveStatus === "expired",
    [user, isAdmin, effectiveStatus]
  );

  const storeName = useMemo(() => {
    if (profile?.storeName && profile.storeName.trim()) {
      return profile.storeName.trim();
    }
    const meta = user?.user_metadata?.store_name;
    if (typeof meta === "string" && meta.trim()) return meta.trim();
    return "LankaERP";
  }, [profile, user]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      session,
      profile,
      loading,
      profileLoading,
      storeName,
      isAdmin,
      effectiveStatus,
      isLocked,
      refreshProfile,
      signIn,
      signUp,
      signOut,
    }),
    [
      user,
      session,
      profile,
      loading,
      profileLoading,
      storeName,
      isAdmin,
      effectiveStatus,
      isLocked,
      refreshProfile,
      signIn,
      signUp,
      signOut,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
