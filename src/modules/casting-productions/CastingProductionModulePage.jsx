import { useEffect, useMemo, useState } from 'react';
import { KanbanSquare, List } from 'lucide-react';
import { useAppSelector, useModuleFilters } from '@store/hooks';
import { getNextSortConfig } from '@utils/sorting';
import DynamicFilter from '@components/dynamic-filter';
import ResizableTable from '@components/table/ResizableTable';
import useMenuPermissions from '@auth/utils/useMenuPermissions';
import ModuleControls from '../shared/ModuleControls';
import ModulePageLayout from '../shared/ModulePageLayout';
import ModulePagination from '../shared/ModulePagination';
import CastingProductionForm from './components/CastingProductionForm';
import CastingProductionTableRow from './components/CastingProductionTableRow';
import { castingProductionModuleSchema } from './data/module.schema';
import { selectCastingProductionsRows } from './data/castingProductions.slice';
import { useCastingProductionsModule } from './hooks/useCastingProductionsModule';
import { useCastingProductionsTableConfig } from './hooks/useCastingProductionsTableConfig';
import { useLocation } from 'react-router-dom';
import BreadCrumb from '@/components/ui/BreadCrumb';
import KanbanBoard from '@components/kanban/KanbanBoard';
import BatchCard from './components/BatchCard';
import CastingReadingsFlyout from './components/CastingReadingsFlyout';
import CastingBatchClosingFlyout from './components/CastingBatchClosingFlyout';
import CastingQcApprovalFlyout from './components/CastingQcApprovalFlyout';

const castingProductionKanbanConfig = {
  idField: 'batch_id',
  statusField: 'production_status',
  cardTitleField: 'batch_number',
  updateApi: castingProductionModuleSchema.api.edit,
  updateMethod: 'POST',
  buildUpdateBody: (_row, targetColumnId) => ({
    production_status: targetColumnId
  }),
  successMessage: 'Casting production status updated',
  staticColumns: [
    { id: 'running', title: 'Running', color: '#2563eb' },
    { id: 'paused', title: 'Paused', color: '#f59e0b' },
    { id: 'completed', title: 'Completed', color: '#16a34a' },
    { id: 'cancelled', title: 'Cancelled', color: '#dc2626' }
  ],
  cardFields: [
    {
      key: 'casting_type',
      label: 'Casting Type',
      type: 'badge',
      color: '#2563eb'
    },
    { key: 'production_date', label: 'Production Date', type: 'date' },
    { key: 'machine_id', label: 'Machine' },
    { key: 'part_id', label: 'Part' },
    { key: 'shift_id', label: 'Shift', type: 'tag' },
    { key: 'operator_id', label: 'Operator' },
    { key: 'target_quantity', label: 'Target Quantity' },
    { key: 'qc_status', label: 'QC', type: 'badge' }
  ]
};

