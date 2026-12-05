import { makeRequest } from "@/api/httpClient";
import { shiftModuleSchema } from "./module.schema";

export const getShiftsList = async ({ filterState, page }) => {
  return await makeRequest(shiftModuleSchema.api.list, {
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

export const deleteShifts = async (selectedRowIds) => {
  return await makeRequest(shiftModuleSchema.api.delete, {
    method: "POST",
    body: {
      action: "delete",
      ids: selectedRowIds,
    },
  });
};

export const getShiftDetails = async (shiftId) => {
  return await makeRequest(
    `${shiftModuleSchema.api.edit}/${encodeURIComponent(shiftId)}`,
    {
      method: "GET",
    },
  );
};

export const saveShift = async ({ mode, shiftId, payload }) => {
  const saveUrl =
    mode === "create"
      ? shiftModuleSchema.api.create
      : `${shiftModuleSchema.api.edit}/${encodeURIComponent(shiftId)}`;
  const method = mode === "create" ? "PUT" : "POST";

  return await makeRequest(saveUrl, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
};
