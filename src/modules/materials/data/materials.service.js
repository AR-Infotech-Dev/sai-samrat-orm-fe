import { makeRequest } from "@/api/httpClient";
import { materialModuleSchema } from "./module.schema";

export const getMaterialsList = async ({ filterState, page }) => {
  return await makeRequest(materialModuleSchema.api.list, {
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

export const deleteMaterials = async (selectedRowIds) => {
  return await makeRequest(materialModuleSchema.api.delete, {
    method: "POST",
    body: {
      action: "delete",
      ids: selectedRowIds,
    },
  });
};

export const getMaterialDetails = async (materialId) => {
  return await makeRequest(
    `${materialModuleSchema.api.edit}/${encodeURIComponent(materialId)}`,
    {
      method: "GET",
    },
  );
};

export const saveMaterial = async ({ mode, materialId, payload }) => {
  const saveUrl =
    mode === "create"
      ? materialModuleSchema.api.create
      : `${materialModuleSchema.api.edit}/${encodeURIComponent(materialId)}`;
  const method = mode === "create" ? "PUT" : "POST";

  return await makeRequest(saveUrl, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
};
