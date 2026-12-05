import { useEffect, useState } from "react";
import { useAppSelector, useModuleFilters } from "@store/hooks";
import { getNextSortConfig } from "@utils/sorting";
import DynamicFilter from "@components/dynamic-filter";
import ResizableTable from "@components/table/ResizableTable";
import useMenuPermissions from "@auth/utils/useMenuPermissions";
import ModuleControls from "../shared/ModuleControls";
import ModulePageLayout from "../shared/ModulePageLayout";
import ModulePagination from "../shared/ModulePagination";
import ManufacturingPartsForm from "./components/ManufacturingPartsForm";
import ManufacturingPartsTableRow from "./components/ManufacturingPartsTableRow";
import { manufacturingPartsModuleSchema } from "./data/module.schema";
import { selectPartsRows } from "./data/parts.slice";
import { usePartsModule } from "./hooks/usePartsModule";
import { usePartsTableConfig } from "./hooks/usePartsTableConfig";
import { useLocation } from "react-router-dom";
import BreadCrumb from "@/components/ui/BreadCrumb";

function ManufacturingPartsModulePage({ menu_id }) {
  const menuName = useLocation().pathname;
  const resolvedMenuID =
    menu_id || manufacturingPartsModuleSchema.menu_id || null;
  const permissions = useMenuPermissions(resolvedMenuID);
  const [selectedManufacturingParts, setSelectedManufacturingParts] =
    useState(null);
  const [isFlyoutOpen, setIsFlyoutOpen] = useState(false);

  const manufacturingPartsList = useAppSelector(selectPartsRows);
  const {
    filterState: storedFilterState,
    setSearchText,
    applyFilterPayload,
    setSort,
    clearFilters,
  } = useModuleFilters("parts", manufacturingPartsList);
  const filterState = {
    ...storedFilterState,
    order_by: manufacturingPartsModuleSchema.definitions.some(
      (field) => field.Field === storedFilterState.order_by,
    )
      ? storedFilterState.order_by
      : manufacturingPartsModuleSchema.primaryKey,
  };

  const {
    pagination,
    page,
    loading,
    deleting,
    selectedRowIds,
    handlePageChange,
    getManufacturingPartsList,
    handleToggleRow,
    handleToggleAllRows,
    handleDeleteSelected,
    handleDeleteRow,
  } = usePartsModule({ filterState });

  const {
    sortConfig,
    resolvedColumns,
    defaultVisibleColumnKeys,
    resolvedFilterFields,
  } = usePartsTableConfig({ resolvedMenuID, filterState });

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
    getManufacturingPartsList();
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
        title={manufacturingPartsModuleSchema.title}
        breadCrumb={<BreadCrumb menuName={menuName} />}
        description={manufacturingPartsModuleSchema.description}
        controls={
          <ModuleControls
            canCreate={permissions.canAdd}
            canDelete={permissions.canDelete}
            loading={loading}
            onRefresh={getManufacturingPartsList}
            onCreate={() => {
              setSelectedManufacturingParts(null);
              setIsFlyoutOpen(true);
            }}
            onDeleteSelected={handleDeleteSelected}
            showDelete={selectedRowIds.length > 0}
            deleteDisabled={deleting || loading || selectedRowIds.length === 0}
            deleting={deleting}
            createLabel={"Add Part"}
            filter={
              <DynamicFilter
                filterState={filterState}
                fields={resolvedFilterFields}
                savedFilters={manufacturingPartsModuleSchema.savedFilters}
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
            rows={manufacturingPartsList}
            storageKey="manufacturingParts-module-column-widths"
            defaultVisibleColumnKeys={defaultVisibleColumnKeys}
            sortConfig={sortConfig}
            onSortChange={handleSortChange}
            editRow={
              permissions.canEdit
                ? (manufacturingParts) => {
                    setSelectedManufacturingParts(manufacturingParts);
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
              <ManufacturingPartsTableRow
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

      <ManufacturingPartsForm
        isOpen={isFlyoutOpen}
        onClose={() => {
          setIsFlyoutOpen(false);
          setSelectedManufacturingParts(null);
        }}
        selectedManufacturingParts={selectedManufacturingParts}
        onAfterSave={getManufacturingPartsList}
        menu_id={resolvedMenuID}
      />
    </>
  );
}

export default ManufacturingPartsModulePage;
