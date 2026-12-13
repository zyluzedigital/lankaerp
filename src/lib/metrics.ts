import { Expense, ExpenseCategory, Order } from "@/types/erp";
import { getMonthKey } from "@/lib/format";

export const AD_CATEGORIES: ExpenseCategory[] = [
  "FB Ads",
  "TikTok Ads",
  "Insta Ads",
];

export function isAdCategory(category: ExpenseCategory): boolean {
  return AD_CATEGORIES.includes(category);
}

export interface DashboardMetrics {
  totalRevenue: number;
  totalCogs: number;
  returnDeliveryLoss: number;
  totalAdSpend: number;
  totalOtherExpenses: number;
  totalExpenses: number;
  netProfit: number;
  profitMargin: number;
  pendingCod: number;
  pendingCount: number;
  deliveredCount: number;
  returnedCount: number;
  returnRate: number;
  roas: number;
  avgOrderValue: number;
}

export function calculateDashboardMetrics(
  orders: Order[],
  expenses: Expense[]
): DashboardMetrics {
  let totalRevenue = 0;
  let totalCogs = 0;
  let returnDeliveryLoss = 0;
  let pendingCod = 0;
  let pendingCount = 0;
  let deliveredCount = 0;
  let returnedCount = 0;

  for (const order of orders) {
    const itemRevenue = order.sellingPrice * order.quantity;
    const itemCost = order.unitCost * order.quantity;

    if (order.status === "Delivered") {
      deliveredCount += 1;
      totalRevenue += itemRevenue;
      totalCogs += itemCost;
    } else if (order.status === "Pending") {
      pendingCount += 1;
      pendingCod += itemRevenue + order.deliveryFee;
    } else if (order.status === "Returned") {
      returnedCount += 1;
      returnDeliveryLoss += order.deliveryFee;
    }
  }

  let totalAdSpend = 0;
  let totalOtherExpenses = 0;
  for (const expense of expenses) {
    if (isAdCategory(expense.category)) {
      totalAdSpend += expense.amount;
    } else {
      totalOtherExpenses += expense.amount;
    }
  }

  const totalExpenses = totalAdSpend + totalOtherExpenses;
  const netProfit =
    totalRevenue -
    totalCogs -
    returnDeliveryLoss -
    totalAdSpend -
    totalOtherExpenses;

  const completedCount = deliveredCount + returnedCount;
  const returnRate =
    completedCount > 0 ? (returnedCount / completedCount) * 100 : 0;
  const profitMargin =
    totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;
  const roas = totalAdSpend > 0 ? totalRevenue / totalAdSpend : 0;
  const avgOrderValue = deliveredCount > 0 ? totalRevenue / deliveredCount : 0;

  return {
    totalRevenue,
    totalCogs,
    returnDeliveryLoss,
    totalAdSpend,
    totalOtherExpenses,
    totalExpenses,
    netProfit,
    profitMargin,
    pendingCod,
    pendingCount,
    deliveredCount,
    returnedCount,
    returnRate,
    roas,
    avgOrderValue,
  };
}

export interface MonthlyChartPoint {
  month: string;
  monthKey: string;
  revenue: number;
  adSpendAndCost: number;
  cogs: number;
  adSpend: number;
  otherExpenses: number;
  returnLoss: number;
  netProfit: number;
}

export function buildMonthlyChartData(
  orders: Order[],
  expenses: Expense[],
  monthsCount = 6
): MonthlyChartPoint[] {
  const now = new Date();
  const buckets = new Map<string, MonthlyChartPoint>();
  const orderedKeys: string[] = [];

  for (let i = monthsCount - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const label = d.toLocaleDateString("en-US", { month: "short" });
    orderedKeys.push(key);
    buckets.set(key, {
      month: label,
      monthKey: key,
      revenue: 0,
      adSpendAndCost: 0,
      cogs: 0,
      adSpend: 0,
      otherExpenses: 0,
      returnLoss: 0,
      netProfit: 0,
    });
  }

  for (const order of orders) {
    const key = getMonthKey(order.createdAt);
    const bucket = buckets.get(key);
    if (!bucket) continue;

    if (order.status === "Delivered") {
      bucket.revenue += order.sellingPrice * order.quantity;
      bucket.cogs += order.unitCost * order.quantity;
    } else if (order.status === "Returned") {
      bucket.returnLoss += order.deliveryFee;
    }
  }

  for (const expense of expenses) {
    const key = getMonthKey(expense.date);
    const bucket = buckets.get(key);
    if (!bucket) continue;

    if (isAdCategory(expense.category)) {
      bucket.adSpend += expense.amount;
    } else {
      bucket.otherExpenses += expense.amount;
    }
  }

  return orderedKeys.map((key) => {
    const point = buckets.get(key)!;
    point.adSpendAndCost =
      point.cogs + point.adSpend + point.otherExpenses + point.returnLoss;
    point.netProfit = point.revenue - point.adSpendAndCost;
    return point;
  });
}
