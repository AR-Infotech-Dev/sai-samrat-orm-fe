import { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { defaultSortConfig } from "@utils/sorting";
import {
  buildFilterFieldsFromStructure,
  buildTableColumnsFromStructure,
  getDefinitions,
} from "@utils/moduleStructure";
import { shiftFallbackColumns, shiftModuleSchema } from "../data/module.schema";

export const useShiftsTableConfig = ({ resolvedMenuID, filterState }) => {
  const [fields, setFields] = useState(shiftModuleSchema.definitions);

  const sortConfig = {
    key: filterState.order_by || shiftModuleSchema.primaryKey,
    direction: String(
      filterState.order || defaultSortConfig.direction,
    ).toLowerCase(),
  };

  const columnOptions = {
    skipFields: shiftModuleSchema.skipFields,
    columnMappings: shiftModuleSchema.columnMappings,
    tableCellConfig: shiftModuleSchema.tableCellConfig,
  };

  const resolvedColumns = useMemo(
    () =>
      buildTableColumnsFromStructure(
        fields,
        shiftFallbackColumns,
        columnOptions,
      ),
    [fields],
  );

  const defaultVisibleColumnKeys = useMemo(
    () => shiftFallbackColumns.map((column) => column.key),
    [],
  );

  const resolvedFilterFields = useMemo(
    () =>
      buildFilterFieldsFromStructure(
        fields,
        shiftModuleSchema.defaultColumns.map((key) => ({
          label:
            shiftFallbackColumns.find((column) => column.key === key)?.label ||
            key,
          value: key,
          type:
            shiftModuleSchema.filterFields.find((field) => field.value === key)
              ?.type || "text",
          options: shiftModuleSchema.filterFields.find(
            (field) => field.value === key,
          )?.options,
        })),
        columnOptions,
      ),
    [fields],
  );

  const getColumnList = async () => {
    if (!resolvedMenuID) {
      setFields(shiftModuleSchema.definitions);
      return;
    }

    const res = await getDefinitions(resolvedMenuID);
    if (res?.success) {
      setFields(res.data?.length ? res.data : shiftModuleSchema.definitions);
      return;
    }

    toast.error(res?.message || "Error while fetching shift fields");
  };

  useEffect(() => {
    getColumnList();
  }, [resolvedMenuID]);

  return {
    sortConfig,
    resolvedColumns,
    defaultVisibleColumnKeys,
    resolvedFilterFields,
  };
};
