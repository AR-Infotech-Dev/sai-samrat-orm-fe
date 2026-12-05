import { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import {
  CalendarDays,
  CheckCircle2,
  PackageCheck,
  Save,
  ShoppingBag,
  X,
} from "lucide-react";
import ActionButton from "@components/ui/ActionButton";
import FlyoutPanel from "@components/ui/FlyoutPanel";
import Spinner from "@components/ui/Spinner";
import {
  getProductionOrderDetails,
  saveOrderProduction,
} from "../data/production.service";

const productionGrid =
  "grid-cols-[20px_minmax(80px,280px)_84px_70px_70px_70px_70px_70px_80px_70px]";

const priorityOptions = [
  { value: "low", label: "Low" },
  { value: "normal", label: "Normal" },
  { value: "high", label: "High" },
  { value: "urgent", label: "Urgent" },
];

const statusOptions = [
  { value: "not_started", label: "Not Started" },
  { value: "in_progress", label: "In Progress" },
  { value: "partially_ready", label: "Partially Ready" },
  { value: "ready", label: "Ready" },
  { value: "hold", label: "Hold" },
];

const toNumber = (value, fallback = 0) => {
  const numericValue = Number(value);
  return Number.isFinite(numericValue) ? numericValue : fallback;
};

const formatNumber = (value) =>
  new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 }).format(
    toNumber(value),
  );
const getCurrencySymbol = (currency = "INR") => {
  const normalized = String(currency || "INR").toUpperCase();
  const currencyMap = {
    INR: "₹",
    USD: "$",
    EUR: "€",
    GBP: "£",
    JPY: "¥",
    "₹": "₹",
    $: "$",
    "€": "€",
    "£": "£",
    "¥": "¥",
  };
  return currencyMap[normalized] || currencyMap[currency] || currency || "₹";
};

const formatCurrency = (value, currency = "INR") =>
  `${getCurrencySymbol(currency)} ${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 }).format(toNumber(value))}`;
const dateValue = (value) => (value ? String(value).slice(0, 10) : "");

const getTotalProducedQty = (item = {}) =>
  toNumber(item.previous_produced_qty ?? item.produced_qty) +
  toNumber(item.new_produced_qty);
const getTotalProcuredQty = (item = {}) =>
  toNumber(item.previous_procured_qty ?? item.procured_qty) +
  toNumber(item.new_procured_qty);

const calculateReadyQty = (item = {}) =>
  toNumber(item.available_stock_qty) +
  getTotalProducedQty(item) +
  getTotalProcuredQty(item);
const calculatePendingQty = (item = {}) =>
  Math.max(toNumber(item.production_note_qty) - calculateReadyQty(item), 0);
const calculateProductionStatus = (item = {}) => {
  if (item.production_status === "hold") return "hold";
  const orderQty = toNumber(item.production_note_qty);
  const readyQty = calculateReadyQty(item);
  if (orderQty > 0 && readyQty >= orderQty) return "ready";
  if (readyQty > 0) return "partially_ready";
  if (getTotalProducedQty(item) > 0 || getTotalProcuredQty(item) > 0)
    return "in_progress";
  return "not_started";
};

const getStatusClass = (status) => {
  switch (status) {
    case "ready":
      return "border-emerald-200 bg-emerald-50 text-emerald-600";
    case "partially_ready":
      return "border-teal-200 bg-teal-50 text-teal-600";
    case "in_progress":
      return "border-amber-200 bg-amber-50 text-amber-600";
    case "hold":
      return "border-red-200 bg-red-50 text-red-600";
    default:
      return "border-slate-200 bg-slate-50 text-slate-500";
  }
};

const getPriorityClass = (priority) => {
  switch (priority) {
    case "urgent":
      return "border-red-300 bg-red-50 text-red-600";
    case "high":
      return "border-orange-200 bg-orange-50 text-orange-600";
    case "normal":
      return "border-blue-200 bg-blue-50 text-blue-600";
    case "low":
      return "border-emerald-200 bg-emerald-50 text-emerald-600";
    default:
      return "border-slate-200 bg-slate-50 text-slate-500";
  }
};

