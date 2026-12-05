import { X } from "lucide-react";
import FlyoutPanel from "@components/ui/FlyoutPanel";
import ActionButton from "@components/ui/ActionButton";
import { BatchReadingDetails } from "./BatchReadingDetails";

export default function CastingClosingLayout({
  title,
  batch,
  model,
  footer,
  children,
}) {
  return (
    <FlyoutPanel
      isOpen
      onClose={model.handleClose}
      title={title}
      subtitle={batch?.batch_number}
      panelClassName="!w-[1040px] max-w-full"
      loading={model.loading}
      closeButton={
        <button
          type="button"
          aria-label="Close panel"
          className="flyout-close"
          onClick={model.handleClose}
          disabled={model.saving}
        >
          <X size={18} />
        </button>
      }
      footer={
        <div className="flex w-full flex-wrap justify-end gap-2">
          <ActionButton
            type="button"
            variant="flyoutSecondary"
            disabled={model.saving}
            onClick={model.handleClose}
          >
            Cancel
          </ActionButton>
          {footer}
        </div>
      }
    >
      {model.error && (
        <div
          role="alert"
          className="m-3 rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {model.error}{" "}
          <ActionButton
            type="button"
            onClick={model.handleRefresh}
            disabled={model.loading}
          >
            Retry
          </ActionButton>
        </div>
      )}
      {model.context && (
        <div className="grid min-w-0 grid-cols-1 lg:grid-cols-3">
          <aside className="hidden min-w-0 border-r border-slate-200 bg-slate-50 p-3 lg:block">
            <BatchReadingDetails context={model.context} />
          </aside>
          <details className="border-b border-slate-200 bg-slate-50 p-3 lg:hidden">
            <summary className="cursor-pointer text-sm font-semibold">
              Batch, machine, material & vendor
            </summary>
            <div className="mt-2">
              <BatchReadingDetails context={model.context} />
            </div>
          </details>
          <div className="min-w-0 space-y-4 p-3 lg:col-span-2">{children}</div>
        </div>
      )}
    </FlyoutPanel>
  );
}
