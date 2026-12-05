import { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { defaultSortConfig } from "@utils/sorting";
import {
  buildFilterFieldsFromStructure,
  buildTableColumnsFromStructure,
  getDefinitions,
} from "@utils/moduleStructure";
import {
  departmentFallbackColumns,
  departmentModuleSchema,
} from "../data/module.schema";

export const useDepartmentsTableConfig = ({ resolvedMenuID, filterState }) => {
  const [fields, setFields] = useState(departmentModuleSchema.definitions);

  const sortConfig = {
    key: filterState.order_by || departmentModuleSchema.primaryKey,
    direction: String(
      filterState.order || defaultSortConfig.direction,
    ).toLowerCase(),
  };

  const columnOptions = {
    skipFields: departmentModuleSchema.skipFields,
    columnMappings: departmentModuleSchema.columnMappings,
    tableCellConfig: departmentModuleSchema.tableCellConfig,
  };

  const resolvedColumns = useMemo(
    () =>
      buildTableColumnsFromStructure(
        fields,
        departmentFallbackColumns,
        columnOptions,
      ),
    [fields],
  );

  const defaultVisibleColumnKeys = useMemo(
    () => departmentFallbackColumns.map((column) => column.key),
    [],
  );

  const resolvedFilterFields = useMemo(
    () =>
      buildFilterFieldsFromStructure(
        fields,
        departmentModuleSchema.defaultColumns.map((key) => ({
          label:
            departmentFallbackColumns.find((column) => column.key === key)
              ?.label || key,
          value: key,
          type:
            departmentModuleSchema.filterFields.find(
              (field) => field.value === key,
            )?.type || "text",
          options: departmentModuleSchema.filterFields.find(
            (field) => field.value === key,
          )?.options,
        })),
        columnOptions,
      ),
    [fields],
  );

  const getColumnList = async () => {
    if (!resolvedMenuID) {
      setFields(departmentModuleSchema.definitions);
      return;
    }

    const res = await getDefinitions(resolvedMenuID);
    if (res?.success) {
      setFields(
        res.data?.length ? res.data : departmentModuleSchema.definitions,
      );
      return;
    }

    toast.error(res?.message || "Error while fetching department fields");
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
