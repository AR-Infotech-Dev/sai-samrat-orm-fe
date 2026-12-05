import { makeRequest } from "@/api/httpClient";
import { machinesModuleSchema } from "./module.schema";

export const getMachinesList = async ({ filterState, page }) => {
  return await makeRequest(machinesModuleSchema.api.list, {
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

export const deleteMachines = async (selectedRowIds) => {
  return await makeRequest(machinesModuleSchema.api.delete, {
    method: "POST",
    body: {
      action: "delete",
      ids: selectedRowIds,
    },
  });
};

export const getMachinesDetails = async (machinesId) => {
  return await makeRequest(
    `${machinesModuleSchema.api.edit}/${encodeURIComponent(machinesId)}`,
    {
      method: "GET",
    },
  );
};

export const saveMachines = async ({ mode, machinesId, payload }) => {
  const saveUrl =
    mode === "create"
      ? machinesModuleSchema.api.create
      : `${machinesModuleSchema.api.edit}/${encodeURIComponent(machinesId)}`;
  const method = mode === "create" ? "PUT" : "POST";

  return await makeRequest(saveUrl, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
};
