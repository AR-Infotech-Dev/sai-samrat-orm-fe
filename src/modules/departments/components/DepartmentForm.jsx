import { X } from "lucide-react";
import FlyoutPanel from "@components/ui/FlyoutPanel";
import ActionButton from "@components/ui/ActionButton";
import Spinner from "@components/ui/Spinner";
import DynamicModuleForm from "@components/ui/DynamicModuleForm";
import { departmentModuleSchema } from "../data/module.schema";
import { useDepartmentForm } from "../hooks/useDepartmentForm";

function DepartmentForm({
  isOpen,
  onClose,
  selectedDepartment,
  onAfterSave,
  menu_id,
}) {
  const {
    loading,
    loadFailed,
    fetchingDepartment,
    formData,
    errors,
    handleClose,
    handleChange,
    handleSave,
  } = useDepartmentForm({
    isOpen,
    onClose,
    selectedDepartment,
    onAfterSave,
  });

  if (!isOpen) {
    return null;
  }

  return (
    <FlyoutPanel
      isOpen={isOpen}
      onClose={handleClose}
      panelClassName="!w-[540px] max-w-full"
      title={selectedDepartment ? "Edit Department" : "Create Department"}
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
            disabled={loading || fetchingDepartment}
            variant="flyoutSecondary"
            onClick={handleClose}
          >
            Cancel
          </ActionButton>
          <ActionButton
            className={loading ? "bg-purple-200 cursor-not-allowed" : ""}
            disabled={loading || fetchingDepartment || loadFailed}
            variant="flyoutSecondary"
            onClick={handleSave}
          >
            {loading || fetchingDepartment ? <Spinner /> : null} Save
          </ActionButton>
        </div>
      }
    >
      <div className="flyout-form-shell">
        <div className="ws-main-container">
          {fetchingDepartment ? (
            <div className="p-5 text-center">
              <Spinner />
            </div>
          ) : (
            <div className="rounded-xl bg-white px-4 py-3">
              <DynamicModuleForm
                sections={departmentModuleSchema.form.sections.map(
                  (section) => ({
                    ...section,
                    fields: section.fields.map((field) => ({
                      ...field,
                      readOnly:
                        Boolean(selectedDepartment) &&
                        field.name === departmentModuleSchema.primaryKey,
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

export default DepartmentForm;
