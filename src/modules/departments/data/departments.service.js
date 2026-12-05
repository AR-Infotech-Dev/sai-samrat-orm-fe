import { makeRequest } from "@/api/httpClient";
import { departmentModuleSchema } from "./module.schema";

export const getDepartmentsList = async ({ filterState, page }) => {
  return await makeRequest(departmentModuleSchema.api.list, {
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

export const deleteDepartments = async (selectedRowIds) => {
  return await makeRequest(departmentModuleSchema.api.delete, {
    method: "POST",
    body: {
      action: "delete",
      ids: selectedRowIds,
    },
  });
};

export const getDepartmentDetails = async (departmentId) => {
  return await makeRequest(
    `${departmentModuleSchema.api.edit}/${encodeURIComponent(departmentId)}`,
    {
      method: "GET",
    },
  );
};

export const saveDepartment = async ({ mode, departmentId, payload }) => {
  const saveUrl =
    mode === "create"
      ? departmentModuleSchema.api.create
      : `${departmentModuleSchema.api.edit}/${encodeURIComponent(departmentId)}`;
  const method = mode === "create" ? "PUT" : "POST";

  return await makeRequest(saveUrl, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
};
