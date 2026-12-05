import Input from "@formInputs/Input";
import TextArea from "@formInputs/TextArea";
import ActionButton from "@components/ui/ActionButton";
import { useCastingClosing } from "../hooks/useCastingClosing";
import {
  closingFields,
  closingRemarksField,
} from "../data/castingClosing.config";
import CastingClosingLayout from "./CastingClosingLayout";
import CastingClosingSummary from "./CastingClosingSummary";

export default function CastingBatchClosingFlyout({
  batch,
  onClose,
  onAfterSave,
}) {
  const model = useCastingClosing({
    batchId: batch.batch_id,
    mode: "close",
    onClose,
    onAfterSave,
  });
  const disabled = model.saving || model.loading || !model.canSubmit;
  return (
    <CastingClosingLayout
      title="Close Production Batch"
      batch={batch}
      model={model}
      footer={
        model.canSubmit && (
          <ActionButton
            type="button"
            variant="flyoutPrimary"
            disabled={disabled}
            onClick={() => model.handleSave()}
          >
            {model.saving ? "Closing…" : "Close batch"}
          </ActionButton>
        )
      }
    >
      {model.context && (
        <>
          {!model.context.closing && (
            <section className="space-y-3 rounded border border-slate-200 p-3">
              <h3 className="text-sm font-semibold">Batch closing summary</h3>
              <p className="text-xs text-slate-500">
                Total production includes scrap grids. Enter 0 if no scrap or
                dross was collected. Closing production does not approve the
                batch.
              </p>
              {!model.canSubmit && (
                <p role="status" className="text-xs text-amber-700">
                  Only an authorized production manager can close an open batch.
                </p>
              )}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {closingFields.map((field) => (
                  <Input
                    key={field.name}
                    field={field}
                    value={model.formData[field.name]}
                    error={model.errors[field.name]}
                    onChange={model.handleChange}
                    disabled={disabled}
                    min="0"
                    step="0.001"
                  />
                ))}
              </div>
              <TextArea
                field={{ ...closingRemarksField, disabled }}
                value={model.formData.remarks}
                onChange={model.handleChange}
              />
              {model.errors.remarks && (
                <p role="alert" className="text-xs text-red-600">
                  {model.errors.remarks}
                </p>
              )}
              <p className="text-xs text-slate-500">
                After closing, production entries are locked and the batch
                awaits QC approval.
              </p>
            </section>
          )}
          <CastingClosingSummary
            context={model.context}
            selectedReading={model.selectedReading}
            onView={model.handleView}
          />
        </>
      )}
    </CastingClosingLayout>
  );
}
