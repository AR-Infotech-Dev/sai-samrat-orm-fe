import { makeRequest } from "@/api/httpClient";
import { castingProductionModuleSchema } from "./module.schema";

export const getCastingProductionsList = async ({ filterState, page }) => {
  return await makeRequest(castingProductionModuleSchema.api.list, {
    method: "POST",
    body: {
      page,
      searchText: filterState.searchText,
      filters: filterState.filters,
      order: filterState.order,
      order_by: filterState.order_by,
    },
  });
};

export const deleteCastingProductions = async (selectedRowIds) => {
  return await makeRequest(castingProductionModuleSchema.api.delete, {
    method: "POST",
    body: {
      action: "delete",
      ids: selectedRowIds,
    },
  });
};

export const getCastingProductionDetails = async (castingProductionId) => {
  return await makeRequest(
    `${castingProductionModuleSchema.api.edit}/${encodeURIComponent(
      castingProductionId,
    )}`,
    {
      method: "GET",
    },
  );
};

export const saveCastingProduction = async ({
  mode,
  castingProductionId,
  payload,
}) => {
  const saveUrl =
    mode === "create"
      ? castingProductionModuleSchema.api.create
      : `${castingProductionModuleSchema.api.edit}/${encodeURIComponent(
          castingProductionId,
        )}`;
  const method = mode === "create" ? "PUT" : "POST";

  return await makeRequest(saveUrl, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
};
