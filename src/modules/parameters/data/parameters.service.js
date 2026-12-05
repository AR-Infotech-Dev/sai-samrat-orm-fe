import { makeRequest } from "@/api/httpClient";
import { parametersModuleSchema } from "./module.schema";

export const getParametersList = async ({ filterState, page }) => {
  return await makeRequest(parametersModuleSchema.api.list, {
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

export const deleteParameters = async (selectedRowIds) => {
  return await makeRequest(parametersModuleSchema.api.delete, {
    method: "POST",
    body: {
      action: "delete",
      ids: selectedRowIds,
    },
  });
};

export const getParametersDetails = async (parametersId) => {
  return await makeRequest(
    `${parametersModuleSchema.api.edit}/${encodeURIComponent(parametersId)}`,
    {
      method: "GET",
    },
  );
};

export const saveParameters = async ({ mode, parametersId, payload }) => {
  const saveUrl =
    mode === "create"
      ? parametersModuleSchema.api.create
      : `${parametersModuleSchema.api.edit}/${encodeURIComponent(parametersId)}`;
  const method = mode === "create" ? "PUT" : "POST";

  return await makeRequest(saveUrl, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
};
