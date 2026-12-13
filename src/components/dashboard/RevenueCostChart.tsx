"use client";

import React, { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { MonthlyChartPoint } from "@/lib/metrics";
import { formatLKR } from "@/lib/format";

interface RevenueCostChartProps {
  data: MonthlyChartPoint[];
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    payload: MonthlyChartPoint;
  }>;
  label?: string;
}

function CustomChartTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0].payload;

  return (
    <div className="bg-slate-900 text-white rounded-xl p-3 shadow-xl border border-slate-800 text-xs min-w-[190px]">
      <p className="font-bold text-slate-200 mb-2 border-b border-slate-800 pb-1.5">
        {item.month} ({item.monthKey})
      </p>
      <div className="space-y-1.5 tabular-nums">
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-slate-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            Revenue
          </span>
          <span className="font-semibold text-emerald-300">
            {formatLKR(item.revenue)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-slate-300">
            <span className="w-2 h-2 rounded-full bg-rose-400" />
            Ad Spend + Cost
          </span>
          <span className="font-semibold text-rose-300">
            {formatLKR(item.adSpendAndCost)}
          </span>
        </div>

        <div className="pt-1.5 mt-1.5 border-t border-slate-800 text-[11px] text-slate-400 space-y-0.5">
          <div className="flex justify-between">
            <span>Product COGS</span>
            <span>{formatLKR(item.cogs)}</span>
          </div>
          <div className="flex justify-between">
            <span>Ad Spend</span>
            <span>{formatLKR(item.adSpend)}</span>
          </div>
          {item.otherExpenses > 0 && (
            <div className="flex justify-between">
              <span>Other Expenses</span>
              <span>{formatLKR(item.otherExpenses)}</span>
            </div>
          )}
          {item.returnLoss > 0 && (
            <div className="flex justify-between">
              <span>Return Shipping</span>
              <span>{formatLKR(item.returnLoss)}</span>
            </div>
          )}
        </div>

        <div className="pt-1.5 mt-1 border-t border-slate-800 flex items-center justify-between font-bold">
          <span className="text-slate-200">Net Profit</span>
          <span
            className={
              item.netProfit >= 0 ? "text-emerald-400" : "text-rose-400"
            }
          >
            {formatLKR(item.netProfit, { signed: true })}
          </span>
        </div>
      </div>
    </div>
  );
}

export function RevenueCostChart({ data }: RevenueCostChartProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="w-full h-[250px] sm:h-[290px] rounded-xl bg-slate-50 animate-pulse" />
    );
  }

  return (
    <div className="w-full h-[250px] sm:h-[290px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 8, right: 6, left: -12, bottom: 0 }}
          barGap={6}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke="#e2e8f0"
          />
          <XAxis
            dataKey="month"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#64748b", fontSize: 12, fontWeight: 500 }}
            dy={6}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#64748b", fontSize: 11 }}
            tickFormatter={(v: number) =>
              v === 0 ? "0" : formatLKR(v, { compact: true }).replace("Rs. ", "")
            }
          />
          <Tooltip
            content={<CustomChartTooltip />}
            cursor={{ fill: "rgba(241, 245, 249, 0.85)" }}
          />
          <Bar
            dataKey="revenue"
            name="Revenue"
            fill="#10b981"
            radius={[6, 6, 0, 0]}
            maxBarSize={32}
          />
          <Bar
            dataKey="adSpendAndCost"
            name="Ad Spend + Cost"
            fill="#f43f5e"
            radius={[6, 6, 0, 0]}
            maxBarSize={32}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
