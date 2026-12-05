import { useEffect, useState } from "react";
import { useAppSelector, useModuleFilters } from "@store/hooks";
import { getNextSortConfig } from "@utils/sorting";
import DynamicFilter from "@components/dynamic-filter";
import ResizableTable from "@components/table/ResizableTable";
import useMenuPermissions from "@auth/utils/useMenuPermissions";
import ModuleControls from "../shared/ModuleControls";
import ModulePageLayout from "../shared/ModulePageLayout";
import ModulePagination from "../shared/ModulePagination";
import ParametersForm from "./components/ParametersForm";
import ParametersTableRow from "./components/ParametersTableRow";
import { parametersModuleSchema } from "./data/module.schema";
import { selectParametersRows } from "./data/parameters.slice";
import { useParametersModule } from "./hooks/useParametersModule";
import { useParametersTableConfig } from "./hooks/useParametersTableConfig";
import { useLocation } from "react-router-dom";
import BreadCrumb from "@/components/ui/BreadCrumb";

function ParametersModulePage({ menu_id }) {
  const menuName = useLocation().pathname;
  const resolvedMenuID = menu_id || parametersModuleSchema.menu_id || null;
  const permissions = useMenuPermissions(resolvedMenuID);
  const [selectedParameters, setSelectedParameters] = useState(null);
  const [isFlyoutOpen, setIsFlyoutOpen] = useState(false);

  const parametersList = useAppSelector(selectParametersRows);
  const {
    filterState: storedFilterState,
    setSearchText,
    applyFilterPayload,
    setSort,
    clearFilters,
  } = useModuleFilters("parameters", parametersList);
  const filterState = {
    ...storedFilterState,
    order_by: parametersModuleSchema.definitions.some(
      (field) => field.Field === storedFilterState.order_by,
    )
      ? storedFilterState.order_by
      : parametersModuleSchema.primaryKey,
  };

  const {
    pagination,
    page,
    loading,
    deleting,
    selectedRowIds,
    handlePageChange,
    getParametersList,
    handleToggleRow,
    handleToggleAllRows,
    handleDeleteSelected,
    handleDeleteRow,
  } = useParametersModule({ filterState });

  const {
    sortConfig,
    resolvedColumns,
    defaultVisibleColumnKeys,
    resolvedFilterFields,
  } = useParametersTableConfig({ resolvedMenuID, filterState });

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
    getParametersList();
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
        title={parametersModuleSchema.title}
        breadCrumb={<BreadCrumb menuName={menuName} />}
        description={parametersModuleSchema.description}
        controls={
          <ModuleControls
            canCreate={permissions.canAdd}
            canDelete={permissions.canDelete}
            loading={loading}
            onRefresh={getParametersList}
            onCreate={() => {
              setSelectedParameters(null);
              setIsFlyoutOpen(true);
            }}
            onDeleteSelected={handleDeleteSelected}
            showDelete={selectedRowIds.length > 0}
            deleteDisabled={deleting || loading || selectedRowIds.length === 0}
            deleting={deleting}
            createLabel={"Add Parameters"}
            filter={
              <DynamicFilter
                filterState={filterState}
                fields={resolvedFilterFields}
                savedFilters={parametersModuleSchema.savedFilters}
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
            rows={parametersList}
            storageKey="parameters-module-column-widths"
            defaultVisibleColumnKeys={defaultVisibleColumnKeys}
            sortConfig={sortConfig}
            onSortChange={handleSortChange}
            editRow={
              permissions.canEdit
                ? (parameters) => {
                    setSelectedParameters(parameters);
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
              <ParametersTableRow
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

      <ParametersForm
        isOpen={isFlyoutOpen}
        onClose={() => {
          setIsFlyoutOpen(false);
          setSelectedParameters(null);
        }}
        selectedParameters={selectedParameters}
        onAfterSave={getParametersList}
        menu_id={resolvedMenuID}
      />
    </>
  );
}

export default ParametersModulePage;
