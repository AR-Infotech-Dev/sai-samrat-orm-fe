import { makeRequest } from "@/api/httpClient";
import { tasksModuleSchema } from "./module.schema";

export const getTasksList = async ({ filterState, filters, page, viewAll }) => {
  return await makeRequest(tasksModuleSchema.api.list, {
    method: "POST",
    body: {
      status: "active",
      page,
      searchText: filterState.searchText,
      filters,
      order: filterState.order,
      order_by: filterState.order_by,
      viewAll: viewAll ? "Y" : "N",
    },
  });
};

export const getTaskKanbanColumnPage = async ({
  columnId,
  columnPage,
  filterState,
  filters,
  viewAll,
}) => {
  return await makeRequest(tasksModuleSchema.api.list, {
    method: "POST",
    body: {
      status: "active",
      page: columnPage,
      searchText: filterState.searchText,
      filters,
      order: filterState.order,
      order_by: filterState.order_by,
      viewAll: viewAll ? "Y" : "N",
      [tasksModuleSchema.kanban.statusField]: columnId,
    },
  });
};

export const deleteTasks = async (selectedRowIds) => {
  return await makeRequest(tasksModuleSchema.api.delete, {
    method: "POST",
    body: {
      action: "delete",
      ids: selectedRowIds,
    },
  });
};
