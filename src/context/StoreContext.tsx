"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Expense,
  ExpenseCategory,
  Order,
  OrderSource,
  OrderStatus,
  Product,
  ToastMessage,
} from "@/types/erp";
import {
  createInitialExpenses,
  createInitialOrders,
  createInitialProducts,
} from "@/data/mockData";
import { useAuth } from "@/context/AuthContext";
import { getSupabaseClient } from "@/lib/supabase/client";

export interface NewOrderInput {
  customerName: string;
  phone: string;
  address?: string;
  city: string;
  productId: string;
  quantity: number;
  sellingPrice: number;
  deliveryFee: number;
  source: OrderSource;
  status: OrderStatus;
  notes?: string;
}

export interface NewProductInput {
  name: string;
  sku?: string;
  category: string;
  costPrice: number;
  sellingPrice: number;
  currentStock: number;
  lowStockThreshold?: number;
}

export interface NewExpenseInput {
  category: ExpenseCategory;
  amount: number;
  date: string;
  note: string;
}

interface DbProductRow {
  id: string;
  user_id: string;
  name: string;
  sku: string;
  category: string;
  cost_price: number;
  selling_price: number;
  current_stock: number;
  low_stock_threshold: number;
  created_at: string;
}

interface DbOrderRow {
  id: string;
  user_id: string;
  order_code: string;
  customer_name: string;
  phone: string;
  address: string | null;
  city: string;
  product_id: string | null;
  product_name: string;
  quantity: number;
  unit_cost: number;
  selling_price: number;
  delivery_fee: number;
  source: OrderSource;
  status: OrderStatus;
  notes: string | null;
  created_at: string;
}

interface DbExpenseRow {
  id: string;
  user_id: string;
  category: ExpenseCategory;
  amount: number;
  expense_date: string;
  note: string;
  created_at: string;
}

function mapProduct(row: DbProductRow): Product {
  return {
    id: row.id,
    name: row.name,
    sku: row.sku,
    category: row.category,
    costPrice: Number(row.cost_price) || 0,
    sellingPrice: Number(row.selling_price) || 0,
    currentStock: Number(row.current_stock) || 0,
    lowStockThreshold: Number(row.low_stock_threshold) || 5,
    createdAt: row.created_at,
  };
}

function mapOrder(row: DbOrderRow): Order {
  return {
    id: row.id,
    orderCode: row.order_code,
    customerName: row.customer_name,
    phone: row.phone,
    address: row.address ?? undefined,
    city: row.city,
    productId: row.product_id,
    productName: row.product_name,
    quantity: Number(row.quantity) || 1,
    unitCost: Number(row.unit_cost) || 0,
    sellingPrice: Number(row.selling_price) || 0,
    deliveryFee: Number(row.delivery_fee) || 0,
    source: row.source,
    status: row.status,
    notes: row.notes ?? undefined,
    createdAt: row.created_at,
  };
}

function mapExpense(row: DbExpenseRow): Expense {
  return {
    id: row.id,
    category: row.category,
    amount: Number(row.amount) || 0,
    date: row.expense_date,
    note: row.note || row.category,
    createdAt: row.created_at,
  };
}

function computeNextOrderCode(existingOrders: Order[]): string {
  let maxNum = 1000;
  for (const order of existingOrders) {
    const match = /^ORD-(\d+)$/i.exec(order.orderCode);
    if (match) {
      const n = Number(match[1]);
      if (Number.isFinite(n) && n > maxNum) {
        maxNum = n;
      }
    }
  }
  return `ORD-${maxNum + 1}`;
}

function isMissingRelationError(err: { code?: string; message?: string } | null): boolean {
  if (!err) return false;
  if (err.code === "42P01" || err.code === "PGRST205") return true;
  const msg = (err.message ?? "").toLowerCase();
  return (
    msg.includes("does not exist") ||
    msg.includes("could not find the table") ||
    msg.includes("schema cache")
  );
}

