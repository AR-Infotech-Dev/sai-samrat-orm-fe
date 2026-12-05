import { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { defaultSortConfig } from "@utils/sorting";
import {
  buildFilterFieldsFromStructure,
  buildTableColumnsFromStructure,
  getDefinitions,
} from "@utils/moduleStructure";
import {
  machinesFallbackColumns,
  machinesModuleSchema,
} from "../data/module.schema";

export const useMachinesTableConfig = ({ resolvedMenuID, filterState }) => {
  const [fields, setFields] = useState(machinesModuleSchema.definitions);

  const sortConfig = {
    key: filterState.order_by || machinesModuleSchema.primaryKey,
    direction: String(
      filterState.order || defaultSortConfig.direction,
    ).toLowerCase(),
  };

  const columnOptions = {
    skipFields: machinesModuleSchema.skipFields,
    columnMappings: machinesModuleSchema.columnMappings,
    tableCellConfig: machinesModuleSchema.tableCellConfig,
  };

  const resolvedColumns = useMemo(
    () =>
      buildTableColumnsFromStructure(
        fields,
        machinesFallbackColumns,
        columnOptions,
      ),
    [fields],
  );

  const defaultVisibleColumnKeys = useMemo(
    () => machinesFallbackColumns.map((column) => column.key),
    [],
  );

  const resolvedFilterFields = useMemo(
    () =>
      buildFilterFieldsFromStructure(
        fields,
        machinesModuleSchema.defaultColumns.map((key) => ({
          label:
            machinesFallbackColumns.find((column) => column.key === key)
              ?.label || key,
          value: key,
          type:
            machinesModuleSchema.filterFields.find(
              (field) => field.value === key,
            )?.type || "text",
          options: machinesModuleSchema.filterFields.find(
            (field) => field.value === key,
          )?.options,
        })),
        columnOptions,
      ),
    [fields],
  );

  const getColumnList = async () => {
    if (!resolvedMenuID) {
      setFields(machinesModuleSchema.definitions);
      return;
    }

    const res = await getDefinitions(resolvedMenuID);
    if (res?.success) {
      setFields(res.data?.length ? res.data : machinesModuleSchema.definitions);
      return;
    }

    toast.error(res?.message || "Error while fetching machines fields");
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
