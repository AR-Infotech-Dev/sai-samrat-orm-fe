import { useEffect, useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import { defaultSortConfig } from '@utils/sorting';
import {
  buildFilterFieldsFromStructure,
  buildTableColumnsFromStructure,
  getDefinitions
} from '@utils/moduleStructure';
import {
  castingProductionFallbackColumns,
  castingProductionModuleSchema
} from '../data/module.schema';

export const useCastingProductionsTableConfig = ({
  resolvedMenuID,
  filterState
}) => {
  const [fields, setFields] = useState(
    castingProductionModuleSchema.definitions
  );

  const sortConfig = {
    key: filterState.order_by || castingProductionModuleSchema.primaryKey,
    direction: String(
      filterState.order || defaultSortConfig.direction
    ).toLowerCase()
  };

  const columnOptions = {
    skipFields: castingProductionModuleSchema.skipFields,
    columnMappings: castingProductionModuleSchema.columnMappings,
    tableCellConfig: castingProductionModuleSchema.tableCellConfig,
    filterFieldOptions: castingProductionModuleSchema.filterFieldOptions
  };

  const resolvedColumns = useMemo(
    () =>
      buildTableColumnsFromStructure(
        fields,
        castingProductionFallbackColumns,
        columnOptions
      ),
    [fields]
  );

  const defaultVisibleColumnKeys = useMemo(
    () => castingProductionFallbackColumns.map(column => column.key),
    []
  );

  const resolvedFilterFields = useMemo(
    () =>
      buildFilterFieldsFromStructure(
        fields,
        castingProductionModuleSchema.defaultColumns.map(key => ({
          label:
            castingProductionFallbackColumns.find(column => column.key === key)
              ?.label || key,
          value: key,
          type:
            castingProductionModuleSchema.filterFields.find(
              field => field.value === key
            )?.type || 'text',
          options: castingProductionModuleSchema.filterFields.find(
            field => field.value === key
          )?.options
        })),
        columnOptions
      ),
    [fields]
  );

  const getColumnList = async () => {
    if (!resolvedMenuID) {
      setFields(castingProductionModuleSchema.definitions);
      return;
    }

    const res = await getDefinitions(resolvedMenuID);
    if (res?.success) {
      setFields(
        res.data?.length ? res.data : castingProductionModuleSchema.definitions
      );
      return;
    }

    toast.error(
      res?.message || 'Error while fetching castingProduction fields'
    );
  };

  useEffect(() => {
    getColumnList();
  }, [resolvedMenuID]);

  return {
    sortConfig,
    resolvedColumns,
    defaultVisibleColumnKeys,
    resolvedFilterFields
  };
};