interface StoreContextValue {
  products: Product[];
  orders: Order[];
  expenses: Expense[];
  loadingData: boolean;
  seedingDemo: boolean;
  schemaMissing: boolean;
  dbError: string | null;
  toasts: ToastMessage[];
  pushToast: (text: string, tone?: ToastMessage["tone"]) => void;
  dismissToast: (id: string) => void;
  refreshData: () => Promise<void>;
  addOrder: (input: NewOrderInput) => Promise<Order | null>;
  updateOrderStatus: (orderId: string, newStatus: OrderStatus) => Promise<void>;
  deleteOrder: (orderId: string) => Promise<void>;
  addProduct: (input: NewProductInput) => Promise<Product | null>;
  updateProduct: (
    id: string,
    updates: Partial<Omit<Product, "id" | "createdAt">>
  ) => Promise<void>;
  restockProduct: (
    id: string,
    addedQty: number,
    newCostPrice?: number
  ) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  addExpense: (input: NewExpenseInput) => Promise<Expense | null>;
  deleteExpense: (id: string) => Promise<void>;
  loadSampleData: () => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [seedingDemo, setSeedingDemo] = useState(false);
  const [schemaMissing, setSchemaMissing] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const productsRef = useRef(products);
  productsRef.current = products;
  const ordersRef = useRef(orders);
  ordersRef.current = orders;

  const pushToast = useCallback(
    (text: string, tone: ToastMessage["tone"] = "success") => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const refreshData = useCallback(async () => {
    if (!user) {
      setProducts([]);
      setOrders([]);
      setExpenses([]);
      setSchemaMissing(false);
      setDbError(null);
      setLoadingData(false);
      return;
    }

    setLoadingData(true);
    setDbError(null);
    setSchemaMissing(false);

    try {
      const supabase = getSupabaseClient();
      const [prodRes, ordRes, expRes] = await Promise.all([
        supabase
          .from("products")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase
          .from("orders")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase
          .from("expenses")
          .select("*")
          .order("expense_date", { ascending: false })
          .order("created_at", { ascending: false }),
      ]);

      const firstErr = prodRes.error || ordRes.error || expRes.error;
      if (firstErr) {
        if (isMissingRelationError(firstErr)) {
          setSchemaMissing(true);
        }
        setDbError(firstErr.message);
        return;
      }

      setProducts(((prodRes.data ?? []) as DbProductRow[]).map(mapProduct));
      setOrders(((ordRes.data ?? []) as DbOrderRow[]).map(mapOrder));
      setExpenses(((expRes.data ?? []) as DbExpenseRow[]).map(mapExpense));
    } catch (err) {
      setDbError(
        err instanceof Error ? err.message : "Failed to load data from Supabase"
      );
    } finally {
      setLoadingData(false);
    }
  }, [user]);

  useEffect(() => {
    void refreshData();
  }, [refreshData]);

  const addOrder = useCallback(
    async (input: NewOrderInput): Promise<Order | null> => {
      if (!user) return null;
      const product = productsRef.current.find((p) => p.id === input.productId);
      if (!product) return null;

      const supabase = getSupabaseClient();
      const qty = Math.max(1, Math.round(input.quantity));
      const orderCode = computeNextOrderCode(ordersRef.current);
      const shouldDeduct = input.status !== "Returned";

      const { data, error } = await supabase
        .from("orders")
        .insert({
          user_id: user.id,
          order_code: orderCode,
          customer_name: input.customerName.trim(),
          phone: input.phone.trim(),
          address: input.address?.trim() || null,
          city: input.city.trim(),
          product_id: product.id,
          product_name: product.name,
          quantity: qty,
          unit_cost: product.costPrice,
          selling_price: Math.max(0, Math.round(input.sellingPrice)),
          delivery_fee: Math.max(0, Math.round(input.deliveryFee)),
          source: input.source,
          status: input.status,
          notes: input.notes?.trim() || null,
        })
        .select()
        .single();

      if (error || !data) {
        pushToast(error?.message || "Failed to save order", "warning");
        return null;
      }

      const createdOrder = mapOrder(data as DbOrderRow);
      setOrders((prev) => [createdOrder, ...prev]);

      if (shouldDeduct) {
        const nextStock = Math.max(0, product.currentStock - qty);
        const { error: stockErr } = await supabase
          .from("products")
          .update({ current_stock: nextStock })
          .eq("id", product.id);

        if (!stockErr) {
          setProducts((prev) =>
            prev.map((p) =>
              p.id === product.id ? { ...p, currentStock: nextStock } : p
            )
          );
        }
      }

      pushToast(
        shouldDeduct
          ? `${createdOrder.orderCode} saved • Stock auto-deducted (-${qty})`
          : `${createdOrder.orderCode} logged as Returned`,
        "success"
      );

      return createdOrder;
    },
    [user, pushToast]
  );

  const updateOrderStatus = useCallback(
    async (orderId: string, newStatus: OrderStatus): Promise<void> => {
      if (!user) return;
      const existing = ordersRef.current.find((o) => o.id === orderId);
      if (!existing || existing.status === newStatus) return;

      const supabase = getSupabaseClient();

      let stockDelta = 0;
      let toastText = `${existing.orderCode} updated to ${newStatus}`;
      let tone: ToastMessage["tone"] =
        newStatus === "Delivered" ? "success" : "info";

      if (existing.status !== "Returned" && newStatus === "Returned") {
        stockDelta = existing.quantity;
        toastText = `${existing.orderCode} marked Returned • Stock restored (+${existing.quantity})`;
        tone = "warning";
      } else if (existing.status === "Returned" && newStatus !== "Returned") {
        stockDelta = -existing.quantity;
        toastText = `${existing.orderCode} marked ${newStatus} • Stock deducted (-${existing.quantity})`;
        tone = "success";
      }

      // Optimistic order update
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
      );

      const { error } = await supabase
        .from("orders")
        .update({ status: newStatus })
        .eq("id", orderId);

      if (error) {
        // Rollback on failure
        setOrders((prev) =>
          prev.map((o) =>
            o.id === orderId ? { ...o, status: existing.status } : o
          )
        );
        pushToast(error.message || "Failed to update order status", "warning");
        return;
      }

      if (stockDelta !== 0 && existing.productId) {
        const prod = productsRef.current.find(
          (p) => p.id === existing.productId
        );
        if (prod) {
          const nextStock = Math.max(0, prod.currentStock + stockDelta);
          const { error: stockErr } = await supabase
            .from("products")
            .update({ current_stock: nextStock })
            .eq("id", prod.id);

          if (!stockErr) {
            setProducts((prev) =>
              prev.map((p) =>
                p.id === prod.id ? { ...p, currentStock: nextStock } : p
              )
            );
          }
        }
      }

      pushToast(toastText, tone);
    },
    [user, pushToast]
  );

