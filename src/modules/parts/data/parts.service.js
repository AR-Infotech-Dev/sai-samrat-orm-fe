import { makeRequest } from "@/api/httpClient";
import { manufacturingPartsModuleSchema } from "./module.schema";

export const getPartsList = async ({ filterState, page }) => {
  return await makeRequest(manufacturingPartsModuleSchema.api.list, {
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

export const deleteParts = async (selectedRowIds) => {
  return await makeRequest(manufacturingPartsModuleSchema.api.delete, {
    method: "POST",
    body: {
      action: "delete",
      ids: selectedRowIds,
    },
  });
};

export const getManufacturingPartsDetails = async (manufacturingPartsId) => {
  return await makeRequest(
    `${manufacturingPartsModuleSchema.api.edit}/${encodeURIComponent(
      manufacturingPartsId,
    )}`,
    {
      method: "GET",
    },
  );
};

export const saveManufacturingParts = async ({
  mode,
  manufacturingPartsId,
  payload,
}) => {
  const saveUrl =
    mode === "create"
      ? manufacturingPartsModuleSchema.api.create
      : `${manufacturingPartsModuleSchema.api.edit}/${encodeURIComponent(
          manufacturingPartsId,
        )}`;
  const method = mode === "create" ? "PUT" : "POST";

  return await makeRequest(saveUrl, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
};

export const getPartParameterOptions = () =>
  makeRequest("/parameters", {
    method: "POST",
    body: {
      getAll: "Y",
      page: 1,
      orderBy: "parameter_name",
      order: "ASC",
      filters: [],
    },
  });
