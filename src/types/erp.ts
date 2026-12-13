export type OrderSource = "FB" | "Insta" | "TikTok" | "WhatsApp";

export type OrderStatus = "Pending" | "Delivered" | "Returned";

export type ExpenseCategory =
  | "FB Ads"
  | "TikTok Ads"
  | "Insta Ads"
  | "Packaging"
  | "Courier"
  | "Staff & Rent"
  | "Other";

export type TabId = "dashboard" | "orders" | "inventory" | "expenses";

export type PlanStatus = "trial" | "active" | "expired";

export interface UserProfile {
  id: string;
  email: string;
  storeName?: string | null;
  planStatus: PlanStatus;
  trialEndsAt: string;
  subscriptionEndsAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  costPrice: number;
  sellingPrice: number;
  currentStock: number;
  lowStockThreshold: number;
  createdAt: string;
}

export interface Order {
  id: string;
  orderCode: string;
  customerName: string;
  phone: string;
  address?: string;
  city: string;
  productId: string | null;
  productName: string;
  quantity: number;
  unitCost: number;
  sellingPrice: number;
  deliveryFee: number;
  source: OrderSource;
  status: OrderStatus;
  notes?: string;
  createdAt: string;
}

export interface Expense {
  id: string;
  category: ExpenseCategory;
  amount: number;
  date: string; // YYYY-MM-DD
  note: string;
  createdAt: string;
}

export interface ToastMessage {
  id: string;
  text: string;
  tone: "success" | "info" | "warning";
}
