import { Order } from "@/types/erp";
import { getTodayYMD } from "@/lib/format";

export type CourierProviderId = "koombiyo" | "promptxp" | "domex";

export interface CourierProviderConfig {
  id: CourierProviderId;
  name: string;
  tagline: string;
  headers: string[];
  buildRow: (order: Order, waybillRef: string) => (string | number)[];
}

function getFullAddress(order: Order): string {
  const addr = order.address?.trim();
  const city = order.city.trim();
  if (!addr) return city;
  if (addr.toLowerCase().includes(city.toLowerCase())) {
    return addr;
  }
  return `${addr}, ${city}`;
}

function normalizePhone(phone: string): string {
  return phone.replace(/\s+/g, "").trim();
}

function getCodAmount(order: Order): number {
  return Math.round(order.sellingPrice * order.quantity + order.deliveryFee);
}

export const COURIER_PROVIDERS: Record<CourierProviderId, CourierProviderConfig> = {
  koombiyo: {
    id: "koombiyo",
    name: "Koombiyo",
    tagline: "Islandwide COD Bulk Upload",
    headers: [
      "Waybill / Reference",
      "Customer Name",
      "Address",
      "City",
      "Phone",
      "COD Amount",
      "Item Description",
      "Quantity",
      "Remarks",
    ],
    buildRow: (order, waybillRef) => [
      waybillRef,
      order.customerName,
      getFullAddress(order),
      order.city,
      normalizePhone(order.phone),
      getCodAmount(order),
      order.productName,
      order.quantity,
      order.notes ?? "",
    ],
  },
  promptxp: {
    id: "promptxp",
    name: "PromptXP",
    tagline: "Prompt Xpress Merchant Portal CSV",
    headers: [
      "Waybill / Reference",
      "Customer Name",
      "Address",
      "City",
      "Phone",
      "COD Amount",
      "Package Description",
      "Weight (kg)",
    ],
    buildRow: (order, waybillRef) => [
      waybillRef,
      order.customerName,
      getFullAddress(order),
      order.city,
      normalizePhone(order.phone),
      getCodAmount(order),
      `${order.quantity}x ${order.productName}`,
      "0.5",
    ],
  },
  domex: {
    id: "domex",
    name: "Domex",
    tagline: "Domex e-Commerce Bulk Dispatch",
    headers: [
      "Waybill / Reference",
      "Customer Name",
      "Address",
      "City",
      "Phone",
      "COD Amount",
      "Item Description",
      "Special Instructions",
    ],
    buildRow: (order, waybillRef) => [
      waybillRef,
      order.customerName,
      getFullAddress(order),
      order.city,
      normalizePhone(order.phone),
      getCodAmount(order),
      `${order.quantity}x ${order.productName}`,
      order.notes ?? "Call before delivery",
    ],
  },
};

export const COURIER_PROVIDER_LIST: CourierProviderConfig[] = [
  COURIER_PROVIDERS.koombiyo,
  COURIER_PROVIDERS.promptxp,
  COURIER_PROVIDERS.domex,
];

function escapeCsvCell(value: string | number): string {
  if (typeof value === "number") {
    return String(value);
  }
  const str = String(value ?? "");
  // Prevent CSV formula injection in spreadsheet apps
  const safe = /^[=+\-@]/.test(str) ? `'${str}` : str;
  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function generateCourierCsv(
  providerId: CourierProviderId,
  orders: Order[],
  waybillOverrides: Record<string, string> = {}
): string {
  const provider = COURIER_PROVIDERS[providerId];
  const headerLine = provider.headers.map(escapeCsvCell).join(",");
  const rows = orders.map((order) => {
    const waybillRef = waybillOverrides[order.id]?.trim() || order.orderCode;
    return provider.buildRow(order, waybillRef).map(escapeCsvCell).join(",");
  });

  // Prepend UTF-8 BOM for seamless Excel compatibility on Windows
  return `\uFEFF${[headerLine, ...rows].join("\r\n")}`;
}

export function downloadCourierCsv(
  providerId: CourierProviderId,
  orders: Order[],
  waybillOverrides: Record<string, string> = {}
): string {
  const csvContent = generateCourierCsv(providerId, orders, waybillOverrides);
  const filename = `${providerId}-bulk-orders-${getTodayYMD()}.csv`;

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);

  return filename;
}
