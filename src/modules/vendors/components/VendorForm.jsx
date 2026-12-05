import { X } from "lucide-react";
import FlyoutPanel from "@components/ui/FlyoutPanel";
import ActionButton from "@components/ui/ActionButton";
import Spinner from "@components/ui/Spinner";
import DynamicModuleForm from "@components/ui/DynamicModuleForm";
import { vendorModuleSchema } from "../data/module.schema";
import { useVendorForm } from "../hooks/useVendorForm";

function VendorForm({ isOpen, onClose, selectedVendor, onAfterSave, menu_id }) {
  const {
    loading,
    loadFailed,
    fetchingVendor,
    formData,
    errors,
    handleClose,
    handleChange,
    handleSave,
  } = useVendorForm({
    isOpen,
    onClose,
    selectedVendor,
    onAfterSave,
  });

  if (!isOpen) {
    return null;
  }

  return (
    <FlyoutPanel
      isOpen={isOpen}
      panelClassName="!w-[540px] max-w-full"
      onClose={handleClose}
      title={selectedVendor ? "Edit Vendors" : "Create Vendors"}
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
            disabled={loading || fetchingVendor}
            variant="flyoutSecondary"
            onClick={handleClose}
          >
            Cancel
          </ActionButton>
          <ActionButton
            className={loading ? "bg-purple-200 cursor-not-allowed" : ""}
            disabled={loading || fetchingVendor || loadFailed}
            variant="flyoutPrimary"
            onClick={handleSave}
          >
            {loading || fetchingVendor ? <Spinner /> : null} Save
          </ActionButton>
        </div>
      }
    >
      <div className="flyout-form-shell">
        <div className="ws-main-container">
          {fetchingVendor ? (
            <div className="p-5 text-center">
              <Spinner />
            </div>
          ) : (
            <div className="rounded-xl bg-white px-4 py-3">
              <DynamicModuleForm
                sections={vendorModuleSchema.form.sections.map((section) => ({
                  ...section,
                  fields: section.fields.map((field) => ({
                    ...field,
                    readOnly:
                      Boolean(selectedVendor) &&
                      field.name === vendorModuleSchema.primaryKey,
                  })),
                }))}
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

export default VendorForm;