  const deleteOrder = useCallback(
    async (orderId: string): Promise<void> => {
      if (!user) return;
      const target = ordersRef.current.find((o) => o.id === orderId);
      if (!target) return;

      const supabase = getSupabaseClient();
      const shouldRestore = target.status !== "Returned";

      const { error } = await supabase
        .from("orders")
        .delete()
        .eq("id", orderId);

      if (error) {
        pushToast(error.message || "Failed to delete order", "warning");
        return;
      }

      setOrders((prev) => prev.filter((o) => o.id !== orderId));

      if (shouldRestore && target.productId) {
        const prod = productsRef.current.find((p) => p.id === target.productId);
        if (prod) {
          const nextStock = prod.currentStock + target.quantity;
          const { error: stockErr } = await supabase
            .from("products")
            .update({ current_stock: nextStock })
            .eq("id", prod.id);

          if (!stockErr) {
            setProducts((prev) =>
              prev.map((p) =>
                p.id === prod.id ? { ...p, currentStock: nextStock } : p
              )
            );
          }
        }
      }

      pushToast(
        shouldRestore
          ? `${target.orderCode} deleted • Stock restored (+${target.quantity})`
          : `${target.orderCode} deleted`,
        "info"
      );
    },
    [user, pushToast]
  );

  const addProduct = useCallback(
    async (input: NewProductInput): Promise<Product | null> => {
      if (!user) return null;
      const supabase = getSupabaseClient();
      const cleanName = input.name.trim();
      const autoSku =
        input.sku?.trim() ||
        `${cleanName
          .replace(/[^a-zA-Z0-9]/g, "")
          .slice(0, 4)
          .toUpperCase() || "ITEM"}-${Math.floor(100 + Math.random() * 900)}`;

      const { data, error } = await supabase
        .from("products")
        .insert({
          user_id: user.id,
          name: cleanName,
          sku: autoSku,
          category: input.category.trim() || "General",
          cost_price: Math.max(0, Math.round(input.costPrice)),
          selling_price: Math.max(0, Math.round(input.sellingPrice)),
          current_stock: Math.max(0, Math.round(input.currentStock)),
          low_stock_threshold: input.lowStockThreshold ?? 5,
        })
        .select()
        .single();

      if (error || !data) {
        pushToast(error?.message || "Failed to add product", "warning");
        return null;
      }

      const created = mapProduct(data as DbProductRow);
      setProducts((prev) => [created, ...prev]);
      pushToast(
        `Added "${created.name}" (${created.currentStock} in stock)`,
        "success"
      );
      return created;
    },
    [user, pushToast]
  );