const normalizeItem = (item = {}) => {
  const normalized = {
    production_note_item_id: item.production_note_item_id,
    product_name: item.product_name || item.product_name_snapshot || "-",
    product_code: item.product_code || item.product_code_snapshot || "-",
    series: item.series || item.brand_snapshot || item.brand || "-",
    weight: item.weight ?? "-",
    fg_code: item.fg_code ?? "-",
    production_note_qty: toNumber(item.production_note_qty),
    available_stock_qty: toNumber(item.available_stock_qty),
    saipl_mfg_qty: toNumber(item.saipl_mfg_qty),
    pmk_procure_qty: toNumber(item.pmk_procure_qty),
    previous_produced_qty: toNumber(item.produced_qty),
    previous_procured_qty: toNumber(item.procured_qty),
    new_produced_qty: "",
    new_procured_qty: "",
    produced_qty: toNumber(item.produced_qty),
    procured_qty: toNumber(item.procured_qty),
    ready_qty: toNumber(item.ready_qty),
    pending_qty: toNumber(item.pending_qty),
    expected_ready_date: dateValue(item.expected_ready_date),
    production_status: item.production_status || "not_started",
    priority: item.priority || "normal",
    remarks: item.remarks || "",
  };
  normalized.ready_qty = calculateReadyQty(normalized);
  normalized.pending_qty = calculatePendingQty(normalized);
  normalized.production_status = calculateProductionStatus(normalized);
  return normalized;
};

const SummaryMetric = ({ index, icon: Icon, label, value, tone = "slate" }) => {
  const toneClass = {
    orange: "bg-orange-50 text-orange-600",
    green: "bg-emerald-50 text-emerald-600",
    red: "bg-red-50 text-red-600",
    blue: "bg-blue-50 text-blue-600",
    slate: "bg-slate-50 text-slate-500",
  }[tone];
  return (
    <div
      className={`flex items-center gap-2 rounded-lg ${index != 1 ? "border-l" : ""} border-slate-200 bg-white px-3 py-2`}
    >
      <span
        className={`grid h-8 w-8 place-items-center rounded-full ${toneClass}`}
      >
        <Icon size={15} />
      </span>
      <span className="min-w-0">
        <span className="block text-[11px] font-medium text-slate-400">
          {label}
        </span>
        <span className="block truncate text-sm font-bold text-slate-800">
          {value}
        </span>
      </span>
    </div>
  );
};

const ProductionSummaryStrip = ({ totals, productionCode }) => {
  const metrics = [
    {
      label: "Order Qty",
      value: formatNumber(totals.orderQty),
      tone: "text-slate-800",
    },
    {
      label: "Stock Qty",
      value: formatNumber(totals.stockQty),
      tone: "text-emerald-600",
    },
    {
      label: "SAIPL Mfg",
      value: formatNumber(totals.saiplQty),
      tone: "text-orange-600",
    },
    {
      label: "Produced",
      value: formatNumber(totals.producedQty),
      tone: "text-blue-600",
    },
    {
      label: "Outsource Qty",
      value: formatNumber(totals.pmkQty),
      tone: "text-amber-600",
    },
    {
      label: "Procured",
      value: formatNumber(totals.procuredQty),
      tone: "text-amber-600",
    },
  ];

  return (
    <>
      <div
        className={`grid ${productionGrid} items-stretch gap-1.5  bg-white px-2`}
      >
        <div className="col-span-2 min-w-0 self-center py-2 text-[10px] text-slate-500">
          Total Items{" "}
          <span className="ml-1 font-semibold text-slate-800">
            {totals.totalItems}
          </span>
        </div>
        <div></div>
        {metrics.map((metric) => (
          <div
            key={metric.label}
            title={`${metric.label}: ${metric.value}`}
            aria-label={`${metric.label}: ${metric.value}`}
            className="min-w-0 border-l border-slate-100 px-1 py-3 text-center"
          >
            <div
              className={`truncate text-sm font-semibold tabular-nums ${metric.tone}`}
            >
              {metric.value}
            </div>
          </div>
        ))}
        <div
          className="border-l border-slate-100 px-1 py-2 text-center text-sm font-semibold tabular-nums leading-tight"
          aria-label={`Ready: ${formatNumber(totals.readyQty)}, Pending: ${formatNumber(totals.pendingQty)}`}
        >
          <div className="text-emerald-600">
            {formatNumber(totals.readyQty)}
          </div>
          <div className="text-red-500">{formatNumber(totals.pendingQty)}</div>
        </div>
        <span />
      </div>
      <section
        className=" px-2 py-3 text-xs leading-relaxed text-slate-600"
        aria-live="polite"
      >
        <h3 className="mb-2 font-semibold text-slate-800">
          Production summary for {productionCode || "-"}
        </h3>
        <ul className="list-disc space-y-1 pl-4">
          <li>
            Total quantity:{" "}
            <span className="font-semibold text-slate-800">
              {formatNumber(totals.orderQty)} batteries
            </span>{" "}
            across {formatNumber(totals.totalItems)} item lines.
          </li>
          <li>
            Allocated from available stock:{" "}
            <span className="font-semibold text-emerald-600">
              {formatNumber(totals.stockQty)} batteries
            </span>
            .
          </li>
          <li>
            In-house manufacturing:{" "}
            <span className="font-semibold text-orange-600">
              {formatNumber(totals.saiplQty)} batteries planned
            </span>
            ;{" "}
            <span className="font-semibold text-blue-600">
              {formatNumber(totals.producedQty)} produced
            </span>
            , including the current update.
          </li>
          <li>
            Outsourcing:{" "}
            <span className="font-semibold text-amber-600">
              {formatNumber(totals.pmkQty)} batteries planned
            </span>
            ;{" "}
            <span className="font-semibold text-amber-600">
              {formatNumber(totals.procuredQty)} procured
            </span>
            , including the current update.
          </li>
          <li>
            Ready quantity:{" "}
            <span className="font-semibold text-emerald-600">
              {formatNumber(totals.readyQty)} batteries
            </span>
            .
          </li>
          <li>
            {totals.pendingQty > 0 ? (
              <>
                <span className="font-semibold text-red-500">
                  {formatNumber(totals.pendingQty)} batteries
                </span>{" "}
                remain pending for production or procurement.
              </>
            ) : (
              "All quantities are ready."
            )}
          </li>
        </ul>
      </section>
    </>
  );
};

