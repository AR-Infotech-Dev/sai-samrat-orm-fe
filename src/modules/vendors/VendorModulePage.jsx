import { useEffect, useState } from "react";
import { useAppSelector, useModuleFilters } from "@store/hooks";
import { getNextSortConfig } from "@utils/sorting";
import DynamicFilter from "@components/dynamic-filter";
import ResizableTable from "@components/table/ResizableTable";
import useMenuPermissions from "@auth/utils/useMenuPermissions";
import ModuleControls from "../shared/ModuleControls";
import ModulePageLayout from "../shared/ModulePageLayout";
import ModulePagination from "../shared/ModulePagination";
import VendorForm from "./components/VendorForm";
import VendorTableRow from "./components/VendorTableRow";
import { vendorModuleSchema } from "./data/module.schema";
import { selectVendorsRows } from "./data/vendors.slice";
import { useVendorsModule } from "./hooks/useVendorsModule";
import { useVendorsTableConfig } from "./hooks/useVendorsTableConfig";
import { useLocation } from "react-router-dom";
import BreadCrumb from "@/components/ui/BreadCrumb";

function VendorModulePage({ menu_id }) {
  const menuName = useLocation().pathname;
  const resolvedMenuID = menu_id || vendorModuleSchema.menu_id || null;
  const permissions = useMenuPermissions(resolvedMenuID);
  const [selectedVendor, setSelectedVendor] = useState(null);
  const [isFlyoutOpen, setIsFlyoutOpen] = useState(false);

  const vendorList = useAppSelector(selectVendorsRows);
  const {
    filterState: storedFilterState,
    setSearchText,
    applyFilterPayload,
    setSort,
    clearFilters,
  } = useModuleFilters("vendors", vendorList);
  const filterState = {
    ...storedFilterState,
    order_by: vendorModuleSchema.definitions.some(
      (field) => field.Field === storedFilterState.order_by,
    )
      ? storedFilterState.order_by
      : vendorModuleSchema.primaryKey,
  };

  const {
    pagination,
    page,
    loading,
    deleting,
    selectedRowIds,
    handlePageChange,
    getVendorList,
    handleToggleRow,
    handleToggleAllRows,
    handleDeleteSelected,
    handleDeleteRow,
  } = useVendorsModule({ filterState });

  const {
    sortConfig,
    resolvedColumns,
    defaultVisibleColumnKeys,
    resolvedFilterFields,
  } = useVendorsTableConfig({ resolvedMenuID, filterState });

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
    getVendorList();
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
        title={vendorModuleSchema.title}
        breadCrumb={<BreadCrumb menuName={menuName} />}
        description={vendorModuleSchema.description}
        controls={
          <ModuleControls
            canCreate={permissions.canAdd}
            canDelete={permissions.canDelete}
            loading={loading}
            onRefresh={getVendorList}
            onCreate={() => {
              setSelectedVendor(null);
              setIsFlyoutOpen(true);
            }}
            onDeleteSelected={handleDeleteSelected}
            showDelete={selectedRowIds.length > 0}
            deleteDisabled={deleting || loading || selectedRowIds.length === 0}
            deleting={deleting}
            createLabel={"Add Vendors"}
            filter={
              <DynamicFilter
                filterState={filterState}
                fields={resolvedFilterFields}
                savedFilters={vendorModuleSchema.savedFilters}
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
            rows={vendorList}
            storageKey="vendor-module-column-widths"
            defaultVisibleColumnKeys={defaultVisibleColumnKeys}
            sortConfig={sortConfig}
            onSortChange={handleSortChange}
            editRow={
              permissions.canEdit
                ? (vendor) => {
                    setSelectedVendor(vendor);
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
              <VendorTableRow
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

      <VendorForm
        isOpen={isFlyoutOpen}
        onClose={() => {
          setIsFlyoutOpen(false);
          setSelectedVendor(null);
        }}
        selectedVendor={selectedVendor}
        onAfterSave={getVendorList}
        menu_id={resolvedMenuID}
      />
    </>
  );
}

export default VendorModulePage;
