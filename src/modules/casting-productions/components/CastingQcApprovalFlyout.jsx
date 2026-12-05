import TextArea from "@formInputs/TextArea";
import ActionButton from "@components/ui/ActionButton";
import { useCastingClosing } from "../hooks/useCastingClosing";
import { qcRemarksField } from "../data/castingClosing.config";
import { displayReadingDate } from "../utils/castingReadings.utils";
import CastingClosingLayout from "./CastingClosingLayout";
import CastingClosingSummary from "./CastingClosingSummary";

export default function CastingQcApprovalFlyout({
  batch,
  onClose,
  onAfterSave,
}) {
  const model = useCastingClosing({
    batchId: batch.batch_id,
    mode: "qc",
    onClose,
    onAfterSave,
  });
  const { context } = model;
  const disabled = model.saving || model.loading || !model.canSubmit;
  return (
    <CastingClosingLayout
      title="Batch QC Approval"
      batch={batch}
      model={model}
      footer={
        model.canSubmit && (
          <>
            <ActionButton
              type="button"
              variant="flyoutSecondary"
              disabled={disabled}
              onClick={() => model.handleSave("rejected")}
            >
              Reject batch
            </ActionButton>
            <ActionButton
              type="button"
              variant="flyoutPrimary"
              disabled={disabled || !context?.summary.can_approve}
              onClick={() => model.handleSave("approved")}
            >
              {model.saving ? "Saving…" : "Approve batch"}
            </ActionButton>
          </>
        )
      }
    >
      {context && (
        <>
          <section className="space-y-3 rounded border border-slate-200 p-3">
            <div className="flex flex-wrap justify-between gap-2 text-sm font-semibold">
              <h3>QC decision</h3>
              <span className="capitalize text-slate-600">
                {context.decisions[0]?.decision || "Awaiting approval"}
              </span>
            </div>
            <div className="space-y-2 text-xs">
              <p
                className={
                  context.closing ? "text-emerald-700" : "text-red-600"
                }
              >
                {context.closing
                  ? "✓ Production closed"
                  : "Production closing record is required"}
              </p>
              <p
                className={
                  context.summary.qc_complete
                    ? "text-emerald-700"
                    : "text-amber-700"
                }
              >
                {context.summary.qc_complete
                  ? "✓ Configured QC parameters recorded within limits"
                  : "Configured QC checks are missing, incomplete or outside limits"}
              </p>
              <p
                className={
                  context.summary.qc_failed
                    ? "rounded bg-red-50 p-2 text-red-700"
                    : "text-emerald-700"
                }
              >
                {context.summary.qc_failed
                  ? "Failed QC reading: approval is blocked for the entire batch. Record a rejection reason below."
                  : "No failed QC readings recorded"}
              </p>
              <p className="text-slate-500">
                This checklist checks saved parameters and readings, not
                scheduled inspection-slot completion.
              </p>
            </div>
            {model.canSubmit && (
              <>
                <TextArea
                  field={{ ...qcRemarksField, disabled }}
                  value={model.formData.remarks}
                  onChange={model.handleChange}
                />
                {model.errors.remarks && (
                  <p role="alert" className="text-xs text-red-600">
                    {model.errors.remarks}
                  </p>
                )}
                <p className="text-xs text-slate-500">
                  The final decision applies to the whole batch and locks
                  further readings.
                </p>
              </>
            )}
            {!model.canSubmit && !context.decisions.length && (
              <p className="text-xs text-slate-500">
                Only an authorized QC inspector can record the final decision
                after production closing.
              </p>
            )}
            {context.decisions.map((decision) => (
              <div
                key={decision.decision_id}
                className="rounded bg-slate-50 p-2 text-xs"
              >
                <strong className="capitalize">{decision.decision}</strong> ·{" "}
                {decision.decided_by_name || "—"} ·{" "}
                {displayReadingDate(decision.decided_at)}
                <p className="mt-1 whitespace-pre-wrap break-words">
                  {decision.remarks}
                </p>
              </div>
            ))}
          </section>
          <CastingClosingSummary
            context={context}
            selectedReading={model.selectedReading}
            onView={model.handleView}
          />
        </>
      )}
    </CastingClosingLayout>
  );
}
