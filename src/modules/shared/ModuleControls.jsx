import { CirclePlus, Trash2, RefreshCcw, Columns3 } from "lucide-react";
import { useModuleColumns } from "@context/ModuleColumnsContext";
import ActionButton from "../../components/ui/ActionButton";
import Spinner from "../../components/ui/Spinner";
function ModuleControls({
  loading,
  onCreate,
  canRefresh = true,
  onRefresh,
  onDeleteSelected,
  showDelete,
  deleteDisabled,
  deleteLabel = "Delete Selected",
  deleting,
  selectedLabel = "4 Selected",
  resultsLabel = "120 Results",
  createLabel = "Add New",
  filter,
  children,
  showTraditional = true,
  canCreate = true,
  canDelete = true,
}) {
  const columns = useModuleColumns();
  return (
    <div className="module-controls">
      {showTraditional && (
        <div className="module-header-actions">
          {columns?.openColumns && (
            <ActionButton
              className="bg-white! shadow-xs!"
              onClick={columns.openColumns}
              title="Manage Columns"
            >
              <Columns3 size={15} className="text-gray-500" />
            </ActionButton>
          )}
          {canRefresh && (
            <ActionButton className="bg-white! shadow-xs!" onClick={onRefresh}>
              {loading ? (
                <Spinner />
              ) : (
                <RefreshCcw className="text-gray-500" size={15} />
              )}
            </ActionButton>
          )}
          {canCreate && (
            <ActionButton variant="primary" onClick={onCreate}>
              <CirclePlus size={16} />
              {createLabel}
            </ActionButton>
          )}

          {children}
        </div>
      )}

      <div className="module-toolbar-row">
        <div className="module-toolbar-left">
          <div className="flex gap-4">
            {showTraditional && (
              <>
                {canDelete && showDelete && (
                  <ActionButton
                    onClick={onDeleteSelected}
                    disabled={deleteDisabled}
                    className="border-none! p-0!"
                  >
                    {deleting ? (
                      <Spinner />
                    ) : (
                      <Trash2 size={15} color="var(--primary)" />
                    )}
                    {/* {deleteLabel} */}
                  </ActionButton>
                )}
              </>
            )}
            {filter}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ModuleControls;
