import { useEffect, useState } from "react";
import { useAppSelector, useModuleFilters } from "@store/hooks";
import { getNextSortConfig } from "@utils/sorting";
import DynamicFilter from "@components/dynamic-filter";
import ResizableTable from "@components/table/ResizableTable";
import useMenuPermissions from "@auth/utils/useMenuPermissions";
import ModuleControls from "../shared/ModuleControls";
import ModulePageLayout from "../shared/ModulePageLayout";
import ModulePagination from "../shared/ModulePagination";
import MaterialForm from "./components/MaterialForm";
import MaterialTableRow from "./components/MaterialTableRow";
import { materialModuleSchema } from "./data/module.schema";
import { selectMaterialsRows } from "./data/materials.slice";
import { useMaterialsModule } from "./hooks/useMaterialsModule";
import { useMaterialsTableConfig } from "./hooks/useMaterialsTableConfig";
import { useLocation } from "react-router-dom";
import BreadCrumb from "@/components/ui/BreadCrumb";

function MaterialModulePage({ menu_id }) {
  const menuName = useLocation().pathname;
  const resolvedMenuID = menu_id || materialModuleSchema.menu_id || null;
  const permissions = useMenuPermissions(resolvedMenuID);
  const [selectedMaterial, setSelectedMaterial] = useState(null);
  const [isFlyoutOpen, setIsFlyoutOpen] = useState(false);

  const materialList = useAppSelector(selectMaterialsRows);
  const {
    filterState: storedFilterState,
    setSearchText,
    applyFilterPayload,
    setSort,
    clearFilters,
  } = useModuleFilters("materials", materialList);
  const filterState = {
    ...storedFilterState,
    order_by: materialModuleSchema.definitions.some(
      (field) => field.Field === storedFilterState.order_by,
    )
      ? storedFilterState.order_by
      : materialModuleSchema.primaryKey,
  };

  const {
    pagination,
    page,
    loading,
    deleting,
    selectedRowIds,
    handlePageChange,
    getMaterialList,
    handleToggleRow,
    handleToggleAllRows,
    handleDeleteSelected,
    handleDeleteRow,
  } = useMaterialsModule({ filterState });

  const {
    sortConfig,
    resolvedColumns,
    defaultVisibleColumnKeys,
    resolvedFilterFields,
  } = useMaterialsTableConfig({ resolvedMenuID, filterState });

  const handleSortChange = (columnKey) => {
    const nextSort = getNextSortConfig(sortConfig, columnKey);
    if (page !== 1) {
      handlePageChange(1);
    }
    setSort({
      order_by: nextSort.key,
      order: nextSort.direction.toUpperCase(),
    });
  };

  useEffect(() => {
    getMaterialList();
  }, [
    page,
    filterState.searchText,
    filterState.order,
    filterState.order_by,
    JSON.stringify(filterState.filters),
  ]);

  useEffect(() => {
    if (page !== 1) {
      handlePageChange(1);
    }
  }, [
    filterState.searchText,
    filterState.order,
    filterState.order_by,
    JSON.stringify(filterState.filters),
  ]);

  return (
    <>
      <ModulePageLayout
        title={materialModuleSchema.title}
        breadCrumb={<BreadCrumb menuName={menuName} />}
        description={materialModuleSchema.description}
        controls={
          <ModuleControls
            canCreate={permissions.canAdd}
            canDelete={permissions.canDelete}
            loading={loading}
            onRefresh={getMaterialList}
            onCreate={() => {
              setSelectedMaterial(null);
              setIsFlyoutOpen(true);
            }}
            onDeleteSelected={handleDeleteSelected}
            showDelete={selectedRowIds.length > 0}
            deleteDisabled={deleting || loading || selectedRowIds.length === 0}
            deleting={deleting}
            createLabel={"Add Material"}
            filter={
              <DynamicFilter
                filterState={filterState}
                fields={resolvedFilterFields}
                savedFilters={materialModuleSchema.savedFilters}
                onSearch={setSearchText}
                onApplyFilters={applyFilterPayload}
                onSaveFilter={() => {}}
                onDeleteFilter={() => {}}
                onSelectSavedFilter={() => {}}
                onClearFilters={clearFilters}
              />
            }
          />
        }
        table={
          <ResizableTable
            loading={loading}
            menuId={resolvedMenuID}
            columns={resolvedColumns}
            rows={materialList}
            storageKey="material-module-column-widths"
            defaultVisibleColumnKeys={defaultVisibleColumnKeys}
            sortConfig={sortConfig}
            onSortChange={handleSortChange}
            editRow={
              permissions.canEdit
                ? (material) => {
                    setSelectedMaterial(material);
                    setIsFlyoutOpen(true);
                  }
                : undefined
            }
            onDeleteRow={permissions.canDelete ? handleDeleteRow : undefined}
            allowSelection={permissions.canDelete}
            selectedRowIds={selectedRowIds}
            onToggleRow={handleToggleRow}
            onToggleAllRows={handleToggleAllRows}
            renderRow={(row, index, columns, table) => (
              <MaterialTableRow
                row={row}
                index={index}
                columns={columns}
                table={table}
              />
            )}
          />
        }
        footer={
          <ModulePagination
            pagination={pagination}
            onPageChange={handlePageChange}
          />
        }
      />

      <MaterialForm
        isOpen={isFlyoutOpen}
        onClose={() => {
          setIsFlyoutOpen(false);
          setSelectedMaterial(null);
        }}
        selectedMaterial={selectedMaterial}
        onAfterSave={getMaterialList}
        menu_id={resolvedMenuID}
      />
    </>
  );
}

export default MaterialModulePage;
