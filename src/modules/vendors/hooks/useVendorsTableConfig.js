import { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { defaultSortConfig } from "@utils/sorting";
import {
  buildFilterFieldsFromStructure,
  buildTableColumnsFromStructure,
  getDefinitions,
} from "@utils/moduleStructure";
import {
  vendorFallbackColumns,
  vendorModuleSchema,
} from "../data/module.schema";

export const useVendorsTableConfig = ({ resolvedMenuID, filterState }) => {
  const [fields, setFields] = useState(vendorModuleSchema.definitions);

  const sortConfig = {
    key: filterState.order_by || vendorModuleSchema.primaryKey,
    direction: String(
      filterState.order || defaultSortConfig.direction,
    ).toLowerCase(),
  };

  const columnOptions = {
    skipFields: vendorModuleSchema.skipFields,
    columnMappings: vendorModuleSchema.columnMappings,
    tableCellConfig: vendorModuleSchema.tableCellConfig,
  };

  const resolvedColumns = useMemo(
    () =>
      buildTableColumnsFromStructure(
        fields,
        vendorFallbackColumns,
        columnOptions,
      ),
    [fields],
  );

  const defaultVisibleColumnKeys = useMemo(
    () => vendorFallbackColumns.map((column) => column.key),
    [],
  );

  const resolvedFilterFields = useMemo(
    () =>
      buildFilterFieldsFromStructure(
        fields,
        vendorModuleSchema.defaultColumns.map((key) => ({
          label:
            vendorFallbackColumns.find((column) => column.key === key)?.label ||
            key,
          value: key,
          type:
            vendorModuleSchema.filterFields.find((field) => field.value === key)
              ?.type || "text",
          options: vendorModuleSchema.filterFields.find(
            (field) => field.value === key,
          )?.options,
        })),
        columnOptions,
      ),
    [fields],
  );

  const getColumnList = async () => {
    if (!resolvedMenuID) {
      setFields(vendorModuleSchema.definitions);
      return;
    }

    const res = await getDefinitions(resolvedMenuID);
    if (res?.success) {
      setFields(res.data?.length ? res.data : vendorModuleSchema.definitions);
      return;
    }

    toast.error(res?.message || "Error while fetching vendor fields");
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
