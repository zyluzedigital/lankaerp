export const SRI_LANKAN_CITIES = [
  "Colombo",
  "Dehiwala",
  "Nugegoda",
  "Maharagama",
  "Kottawa",
  "Moratuwa",
  "Battaramulla",
  "Rajagiriya",
  "Gampaha",
  "Negombo",
  "Kadawatha",
  "Kelaniya",
  "Kandy",
  "Peradeniya",
  "Galle",
  "Matara",
  "Kalutara",
  "Panadura",
  "Kurunegala",
  "Jaffna",
  "Anuradhapura",
  "Ratnapura",
  "Badulla",
  "Batticaloa",
  "Trincomalee",
  "Matale",
  "Kegalle",
  "Chilaw",
  "Nuwara Eliya",
  "Hambantota",
] as const;

const COLOMBO_SUBURBS = new Set([
  "colombo",
  "dehiwala",
  "nugegoda",
  "maharagama",
  "kottawa",
  "moratuwa",
  "battaramulla",
  "rajagiriya",
  "mount lavinia",
  "wellawatte",
  "bambalapitiya",
  "kollupitiya",
  "boralesgamuwa",
  "piliyandala",
  "malabe",
  "kaduwela",
  "kelaniya",
]);

export function isColomboArea(city: string): boolean {
  const normalized = city.trim().toLowerCase();
  if (!normalized) return false;
  if (normalized.startsWith("colombo")) return true;
  return COLOMBO_SUBURBS.has(normalized);
}

export function formatLKR(
  amount: number,
  options?: { compact?: boolean; signed?: boolean }
): string {
  const rounded = Math.round(amount);
  const absVal = Math.abs(rounded);
  const sign =
    rounded < 0 ? "-" : options?.signed && rounded > 0 ? "+" : "";

  if (options?.compact) {
    if (absVal >= 1_000_000) {
      return `${sign}Rs. ${(absVal / 1_000_000).toFixed(1)}M`;
    }
    if (absVal >= 1_000) {
      const k = absVal / 1_000;
      return `${sign}Rs. ${k >= 100 ? Math.round(k) : k.toFixed(1).replace(/\.0$/, "")}k`;
    }
  }

  const formatted = absVal.toLocaleString("en-US");
  return `${sign}Rs. ${formatted}`;
}

export function formatPercent(value: number): string {
  if (!Number.isFinite(value)) return "0%";
  return `${value.toFixed(1).replace(/\.0$/, "")}%`;
}

export function formatShortDate(isoOrYmd: string): string {
  const date = parseLocalDate(isoOrYmd);
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
  });
}

export function formatFullDate(isoOrYmd: string): string {
  const date = parseLocalDate(isoOrYmd);
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function parseLocalDate(isoOrYmd: string): Date {
  if (/^\d{4}-\d{2}-\d{2}$/.test(isoOrYmd)) {
    const [y, m, d] = isoOrYmd.split("-").map(Number);
    return new Date(y, m - 1, d);
  }
  return new Date(isoOrYmd);
}

export function getMonthKey(isoOrYmd: string): string {
  if (/^\d{4}-\d{2}/.test(isoOrYmd)) {
    return isoOrYmd.slice(0, 7);
  }
  const d = new Date(isoOrYmd);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

export function getTodayYMD(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function formatSLPhoneForWhatsApp(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("0") && digits.length === 10) {
    return `94${digits.slice(1)}`;
  }
  if (digits.startsWith("94")) return digits;
  return digits;
}