const AddQtyCell = ({
  value,
  previousValue,
  totalValue,
  tone = "orange",
  onChange,
}) => {
  const toneClass =
    {
      orange: "border-orange-200 bg-orange-50/40 focus:border-orange-400",
      emerald: "border-emerald-200 bg-emerald-50/40 focus:border-emerald-400",
      red: "border-red-200 bg-red-50/40 focus:border-red-400",
      amber: "border-amber-200 bg-amber-50/40 focus:border-amber-400",
    }[tone] || "border-slate-200 bg-slate-50 focus:border-slate-400";

  return (
    <div className="min-w-0">
      <div className="mb-0.5 flex items-center justify-between gap-1 text-[8px] leading-none">
        <span className="truncate text-slate-400">
          Old {formatNumber(previousValue)}
        </span>
        <span className="truncate font-bold text-slate-600">
          Tot {formatNumber(totalValue)}
        </span>
      </div>
      <input
        type="number"
        min="0"
        value={value ?? ""}
        placeholder="+"
        onChange={onChange}
        className={`h-6 min-w-0 w-full rounded-md border px-1 text-center text-[10px] outline-none focus:bg-white ${toneClass}`}
      />
    </div>
  );
};

function ProductionForm({ isOpen, onClose, selectedOrder, onAfterSave }) {
  const [order, setOrder] = useState(null);
  const [items, setItems] = useState([]);
  const [fetching, setFetching] = useState(false);
  const [saving, setSaving] = useState(false);
  const [rowErrors, setRowErrors] = useState({});

  const totals = useMemo(
    () =>
      items.reduce(
        (acc, item) => {
          acc.totalItems += 1;
          acc.orderQty += toNumber(item.production_note_qty);
          acc.stockQty += toNumber(item.available_stock_qty);
          acc.saiplQty += toNumber(item.saipl_mfg_qty);
          acc.pmkQty += toNumber(item.pmk_procure_qty);
          acc.producedQty += getTotalProducedQty(item);
          acc.procuredQty += getTotalProcuredQty(item);
          acc.readyQty += calculateReadyQty(item);
          acc.pendingQty += calculatePendingQty(item);
          return acc;
        },
        {
          totalItems: 0,
          orderQty: 0,
          stockQty: 0,
          saiplQty: 0,
          pmkQty: 0,
          producedQty: 0,
          procuredQty: 0,
          readyQty: 0,
          pendingQty: 0,
        },
      ),
    [items],
  );

  const fetchOrder = async () => {
    if (!selectedOrder?.production_note_id) return;
    try {
      setFetching(true);
      const res = await getProductionOrderDetails(
        selectedOrder.production_note_id,
      );
      if (!res.success) {
        toast.error(res.message || "Unable to fetch production details");
        return;
      }
      const data = res.data?.data || res.data || {};
      setOrder(data);
      setItems((data.items || []).map(normalizeItem));
      setRowErrors({});
    } catch (error) {
      toast.error(error.message || "Unable to fetch production details");
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    if (isOpen) fetchOrder();
    if (!isOpen) {
      setOrder(null);
      setItems([]);
      setRowErrors({});
    }
  }, [isOpen, selectedOrder?.production_note_id]);

  const updateItem = (index, field, value) => {
    setRowErrors((current) => {
      if (!current[index]) return current;
      const next = { ...current };
      delete next[index];
      return next;
    });
    setItems((current) =>
      current.map((item, itemIndex) => {
        if (itemIndex !== index) return item;
        const numericFields = ["new_produced_qty", "new_procured_qty"];
        const next = {
          ...item,
          [field]: numericFields.includes(field)
            ? value === ""
              ? ""
              : toNumber(value)
            : value,
        };
        if (field === "production_status" && value !== "hold")
          next.production_status = calculateProductionStatus({
            ...next,
            production_status: "",
          });
        if (numericFields.includes(field))
          next.production_status = calculateProductionStatus(next);
        next.ready_qty = calculateReadyQty(next);
        next.pending_qty = calculatePendingQty(next);
        return next;
      }),
    );
  };

  const validateItems = () => {
    const errors = {};
    items.forEach((item, index) => {
      const producedQty = getTotalProducedQty(item);
      const procuredQty = getTotalProcuredQty(item);
      const readyQty = calculateReadyQty(item);

      if (producedQty > toNumber(item.saipl_mfg_qty))
        errors[index] = {
          message: `${item.product_name}: Total produced qty cannot be greater than SAIPL MFG qty.`,
        };
      else if (procuredQty > toNumber(item.pmk_procure_qty))
        errors[index] = {
          message: `${item.product_name}: Total procured qty cannot be greater than PMK qty.`,
        };
      else if (readyQty > toNumber(item.production_note_qty))
        errors[index] = {
          message: `${item.product_name}: Ready qty cannot be greater than order qty.`,
        };
    });

    return errors;
  };

  const buildProductionPayloadItem = (item) => {
    const producedQty = getTotalProducedQty(item);
    const procuredQty = getTotalProcuredQty(item);
    const nextItem = {
      ...item,
      produced_qty: producedQty,
      procured_qty: procuredQty,
    };

    return {
      ...nextItem,
      ready_qty: calculateReadyQty(nextItem),
      pending_qty: calculatePendingQty(nextItem),
      production_status: calculateProductionStatus(nextItem),
    };
  };

  const handleSave = async () => {
    const validationErrors = validateItems();
    setRowErrors(validationErrors);
    const firstError = Object.values(validationErrors)[0]?.message;
    if (firstError) {
      toast.error(firstError);
      return;
    }
    try {
      setSaving(true);
      const productionItems = items.map(buildProductionPayloadItem);
      const res = await saveOrderProduction({
        orderId: selectedOrder.production_note_id,
        items: productionItems,
      });
      if (!res.success) {
        toast.error(res.message || "Unable to save production");
        return;
      }
      toast.success(res.message || "Production updated successfully");
      onAfterSave?.();
      onClose?.();
    } catch (error) {
      toast.error(error.message || "Unable to save production");
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <FlyoutPanel
      isOpen={isOpen}
      onClose={onClose}
      title="Production"
      subtitle={
        order?.production_note_no
          ? `${order.production_note_no} • ${order.customer_name || "Customer"}`
          : "Update production item rows"
      }
      panelClassName="!w-[1000px] max-w-full"
      closeButton={
        <button
          className="flyout-close"
          onClick={onClose}
          aria-label="Close panel"
        >
          <X size={18} />
        </button>
      }
      footer={
        <div className="flex w-full items-center justify-end gap-2 bg-white px-4 py-2">
          <div className="flex items-center gap-2">
            <ActionButton
              type="button"
              variant="flyoutSecondary"
              disabled={saving}
              onClick={onClose}
            >
              Cancel
            </ActionButton>
            <ActionButton
              type="button"
              variant="flyoutPrimary"
              disabled={saving || fetching}
              onClick={handleSave}
            >
              {saving ? (
                <Spinner size="sm" />
              ) : (
                <>
                  <Save size={14} /> Save Update
                </>
              )}
            </ActionButton>
          </div>
        </div>
      }
    >
      <div className="flex h-full min-h-0 flex-col overflow-hidden bg-slate-50/70 px-3 py-1.5">
        {fetching ? (
          <div className="grid h-full place-items-center">
            <Spinner />
          </div>
        ) : (
          <>
            <section className="mb-1.5 shrink-0 rounded-sm border border-slate-100 bg-white p-3 shadow-sm">
              <div className="grid gap-3 lg:grid-cols-4">
                <SummaryMetric
                  index={1}
                  icon={ShoppingBag}
                  label="Production Code"
                  value={order?.production_code || "-"}
                  tone="orange"
                />
                <SummaryMetric
                  index={2}
                  icon={PackageCheck}
                  label="Customer"
                  value={order?.customer_name || "-"}
                  tone="slate"
                />
                <SummaryMetric
                  index={3}
                  icon={CalendarDays}
                  label="Expected Date"
                  value={dateValue(order?.expected_delivery_date) || "-"}
                  tone="blue"
                />
                <SummaryMetric
                  index={4}
                  icon={CheckCircle2}
                  label="Production Note Status"
                  value={order?.production_note_status || "planned"}
                  tone="green"
                />
              </div>
            </section>
            <div className="grid min-h-0 flex-1 gap-3 lg:grid-cols-[minmax(0,1fr)]">
              <section className="flex min-h-0 min-w-0 flex-col overflow-hidden rounded-sm border border-slate-100 bg-white shadow-sm">
                <div className="px-3 min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-auto [scrollbar-width:thin]">
                  <div
                    className={`grid ${productionGrid} items-center gap-1.5 border-b border-slate-200 bg-slate-50 px-2 py-2 text-[8px] font-bold uppercase leading-tight tracking-wide text-slate-500`}
                  >
                    <span>#</span>
                    <span>Product / Model</span>
                    <span>Status</span>
                    <span className="text-center">Order</span>
                    <span className="text-center">Stock</span>
                    <span className="text-center">SAIPL</span>
                    <span className="text-center">Produced</span>
                    <span className="text-center">Out Source</span>
                    <span className="text-center">Procured</span>
                    <span className="text-center">Ready / Pending</span>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {items.map((item, index) => (
                      <div
                        key={item.production_note_item_id ?? index}
                        className={`grid ${productionGrid} items-center gap-1.5 px-2 py-1.5 text-[10px] text-slate-700 transition hover:bg-slate-50/70`}
                      >
                        <span className="font-semibold text-slate-500">
                          {index + 1}
                        </span>
                        <div className="min-w-0">
                          <div className="truncate font-semibold text-slate-800">
                            {item.product_name}
                          </div>
                          <div className="truncate text-[8px] text-slate-400">
                            • {item.series || "-"} • {item.product_code || "-"}{" "}
                            • {item.weight || 0}Kg • {item.fg_code || "-"}
                          </div>
                        </div>
                        <select
                          value={item.production_status ?? ""}
                          onChange={(event) =>
                            updateItem(
                              index,
                              "production_status",
                              event.target.value,
                            )
                          }
                          className={`h-6 min-w-0 w-full rounded-md border px-1 text-[8px] font-semibold outline-none ${getStatusClass(item.production_status)}`}
                        >
                          {statusOptions.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                        <span className="rounded bg-blue-50 px-1 py-1 text-center font-semibold text-blue-600">
                          {formatNumber(item.production_note_qty)}
                        </span>
                        <span className="rounded bg-emerald-50 px-1 py-1 text-center font-semibold text-emerald-600">
                          {formatNumber(item.available_stock_qty)}
                        </span>
                        <span className="rounded bg-orange-50 px-1 py-1 text-center font-semibold text-orange-600">
                          {formatNumber(item.saipl_mfg_qty)}
                        </span>
                        <AddQtyCell
                          tone="orange"
                          value={item.new_produced_qty}
                          previousValue={item.previous_produced_qty}
                          totalValue={getTotalProducedQty(item)}
                          onChange={(event) =>
                            updateItem(
                              index,
                              "new_produced_qty",
                              event.target.value,
                            )
                          }
                        />
                        <span className="rounded bg-amber-50 px-1 py-1 text-center font-semibold text-amber-600">
                          {formatNumber(item.pmk_procure_qty)}
                        </span>
                        <AddQtyCell
                          tone="amber"
                          value={item.new_procured_qty}
                          previousValue={item.previous_procured_qty}
                          totalValue={getTotalProcuredQty(item)}
                          onChange={(event) =>
                            updateItem(
                              index,
                              "new_procured_qty",
                              event.target.value,
                            )
                          }
                        />
                        <div className="text-center leading-tight">
                          <div className="font-bold text-emerald-600">
                            {formatNumber(item.ready_qty)}
                          </div>
                          <div className="font-bold text-red-500">
                            {formatNumber(item.pending_qty)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <ProductionSummaryStrip
                    totals={totals}
                    productionCode={order?.production_code}
                  />
                </div>
              </section>
            </div>
          </>
        )}
      </div>
    </FlyoutPanel>
  );
}

export default ProductionForm;
