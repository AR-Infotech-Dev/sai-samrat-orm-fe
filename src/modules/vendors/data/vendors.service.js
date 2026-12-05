import { makeRequest } from "@/api/httpClient";
import { vendorModuleSchema } from "./module.schema";

export const getVendorsList = async ({ filterState, page }) => {
  return await makeRequest(vendorModuleSchema.api.list, {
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

export const deleteVendors = async (selectedRowIds) => {
  return await makeRequest(vendorModuleSchema.api.delete, {
    method: "POST",
    body: {
      action: "delete",
      ids: selectedRowIds,
    },
  });
};

export const getVendorDetails = async (vendorId) => {
  return await makeRequest(
    `${vendorModuleSchema.api.edit}/${encodeURIComponent(vendorId)}`,
    {
      method: "GET",
    },
  );
};

export const saveVendor = async ({ mode, vendorId, payload }) => {
  const saveUrl =
    mode === "create"
      ? vendorModuleSchema.api.create
      : `${vendorModuleSchema.api.edit}/${encodeURIComponent(vendorId)}`;
  const method = mode === "create" ? "PUT" : "POST";

  return await makeRequest(saveUrl, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
};
