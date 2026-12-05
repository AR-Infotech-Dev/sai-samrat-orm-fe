import { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { defaultSortConfig } from "@utils/sorting";
import {
  buildFilterFieldsFromStructure,
  buildTableColumnsFromStructure,
  getDefinitions,
} from "@utils/moduleStructure";
import {
  manufacturingPartsFallbackColumns,
  manufacturingPartsModuleSchema,
} from "../data/module.schema";

export const usePartsTableConfig = ({ resolvedMenuID, filterState }) => {
  const [fields, setFields] = useState(
    manufacturingPartsModuleSchema.definitions,
  );

  const sortConfig = {
    key: filterState.order_by || manufacturingPartsModuleSchema.primaryKey,
    direction: String(
      filterState.order || defaultSortConfig.direction,
    ).toLowerCase(),
  };

  const columnOptions = {
    skipFields: manufacturingPartsModuleSchema.skipFields,
    columnMappings: manufacturingPartsModuleSchema.columnMappings,
    tableCellConfig: manufacturingPartsModuleSchema.tableCellConfig,
  };

  const resolvedColumns = useMemo(
    () =>
      buildTableColumnsFromStructure(
        fields,
        manufacturingPartsFallbackColumns,
        columnOptions,
      ),
    [fields],
  );

  const defaultVisibleColumnKeys = useMemo(
    () => manufacturingPartsFallbackColumns.map((column) => column.key),
    [],
  );

  const resolvedFilterFields = useMemo(
    () =>
      buildFilterFieldsFromStructure(
        fields,
        manufacturingPartsModuleSchema.defaultColumns.map((key) => ({
          label:
            manufacturingPartsFallbackColumns.find(
              (column) => column.key === key,
            )?.label || key,
          value: key,
          type:
            manufacturingPartsModuleSchema.filterFields.find(
              (field) => field.value === key,
            )?.type || "text",
          options: manufacturingPartsModuleSchema.filterFields.find(
            (field) => field.value === key,
          )?.options,
        })),
        columnOptions,
      ),
    [fields],
  );

  const getColumnList = async () => {
    if (!resolvedMenuID) {
      setFields(manufacturingPartsModuleSchema.definitions);
      return;
    }

    const res = await getDefinitions(resolvedMenuID);
    if (res?.success) {
      setFields(
        res.data?.length
          ? res.data
          : manufacturingPartsModuleSchema.definitions,
      );
      return;
    }

    toast.error(
      res?.message || "Error while fetching manufacturingParts fields",
    );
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