function CastingProductionModulePage ({ menu_id }) {
  const menuName = useLocation().pathname;
  const resolvedMenuID =
    menu_id || castingProductionModuleSchema.menu_id || null;
  const permissions = useMenuPermissions(resolvedMenuID);
  const [viewMode, setViewMode] = useState('kanban');
  const [selectedCastingProduction, setSelectedCastingProduction] =
    useState(null);
  const [isFlyoutOpen, setIsFlyoutOpen] = useState(false);
  const [isInspectionFlyoutOpen, setIsInspectionFlyoutOpen] = useState(false);
  const [closingBatch, setClosingBatch] = useState(null);
  const [qcBatch, setQcBatch] = useState(null);
  const kanbanConfig = useMemo(() => ({
    ...castingProductionKanbanConfig,
    onBeforeStatusChange: (row, target) => {
      if (row.production_status === 'completed') throw new Error('Closed batches cannot be reopened. Use QC approval.');
      if (target === 'completed') {
        if (['running', 'paused'].includes(row.production_status)) setClosingBatch(row);
        return false;
      }
      return true;
    }
  }), []);
  const castingProductionList = useAppSelector(selectCastingProductionsRows);
  const {
    filterState: storedFilterState,
    setSearchText,
    applyFilterPayload,
    setSort,
    clearFilters
  } = useModuleFilters('casting-productions', castingProductionList);
  const filterState = {
    ...storedFilterState,
    order_by: castingProductionModuleSchema.definitions.some(
      field => field.Field === storedFilterState.order_by
    )
      ? storedFilterState.order_by
      : castingProductionModuleSchema.primaryKey
  };
  const handleInspectionFlyout = () =>
    setIsInspectionFlyoutOpen(!isInspectionFlyoutOpen);
  const {
    pagination,
    page,
    loading,
    deleting,
    selectedRowIds,
    handlePageChange,
    getCastingProductionList,
    handleToggleRow,
    handleToggleAllRows,
    handleDeleteSelected,
    handleDeleteRow
  } = useCastingProductionsModule({ filterState });

  const {
    sortConfig,
    resolvedColumns,
    defaultVisibleColumnKeys,
    resolvedFilterFields
  } = useCastingProductionsTableConfig({ resolvedMenuID, filterState });

  const handleSortChange = columnKey => {
    const nextSort = getNextSortConfig(sortConfig, columnKey);
    if (page !== 1) {
      handlePageChange(1);
    }
    setSort({
      order_by: nextSort.key,
      order: nextSort.direction.toUpperCase()
    });
  };

  useEffect(() => {
    getCastingProductionList();
  }, [
    page,
    filterState.searchText,
    filterState.order,
    filterState.order_by,
    JSON.stringify(filterState.filters)
  ]);

  useEffect(() => {
    if (page !== 1) {
      handlePageChange(1);
    }
  }, [
    filterState.searchText,
    filterState.order,
    filterState.order_by,
    JSON.stringify(filterState.filters)
  ]);

  return (
    <>
      <ModulePageLayout
        menu_id={resolvedMenuID}
        title={castingProductionModuleSchema.title}
        breadCrumb={<BreadCrumb menuName={menuName} />}
        description={castingProductionModuleSchema.description}
        controls={
          <ModuleControls
            canCreate={permissions.canAdd}
            canDelete={permissions.canDelete}
            loading={loading}
            onRefresh={getCastingProductionList}
            onCreate={() => {
              setSelectedCastingProduction(null);
              setIsFlyoutOpen(true);
            }}
            onDeleteSelected={handleDeleteSelected}
            showDelete={selectedRowIds.length > 0}
            deleteDisabled={deleting || loading || selectedRowIds.length === 0}
            deleting={deleting}
            createLabel={'Add Production'}
            filter={
              <DynamicFilter
                filterState={filterState}
                fields={resolvedFilterFields}
                savedFilters={castingProductionModuleSchema.savedFilters}
                onSearch={setSearchText}
                onApplyFilters={applyFilterPayload}
                onSaveFilter={() => {}}
                onDeleteFilter={() => {}}
                onSelectSavedFilter={() => {}}
                onClearFilters={clearFilters}
              />
            }
          >
            <div
              className='flex items-center rounded-md border border-slate-200 bg-white p-0.5 shadow-xs'
              role='group'
              aria-label='Casting production view'
            >
              <button
                type='button'
                onClick={() => setViewMode('list')}
                aria-pressed={viewMode === 'list'}
                className={`inline-flex h-5 items-center gap-1.5 rounded px-2.5 text-xs font-medium transition ${
                  viewMode === 'list'
                    ? 'bg-slate-100 text-slate-900'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <List size={14} /> List
              </button>
              <button
                type='button'
                onClick={() => setViewMode('kanban')}
                aria-pressed={viewMode === 'kanban'}
                className={`inline-flex h-5 items-center gap-1.5 rounded px-2.5 text-xs font-medium transition ${
                  viewMode === 'kanban'
                    ? 'bg-slate-100 text-slate-900'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <KanbanSquare size={14} /> Kanban
              </button>
            </div>
          </ModuleControls>
        }
        table={
          viewMode === 'kanban' ? (
            <KanbanBoard
              rows={castingProductionList}
              config={kanbanConfig}
              loading={loading}
              renderCard={({
                item,
                key,
                row,
                columnId,
                isActiveDrag,
                onOpen
              }) => {
                return (
                  <BatchCard
                    key={key}
                    onOpen={onOpen}
                    item={item}
                    row={row}
                    columnId={columnId}
                    isDragging={isActiveDrag}
                    onEnterReading={() => {
                      setSelectedCastingProduction(row);
                      setIsInspectionFlyoutOpen(true);
                    }}
                    onCloseBatch={permissions.canEdit ? () => setClosingBatch(row) : undefined}
                    onQcApproval={() => setQcBatch(row)}
                  />
                );
              }}
              editRow={
                permissions.canEdit
                  ? castingProduction => {
                      if (castingProduction.production_status === 'completed') { setQcBatch(castingProduction); return; }
                      setSelectedCastingProduction(castingProduction);
                      setIsFlyoutOpen(true);
                    }
                  : undefined
              }
              onAfterUpdate={getCastingProductionList}
              allowUpdate={permissions.canEdit}
              menuId={resolvedMenuID}
            />
          ) : (
            <ResizableTable
              loading={loading}
              menuId={resolvedMenuID}
              columns={resolvedColumns}
              rows={castingProductionList}
              storageKey='castingProduction-module-column-widths'
              defaultVisibleColumnKeys={defaultVisibleColumnKeys}
              sortConfig={sortConfig}
              onSortChange={handleSortChange}
              editRow={
                permissions.canEdit
                  ? castingProduction => {
                      if (castingProduction.production_status === 'completed') { setQcBatch(castingProduction); return; }
                      setSelectedCastingProduction(castingProduction);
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
                <CastingProductionTableRow
                  row={row}
                  index={index}
                  columns={columns}
                  table={table}
                />
              )}
            />
          )
        }
        footer={
          viewMode === 'kanban' ? (
            <></>
          ) : (
            <ModulePagination
              pagination={pagination}
              onPageChange={handlePageChange}
            />
          )
        }
      />

      <CastingProductionForm
        isOpen={isFlyoutOpen}
        onClose={() => {
          setIsFlyoutOpen(false);
          setSelectedCastingProduction(null);
        }}
        selectedCastingProduction={selectedCastingProduction}
        onAfterSave={getCastingProductionList}
        menu_id={resolvedMenuID}
      />
      <CastingReadingsFlyout
        isOpen={isInspectionFlyoutOpen}
        batch={selectedCastingProduction}
        onClose={() => {
          setIsInspectionFlyoutOpen(false);
          setSelectedCastingProduction(null);
        }}
      />
      {closingBatch && <CastingBatchClosingFlyout batch={closingBatch} onClose={() => setClosingBatch(null)} onAfterSave={getCastingProductionList} />}
      {qcBatch && <CastingQcApprovalFlyout batch={qcBatch} onClose={() => setQcBatch(null)} onAfterSave={getCastingProductionList} />}
    </>
  );
}

export default CastingProductionModulePage;
