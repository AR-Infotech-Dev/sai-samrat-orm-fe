import ParameterForm from "@components/parameters/ParameterForm";
import { X } from "lucide-react";
import FlyoutPanel from "@components/ui/FlyoutPanel";
import ActionButton from "@components/ui/ActionButton";
import Spinner from "@components/ui/Spinner";
import DynamicModuleForm from "@components/ui/DynamicModuleForm";
import { manufacturingPartsModuleSchema } from "../data/module.schema";
import { useManufacturingPartsForm } from "../hooks/useManufacturingPartsForm";

function ManufacturingPartsForm({
  isOpen,
  onClose,
  selectedManufacturingParts,
  onAfterSave,
  menu_id,
}) {
  const {
    activeTab,
    setActiveTab,
    parameterGroups,
    handleMoveParameter,
    parameterOptions,
    parametersLoading,
    parametersError,
    handleAddParameter,
    handleRemoveParameter,
    handleParameterChange,
    handleRetryParameters,
    loading,
    loadFailed,
    fetchingManufacturingParts,
    formData,
    errors,
    handleClose,
    handleChange,
    handleSave,
  } = useManufacturingPartsForm({
    isOpen,
    onClose,
    selectedManufacturingParts,
    onAfterSave,
  });

  if (!isOpen) {
    return null;
  }

  return (
    <FlyoutPanel
      isOpen={isOpen}
      onClose={handleClose}
      panelClassName="!w-[660px] max-w-full"
      title={selectedManufacturingParts ? "Edit Part" : "Create Part"}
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
            disabled={loading || fetchingManufacturingParts}
            variant="flyoutSecondary"
            onClick={handleClose}
          >
            Cancel
          </ActionButton>
          <ActionButton
            className={loading ? "bg-purple-200 cursor-not-allowed" : ""}
            disabled={loading || fetchingManufacturingParts || loadFailed}
            variant="flyoutPrimary"
            onClick={handleSave}
          >
            {loading || fetchingManufacturingParts ? <Spinner /> : null} Save
          </ActionButton>
        </div>
      }
    >
      <div className="flyout-form-shell">
        <div className="ws-main-container">
          {fetchingManufacturingParts ? (
            <div className="p-5 text-center">
              <Spinner />
            </div>
          ) : (
            <>
              <div
                role="tablist"
                aria-label="Part configuration"
                className="mb-2 flex flex-wrap border-b border-slate-200 sticky top-0 z-20 bg-[#ffffff]"
              >
                {[
                  { key: "details", label: "Part Details" },
                  {
                    key: "production",
                    label: "Process Parameters",
                    count: parameterGroups.production.rows.length,
                  },
                  {
                    key: "qc",
                    label: "QC Parameters",
                    count: parameterGroups.qc.rows.length,
                  },
                ].map((tab, index, tabs) => (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    id={"part-tab-" + tab.key}
                    aria-selected={activeTab === tab.key}
                    aria-controls={"part-panel-" + tab.key}
                    tabIndex={activeTab === tab.key ? 0 : -1}
                    className={
                      "border-b-2 px-3 py-1.5 text-xs font-bold " +
                      (activeTab === tab.key
                        ? "border-orange-500 text-slate-900"
                        : "border-transparent text-slate-500")
                    }
                    onClick={() => setActiveTab(tab.key)}
                    onKeyDown={(event) => {
                      let next;
                      if (event.key === "ArrowRight")
                        next = (index + 1) % tabs.length;
                      else if (event.key === "ArrowLeft")
                        next = (index + tabs.length - 1) % tabs.length;
                      else if (event.key === "Home") next = 0;
                      else if (event.key === "End") next = tabs.length - 1;
                      else return;
                      event.preventDefault();
                      setActiveTab(tabs[next].key);
                      event.currentTarget.parentElement.children[next].focus();
                    }}
                  >
                    {tab.label}
                    {tab.count !== undefined && (
                      <span className="ml-1 text-slate-400">({tab.count})</span>
                    )}
                  </button>
                ))}
              </div>
              <div className="rounded-xl bg-white px-4 pb-3">
                <div
                  role="tabpanel"
                  id={"part-panel-" + activeTab}
                  aria-labelledby={"part-tab-" + activeTab}
                >
                  {activeTab === "details" ? (
                    <>
                      <DynamicModuleForm
                        sections={manufacturingPartsModuleSchema.form.sections.map(
                          (section) => ({
                            ...section,
                            fields: section.fields.map((field) => ({
                              ...field,
                              readOnly:
                                Boolean(selectedManufacturingParts) &&
                                field.name ===
                                  manufacturingPartsModuleSchema.primaryKey,
                            })),
                          }),
                        )}
                        values={formData}
                        onChange={handleChange}
                        errors={errors}
                        menuId={menu_id}
                      />
                    </>
                  ) : (
                    <ParameterForm
                      checkType={activeTab}
                      rows={parameterGroups[activeTab].rows}
                      rowIndexes={parameterGroups[activeTab].indexes}
                      loading={parametersLoading}
                      loadError={parametersError}
                      errors={errors}
                      disabled={loading}
                      maxRows={
                        100 -
                        (formData.process_parameters?.length || 0) +
                        parameterGroups[activeTab].rows.length
                      }
                      onAdd={() => handleAddParameter(activeTab)}
                      onRemove={(index) =>
                        handleRemoveParameter(
                          parameterGroups[activeTab].indexes[index],
                        )
                      }
                      onChange={(index, key, value, option) =>
                        handleParameterChange(
                          parameterGroups[activeTab].indexes[index],
                          key,
                          value,
                          option,
                        )
                      }
                      onMove={(index) =>
                        handleMoveParameter(
                          parameterGroups[activeTab].indexes[index],
                          activeTab === "qc" ? "production" : "qc",
                        )
                      }
                      onRetry={handleRetryParameters}
                    />
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </FlyoutPanel>
  );
}

export default ManufacturingPartsForm;
