import { PlanStatus, UserProfile } from "@/types/erp";

export const ADMIN_EMAIL = "zyluze@gmail.com";

export const PRO_PLAN_PRICE_LKR = 1500;

/**
 * Update these bank transfer & WhatsApp details with your live Sri Lankan
 * account details before launching to paying sellers.
 */
export const BILLING_CONFIG = {
  planName: "LankaERP Pro",
  monthlyPriceLKR: PRO_PLAN_PRICE_LKR,
  bankName: "Hatton National Bank",
  accountName: "S.I.L Gunawardana",
  accountNumber: "012020239511",
  branch: "Bandarawela",
  whatsappNumber: "94752019010",
  whatsappDisplay: "075 201 9010",
  whatsappPaymentUrl:
    "https://wa.me/94752019010?text=Hi%2C%20I%20have%20paid%20Rs.%201%2C500%20for%20LankaERP%20Pro.",
} as const;

export function isAdminEmail(email?: string | null): boolean {
  return (email ?? "").trim().toLowerCase() === ADMIN_EMAIL;
}

export function getEffectivePlanStatus(
  profile: UserProfile | null,
  email?: string | null,
  nowMs: number = Date.now()
): PlanStatus {
  if (isAdminEmail(email ?? profile?.email)) {
    return "active";
  }

  if (!profile) {
    return "trial";
  }

  if (profile.planStatus === "expired") {
    return "expired";
  }

  if (profile.planStatus === "trial") {
    const endsAt = new Date(profile.trialEndsAt).getTime();
    if (Number.isFinite(endsAt) && endsAt <= nowMs) {
      return "expired";
    }
    return "trial";
  }

  if (profile.planStatus === "active" && profile.subscriptionEndsAt) {
    const subEnds = new Date(profile.subscriptionEndsAt).getTime();
    if (Number.isFinite(subEnds) && subEnds <= nowMs) {
      return "expired";
    }
  }

  return "active";
}

export function formatTimeRemaining(
  isoDate?: string | null,
  nowMs: number = Date.now()
): string {
  if (!isoDate) return "—";
  const target = new Date(isoDate).getTime();
  if (!Number.isFinite(target)) return "—";
  const diffMs = target - nowMs;
  if (diffMs <= 0) return "Ended";

  const totalMinutes = Math.floor(diffMs / 60_000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;

  if (days > 0) {
    return `${days}d ${hours}h left`;
  }
  if (hours > 0) {
    return `${hours}h ${minutes}m left`;
  }
  return `${Math.max(1, minutes)}m left`;
}

export function formatDateTimeLK(isoDate?: string | null): string {
  if (!isoDate) return "—";
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function buildUpgradeWhatsAppUrl(_userEmail?: string): string {
  return BILLING_CONFIG.whatsappPaymentUrl;
}