  const updateProduct = useCallback(
    async (
      id: string,
      updates: Partial<Omit<Product, "id" | "createdAt">>
    ): Promise<void> => {
      if (!user) return;
      const supabase = getSupabaseClient();

      const payload: Record<string, unknown> = {};
      if (updates.name !== undefined) payload.name = updates.name;
      if (updates.sku !== undefined) payload.sku = updates.sku;
      if (updates.category !== undefined) payload.category = updates.category;
      if (updates.costPrice !== undefined)
        payload.cost_price = Math.max(0, Math.round(updates.costPrice));
      if (updates.sellingPrice !== undefined)
        payload.selling_price = Math.max(0, Math.round(updates.sellingPrice));
      if (updates.currentStock !== undefined)
        payload.current_stock = Math.max(0, Math.round(updates.currentStock));
      if (updates.lowStockThreshold !== undefined)
        payload.low_stock_threshold = Math.max(
          0,
          Math.round(updates.lowStockThreshold)
        );

      const { error } = await supabase
        .from("products")
        .update(payload)
        .eq("id", id);

      if (error) {
        pushToast(error.message || "Failed to update product", "warning");
        return;
      }

      setProducts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, ...updates } : p))
      );
      pushToast("Product updated", "success");
    },
    [user, pushToast]
  );

  const restockProduct = useCallback(
    async (
      id: string,
      addedQty: number,
      newCostPrice?: number
    ): Promise<void> => {
      if (!user) return;
      const existing = productsRef.current.find((p) => p.id === id);
      if (!existing) return;

      const qty = Math.max(1, Math.round(addedQty));
      const nextStock = existing.currentStock + qty;
      const nextCost =
        typeof newCostPrice === "number" && newCostPrice >= 0
          ? Math.round(newCostPrice)
          : existing.costPrice;

      const supabase = getSupabaseClient();
      const { error } = await supabase
        .from("products")
        .update({ current_stock: nextStock, cost_price: nextCost })
        .eq("id", id);

      if (error) {
        pushToast(error.message || "Failed to restock product", "warning");
        return;
      }

      setProducts((prev) =>
        prev.map((p) =>
          p.id === id
            ? { ...p, currentStock: nextStock, costPrice: nextCost }
            : p
        )
      );
      pushToast(`Restocked +${qty} units of ${existing.name}`, "success");
    },
    [user, pushToast]
  );

  const deleteProduct = useCallback(
    async (id: string): Promise<void> => {
      if (!user) return;
      const supabase = getSupabaseClient();
      const { error } = await supabase.from("products").delete().eq("id", id);

      if (error) {
        pushToast(error.message || "Failed to delete product", "warning");
        return;
      }

      setProducts((prev) => prev.filter((p) => p.id !== id));
      pushToast("Product removed from inventory", "info");
    },
    [user, pushToast]
  );

  const addExpense = useCallback(
    async (input: NewExpenseInput): Promise<Expense | null> => {
      if (!user) return null;
      const supabase = getSupabaseClient();

      const { data, error } = await supabase
        .from("expenses")
        .insert({
          user_id: user.id,
          category: input.category,
          amount: Math.max(0, Math.round(input.amount)),
          expense_date: input.date,
          note: input.note.trim() || input.category,
        })
        .select()
        .single();

      if (error || !data) {
        pushToast(error?.message || "Failed to log expense", "warning");
        return null;
      }

      const created = mapExpense(data as DbExpenseRow);
      setExpenses((prev) => [created, ...prev]);
      pushToast(`${created.category} logged • Net Profit updated`, "success");
      return created;
    },
    [user, pushToast]
  );

  const deleteExpense = useCallback(
    async (id: string): Promise<void> => {
      if (!user) return;
      const supabase = getSupabaseClient();
      const { error } = await supabase.from("expenses").delete().eq("id", id);

      if (error) {
        pushToast(error.message || "Failed to delete expense", "warning");
        return;
      }

      setExpenses((prev) => prev.filter((e) => e.id !== id));
      pushToast("Expense deleted • Net Profit recalculated", "info");
    },
    [user, pushToast]
  );

  const loadSampleData = useCallback(async (): Promise<void> => {
    if (!user || seedingDemo) return;
    setSeedingDemo(true);

    try {
      const supabase = getSupabaseClient();
      const mockProducts = createInitialProducts();
      const mockOrders = createInitialOrders();
      const mockExpenses = createInitialExpenses();

      // 1. Insert sample products
      const { data: insertedProducts, error: prodErr } = await supabase
        .from("products")
        .insert(
          mockProducts.map((p) => ({
            user_id: user.id,
            name: p.name,
            sku: p.sku,
            category: p.category,
            cost_price: p.costPrice,
            selling_price: p.sellingPrice,
            current_stock: p.currentStock,
            low_stock_threshold: p.lowStockThreshold,
            created_at: p.createdAt,
          }))
        )
        .select();

      if (prodErr || !insertedProducts) {
        pushToast(
          prodErr?.message || "Could not load sample products",
          "warning"
        );
        return;
      }

      // Map mock prod-1..prod-6 IDs to real Postgres UUIDs
      const idMap = new Map<string, string>();
      mockProducts.forEach((mp, idx) => {
        const real = insertedProducts[idx] as DbProductRow | undefined;
        if (real) idMap.set(mp.id, real.id);
      });

      // Avoid order_code collision if seller already has orders
      const startNum = (() => {
        let max = 1000;
        for (const o of ordersRef.current) {
          const m = /^ORD-(\d+)$/i.exec(o.orderCode);
          if (m) max = Math.max(max, Number(m[1]));
        }
        return max + 1;
      })();

      // 2. Insert sample orders
      const { error: ordErr } = await supabase.from("orders").insert(
        mockOrders.map((o, idx) => ({
          user_id: user.id,
          order_code: `ORD-${startNum + (mockOrders.length - 1 - idx)}`,
          customer_name: o.customerName,
          phone: o.phone,
          address: o.address ?? null,
          city: o.city,
          product_id: o.productId ? idMap.get(o.productId) ?? null : null,
          product_name: o.productName,
          quantity: o.quantity,
          unit_cost: o.unitCost,
          selling_price: o.sellingPrice,
          delivery_fee: o.deliveryFee,
          source: o.source,
          status: o.status,
          notes: o.notes ?? null,
          created_at: o.createdAt,
        }))
      );

      if (ordErr) {
        pushToast(ordErr.message || "Could not load sample orders", "warning");
        return;
      }

      // 3. Insert sample expenses
      const { error: expErr } = await supabase.from("expenses").insert(
        mockExpenses.map((e) => ({
          user_id: user.id,
          category: e.category,
          amount: e.amount,
          expense_date: e.date,
          note: e.note,
          created_at: e.createdAt,
        }))
      );

      if (expErr) {
        pushToast(
          expErr.message || "Could not load sample expenses",
          "warning"
        );
        return;
      }

      await refreshData();
      pushToast("Loaded Sri Lanka sample store data into your account", "success");
    } finally {
      setSeedingDemo(false);
    }
  }, [user, seedingDemo, pushToast, refreshData]);

  const value = useMemo<StoreContextValue>(
    () => ({
      products,
      orders,
      expenses,
      loadingData,
      seedingDemo,
      schemaMissing,
      dbError,
      toasts,
      pushToast,
      dismissToast,
      refreshData,
      addOrder,
      updateOrderStatus,
      deleteOrder,
      addProduct,
      updateProduct,
      restockProduct,
      deleteProduct,
      addExpense,
      deleteExpense,
      loadSampleData,
    }),
    [
      products,
      orders,
      expenses,
      loadingData,
      seedingDemo,
      schemaMissing,
      dbError,
      toasts,
      pushToast,
      dismissToast,
      refreshData,
      addOrder,
      updateOrderStatus,
      deleteOrder,
      addProduct,
      updateProduct,
      restockProduct,
      deleteProduct,
      addExpense,
      deleteExpense,
      loadSampleData,
    ]
  );

  return (
    <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside StoreProvider");
  }
  return ctx;
}
