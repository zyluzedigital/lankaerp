"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  X,
  Download,
  Truck,
  Check,
  FileSpreadsheet,
  MapPin,
  Phone,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import {
  COURIER_PROVIDER_LIST,
  COURIER_PROVIDERS,
  CourierProviderId,
  downloadCourierCsv,
} from "@/lib/courierCsv";
import { formatLKR } from "@/lib/format";

interface CourierExportModalProps {
  open: boolean;
  onClose: () => void;
}

export function CourierExportModal({
  open,
  onClose,
}: CourierExportModalProps) {
  const { orders, pushToast } = useStore();
  const [providerId, setProviderId] = useState<CourierProviderId>("koombiyo");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [waybillOverrides, setWaybillOverrides] = useState<
    Record<string, string>
  >({});

  const pendingOrders = useMemo(
    () => orders.filter((o) => o.status === "Pending"),
    [orders]
  );

  // Pre-select all pending orders whenever the modal opens
  useEffect(() => {
    if (open) {
      setSelectedIds(new Set(pendingOrders.map((o) => o.id)));
      setWaybillOverrides({});
    }
  }, [open, pendingOrders]);

  const selectedOrders = useMemo(
    () => pendingOrders.filter((o) => selectedIds.has(o.id)),
    [pendingOrders, selectedIds]
  );

  const totalSelectedCod = useMemo(
    () =>
      selectedOrders.reduce(
        (sum, o) => sum + o.sellingPrice * o.quantity + o.deliveryFee,
        0
      ),
    [selectedOrders]
  );

  if (!open) return null;

  const activeProvider = COURIER_PROVIDERS[providerId];
  const allSelected =
    pendingOrders.length > 0 && selectedIds.size === pendingOrders.length;

  const toggleOrder = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(pendingOrders.map((o) => o.id)));
    }
  };

  const handleDownload = () => {
    if (selectedOrders.length === 0) return;
    const filename = downloadCourierCsv(
      providerId,
      selectedOrders,
      waybillOverrides
    );
    pushToast(
      `Exported ${selectedOrders.length} ${
        selectedOrders.length === 1 ? "order" : "orders"
      } for ${activeProvider.name} (${filename})`,
      "success"
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-[2px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="courier-export-title"
    >
      <div className="bg-white w-full sm:max-w-xl rounded-t-3xl sm:rounded-2xl shadow-2xl border border-slate-200 max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Truck className="w-4 h-4" />
            </div>
            <div>
              <h3
                id="courier-export-title"
                className="text-base font-bold text-slate-900 leading-tight"
              >
                Courier CSV Export
              </h3>
              <p className="text-xs text-slate-500">
                Bulk upload sheet for Sri Lankan COD couriers
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
            aria-label="Close export modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto px-5 py-4 space-y-4 flex-1">
          {/* Step 1: Select Courier */}
          <div>
            <span className="block text-xs font-semibold text-slate-700 mb-2">
              1. Choose Courier Format
            </span>
            <div className="grid grid-cols-3 gap-2">
              {COURIER_PROVIDER_LIST.map((provider) => {
                const active = provider.id === providerId;
                return (
                  <button
                    key={provider.id}
                    type="button"
                    onClick={() => setProviderId(provider.id)}
                    className={`relative text-left p-3 rounded-xl border transition-all cursor-pointer ${
                      active
                        ? "bg-emerald-50 border-emerald-500 ring-2 ring-emerald-500/20"
                        : "bg-white border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className={`text-sm font-bold ${
                          active ? "text-emerald-900" : "text-slate-900"
                        }`}
                      >
                        {provider.name}
                      </span>
                      {active && (
                        <span className="w-4 h-4 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-[10px] leading-tight text-slate-500 line-clamp-2">
                      {provider.tagline}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* CSV Columns Preview */}
          <div className="rounded-xl bg-slate-50 border border-slate-200/80 px-3 py-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 mb-1.5">
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
              <span>{activeProvider.name} CSV Columns</span>
            </div>
            <div className="flex flex-wrap gap-1">
              {activeProvider.headers.map((col) => (
                <span
                  key={col}
                  className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700"
                >
                  {col}
                </span>
              ))}
            </div>
          </div>

          {/* Step 2: Select Pending Orders */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs font-semibold text-slate-700">
                2. Select Pending Orders ({selectedOrders.length} of{" "}
                {pendingOrders.length})
              </span>
              {pendingOrders.length > 0 && (
                <button
                  type="button"
                  onClick={toggleSelectAll}
                  className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer"
                >
                  {allSelected ? "Deselect All" : "Select All Pending"}
                </button>
              )}
            </div>

            {pendingOrders.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-6 text-center">
                <p className="text-sm font-semibold text-slate-700">
                  No Pending orders to export
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Only orders marked as Pending COD appear here for courier dispatch.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {pendingOrders.map((order) => {
                  const isChecked = selectedIds.has(order.id);
                  const codAmount =
                    order.sellingPrice * order.quantity + order.deliveryFee;
                  const fullAddress = order.address
                    ? order.address
                    : order.city;

                  return (
                    <div
                      key={order.id}
                      className={`rounded-xl border p-3 transition-all ${
                        isChecked
                          ? "bg-emerald-50/40 border-emerald-300"
                          : "bg-white border-slate-200"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleOrder(order.id)}
                          aria-label={`Select order ${order.orderCode} for ${order.customerName}`}
                          className="mt-1 h-4 w-4 rounded border-slate-300 accent-emerald-600 cursor-pointer shrink-0"
                        />

                        <div
                          className="flex-1 min-w-0 cursor-pointer"
                          onClick={() => toggleOrder(order.id)}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-bold text-slate-900 truncate">
                              {order.customerName}
                            </span>
                            <span className="text-xs font-bold text-emerald-800 tabular-nums shrink-0">
                              COD {formatLKR(codAmount)}
                            </span>
                          </div>

                          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-slate-500">
                            <span className="inline-flex items-center gap-1 truncate max-w-full">
                              <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                              <span className="truncate">{fullAddress}</span>
                            </span>
                            <span className="inline-flex items-center gap-1 tabular-nums">
                              <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                              {order.phone}
                            </span>
                          </div>
                        </div>
                      </div>

                      {isChecked && (
                        <div className="mt-2.5 pl-7 flex items-center gap-2">
                          <label
                            htmlFor={`waybill-${order.id}`}
                            className="text-[11px] font-semibold text-slate-500 shrink-0"
                          >
                            Waybill / Ref:
                          </label>
                          <input
                            id={`waybill-${order.id}`}
                            type="text"
                            value={waybillOverrides[order.id] ?? order.orderCode}
                            onChange={(e) =>
                              setWaybillOverrides((prev) => ({
                                ...prev,
                                [order.id]: e.target.value,
                              }))
                            }
                            placeholder={order.orderCode}
                            className="flex-1 min-w-0 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-800 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-slate-100 bg-slate-50/80 shrink-0 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-600 font-medium">
              Selected Parcels:{" "}
              <strong className="text-slate-900 tabular-nums">
                {selectedOrders.length}
              </strong>
            </span>
            <span className="text-slate-600 font-medium">
              Total COD:{" "}
              <strong className="text-emerald-700 tabular-nums">
                {formatLKR(totalSelectedCod)}
              </strong>
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 px-4 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={selectedOrders.length === 0}
              onClick={handleDownload}
              className="flex-[2] inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 disabled:cursor-not-allowed active:scale-[0.99] text-white text-sm font-bold shadow-sm shadow-emerald-600/20 transition-all cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Download {activeProvider.name} CSV ({selectedOrders.length})
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
