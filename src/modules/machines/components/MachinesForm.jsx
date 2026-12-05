import { X } from "lucide-react";
import FlyoutPanel from "@components/ui/FlyoutPanel";
import ActionButton from "@components/ui/ActionButton";
import Spinner from "@components/ui/Spinner";
import DynamicModuleForm from "@components/ui/DynamicModuleForm";
import { machinesModuleSchema } from "../data/module.schema";
import { useMachinesForm } from "../hooks/useMachinesForm";

function MachinesForm({
  isOpen,
  onClose,
  selectedMachines,
  onAfterSave,
  menu_id,
}) {
  const {
    loading,
    loadFailed,
    fetchingMachines,
    formData,
    errors,
    handleClose,
    handleChange,
    handleSave,
  } = useMachinesForm({
    isOpen,
    onClose,
    selectedMachines,
    onAfterSave,
  });

  if (!isOpen) {
    return null;
  }

  return (
    <FlyoutPanel
      isOpen={isOpen}
      onClose={handleClose}
      panelClassName="!w-[640px] max-w-full"
      title={selectedMachines ? "Edit Machine" : "Create Machine"}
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
            disabled={loading || fetchingMachines}
            variant="flyoutSecondary"
            onClick={handleClose}
          >
            Cancel
          </ActionButton>
          <ActionButton
            className={loading ? "bg-purple-200 cursor-not-allowed" : ""}
            disabled={loading || fetchingMachines || loadFailed}
            variant="flyoutSecondary"
            onClick={handleSave}
          >
            {loading || fetchingMachines ? <Spinner /> : null} Save
          </ActionButton>
        </div>
      }
    >
      <div className="flyout-form-shell">
        <div className="ws-main-container">
          {fetchingMachines ? (
            <div className="p-5 text-center">
              <Spinner />
            </div>
          ) : (
            <div className="rounded-xl bg-white px-4 py-3">
              <DynamicModuleForm
                sections={machinesModuleSchema.form.sections.map((section) => ({
                  ...section,
                  fields: section.fields.map((field) => ({
                    ...field,
                    readOnly:
                      Boolean(selectedMachines) &&
                      field.name === machinesModuleSchema.primaryKey,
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

export default MachinesForm;
