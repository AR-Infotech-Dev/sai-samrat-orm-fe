import { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { defaultSortConfig } from "@utils/sorting";
import {
  buildFilterFieldsFromStructure,
  buildTableColumnsFromStructure,
  getDefinitions,
} from "@utils/moduleStructure";
import {
  parametersFallbackColumns,
  parametersModuleSchema,
} from "../data/module.schema";

export const useParametersTableConfig = ({ resolvedMenuID, filterState }) => {
  const [fields, setFields] = useState(parametersModuleSchema.definitions);

  const sortConfig = {
    key: filterState.order_by || parametersModuleSchema.primaryKey,
    direction: String(
      filterState.order || defaultSortConfig.direction,
    ).toLowerCase(),
  };

  const columnOptions = {
    skipFields: parametersModuleSchema.skipFields,
    columnMappings: parametersModuleSchema.columnMappings,
    tableCellConfig: parametersModuleSchema.tableCellConfig,
  };

  const resolvedColumns = useMemo(
    () =>
      buildTableColumnsFromStructure(
        fields,
        parametersFallbackColumns,
        columnOptions,
      ),
    [fields],
  );

  const defaultVisibleColumnKeys = useMemo(
    () => parametersFallbackColumns.map((column) => column.key),
    [],
  );

  const resolvedFilterFields = useMemo(
    () =>
      buildFilterFieldsFromStructure(
        fields,
        parametersModuleSchema.defaultColumns.map((key) => ({
          label:
            parametersFallbackColumns.find((column) => column.key === key)
              ?.label || key,
          value: key,
          type:
            parametersModuleSchema.filterFields.find(
              (field) => field.value === key,
            )?.type || "text",
          options: parametersModuleSchema.filterFields.find(
            (field) => field.value === key,
          )?.options,
        })),
        columnOptions,
      ),
    [fields],
  );

  const getColumnList = async () => {
    if (!resolvedMenuID) {
      setFields(parametersModuleSchema.definitions);
      return;
    }

    const res = await getDefinitions(resolvedMenuID);
    if (res?.success) {
      setFields(
        res.data?.length ? res.data : parametersModuleSchema.definitions,
      );
      return;
    }

    toast.error(res?.message || "Error while fetching parameters fields");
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
