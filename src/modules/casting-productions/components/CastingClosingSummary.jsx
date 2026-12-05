import CastingReadingHistory from "./CastingReadingHistory";
import { closingFields } from "../data/castingClosing.config";
import { displayReadingDate } from "../utils/castingReadings.utils";

export default function CastingClosingSummary({
  context,
  selectedReading,
  onView,
}) {
  return (
    <div className="min-w-0 space-y-4">
      <div className="grid grid-cols-2 gap-2">
        {["production", "qc"].map((type) => (
          <div
            key={type}
            className="rounded border border-slate-200 bg-slate-50 p-2.5 text-xs"
          >
            <div className="font-semibold capitalize">
              {type === "qc" ? "QC" : type} readings
            </div>
            <div className="mt-1">
              {context.summary[type].count} recorded ·{" "}
              <span
                className={
                  context.summary[type].deviations
                    ? "text-red-600"
                    : "text-slate-500"
                }
              >
                {context.summary[type].deviations} deviations
              </span>
            </div>
          </div>
        ))}
      </div>
      {context.closing && (
        <section className="rounded border border-slate-200 p-3">
          <h3 className="text-sm font-semibold">Production closing summary</h3>
          <dl className="mt-2 grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
            {closingFields.map((field) => (
              <div key={field.name}>
                <dt className="text-slate-500">{field.label}</dt>
                <dd className="font-semibold">
                  {context.closing[field.name] ?? "—"}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-2 text-xs text-slate-500">
            Closed by {context.closing.closed_by_name || "—"} ·{" "}
            {displayReadingDate(context.closing.closed_at)}
          </p>
          {context.closing.remarks && (
            <p className="mt-2 whitespace-pre-wrap break-words text-xs">
              {context.closing.remarks}
            </p>
          )}
        </section>
      )}
      <CastingReadingHistory
        history={context.checks}
        pagination={{ total: context.checks.length, hasMore: false }}
        selectedReading={selectedReading}
        onView={onView}
      />
    </div>
  );
}
