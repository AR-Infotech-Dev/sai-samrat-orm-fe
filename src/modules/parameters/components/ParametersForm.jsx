import { X } from "lucide-react";
import FlyoutPanel from "@components/ui/FlyoutPanel";
import ActionButton from "@components/ui/ActionButton";
import Spinner from "@components/ui/Spinner";
import DynamicModuleForm from "@components/ui/DynamicModuleForm";
import { parametersModuleSchema } from "../data/module.schema";
import { useParametersForm } from "../hooks/useParametersForm";

function ParametersForm({
  isOpen,
  onClose,
  selectedParameters,
  onAfterSave,
  menu_id,
}) {
  const {
    loading,
    loadFailed,
    fetchingParameters,
    formData,
    errors,
    handleClose,
    handleChange,
    handleSave,
  } = useParametersForm({
    isOpen,
    onClose,
    selectedParameters,
    onAfterSave,
  });

  if (!isOpen) {
    return null;
  }

  return (
    <FlyoutPanel
      isOpen={isOpen}
      panelClassName="!w-[340px] max-w-full"
      onClose={handleClose}
      title={selectedParameters ? "Edit Parameters" : "Create Parameters"}
      closeButton={
        <button
          className="flyout-close"
          onClick={handleClose}
          aria-label="Close panel"
        >
          <X size={18} />
        </button>
      }
      footer={
        <div className="flex w-full items-center justify-end gap-3">
          <ActionButton
            disabled={loading || fetchingParameters}
            variant="flyoutSecondary"
            onClick={handleClose}
          >
            Cancel
          </ActionButton>
          <ActionButton
            className={loading ? "bg-purple-200 cursor-not-allowed" : ""}
            disabled={loading || fetchingParameters || loadFailed}
            variant="flyoutPrimary"
            onClick={handleSave}
          >
            {loading || fetchingParameters ? <Spinner /> : null} Save
          </ActionButton>
        </div>
      }
    >
      <div className="flyout-form-shell">
        <div className="ws-main-container">
          {fetchingParameters ? (
            <div className="p-5 text-center">
              <Spinner />
            </div>
          ) : (
            <div className="rounded-xl bg-white px-4 py-3">
              <DynamicModuleForm
                sections={parametersModuleSchema.form.sections.map(
                  (section) => ({
                    ...section,
                    fields: section.fields.map((field) => ({
                      ...field,
                      readOnly:
                        Boolean(selectedParameters) &&
                        field.name === parametersModuleSchema.primaryKey,
                    })),
                  }),
                )}
                values={formData}
                onChange={handleChange}
                errors={errors}
                menuId={menu_id}
              />
            </div>
          )}
        </div>
      </div>
    </FlyoutPanel>
  );
}

export default ParametersForm;
