import { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { defaultSortConfig } from "@utils/sorting";
import {
  buildFilterFieldsFromStructure,
  buildTableColumnsFromStructure,
  getDefinitions,
} from "@utils/moduleStructure";
import {
  materialFallbackColumns,
  materialModuleSchema,
} from "../data/module.schema";

export const useMaterialsTableConfig = ({ resolvedMenuID, filterState }) => {
  const [fields, setFields] = useState(materialModuleSchema.definitions);

  const sortConfig = {
    key: filterState.order_by || materialModuleSchema.primaryKey,
    direction: String(
      filterState.order || defaultSortConfig.direction,
    ).toLowerCase(),
  };

  const columnOptions = {
    skipFields: materialModuleSchema.skipFields,
    columnMappings: materialModuleSchema.columnMappings,
    tableCellConfig: materialModuleSchema.tableCellConfig,
  };

  const resolvedColumns = useMemo(
    () =>
      buildTableColumnsFromStructure(
        fields,
        materialFallbackColumns,
        columnOptions,
      ),
    [fields],
  );

  const defaultVisibleColumnKeys = useMemo(
    () => materialFallbackColumns.map((column) => column.key),
    [],
  );

  const resolvedFilterFields = useMemo(
    () =>
      buildFilterFieldsFromStructure(
        fields,
        materialModuleSchema.defaultColumns.map((key) => ({
          label:
            materialFallbackColumns.find((column) => column.key === key)
              ?.label || key,
          value: key,
          type:
            materialModuleSchema.filterFields.find(
              (field) => field.value === key,
            )?.type || "text",
          options: materialModuleSchema.filterFields.find(
            (field) => field.value === key,
          )?.options,
        })),
        columnOptions,
      ),
    [fields],
  );

  const getColumnList = async () => {
    if (!resolvedMenuID) {
      setFields(materialModuleSchema.definitions);
      return;
    }

    const res = await getDefinitions(resolvedMenuID);
    if (res?.success) {
      setFields(res.data?.length ? res.data : materialModuleSchema.definitions);
      return;
    }

    toast.error(res?.message || "Error while fetching material fields");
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
