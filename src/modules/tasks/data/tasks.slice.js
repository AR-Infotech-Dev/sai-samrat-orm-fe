import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { deleteTasks, getTasksList } from "./tasks.service";
import { normalizeTaskVisibility } from "../utils/tasks.utils";

const initialState = {
  rows: [],
  pagination: {},
  defaultFilters:[],
  page: 1,
  viewAll: false,
  loading: false,
  deleting: false,
  selectedRowIds: [],
  error: "",
};

export const fetchTasks = createAsyncThunk(
  "tasks/fetchTasks",
  async ({ filterState, filters, page, viewAll }, { rejectWithValue }) => {
    const res = await getTasksList({ filterState, filters, page, viewAll });

    if (!res.success) {
      return rejectWithValue(res?.message || "Error while fetching tasks");
    }

    return {
      rows: (res.data || []).map(normalizeTaskVisibility),
      pagination: res.pagination || {},
    };
  }
);

export const deleteTaskItems = createAsyncThunk(
  "tasks/deleteTaskItems",
  async (selectedRowIds, { rejectWithValue }) => {
    const res = await deleteTasks(selectedRowIds);

    if (!res.success) {
      return rejectWithValue(res?.message || "Error while deleting tasks");
    }

    return {
      message: res?.message || "Tasks deleted successfully.",
      deletedIds: selectedRowIds,
    };
  }
);

const tasksSlice = createSlice({
  name: "tasks",
  initialState,
  reducers: {
    setTasksDefualtFilters(state, action) {
      state.defaultFilters = action.payload || [];
    },
    setTasksPage(state, action) {
      state.page = action.payload || 1;
    },
    setTasksViewAll(state, action) {
      state.viewAll = Boolean(action.payload);
    },
    setTasksSelection(state, action) {
      state.selectedRowIds = Array.isArray(action.payload) ? action.payload : [];
    },
    clearTasksSelection(state) {
      state.selectedRowIds = [];
    },
    resetTasksTableState(state) {
      state.rows = [];
      state.pagination = {};
      state.selectedRowIds = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTasks.pending, (state) => {
        state.loading = true;
        state.error = "";
      })
      .addCase(fetchTasks.fulfilled, (state, action) => {
        state.loading = false;
        state.rows = action.payload.rows;
        state.pagination = action.payload.pagination;
        state.selectedRowIds = [];
      })
      .addCase(fetchTasks.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Error while fetching tasks";
      })
      .addCase(deleteTaskItems.pending, (state) => {
        state.deleting = true;
        state.error = "";
      })
      .addCase(deleteTaskItems.fulfilled, (state) => {
        state.deleting = false;
        state.selectedRowIds = [];
      })
      .addCase(deleteTaskItems.rejected, (state, action) => {
        state.deleting = false;
        state.error = action.payload || "Error while deleting tasks";
      });
  },
});

export const {
  clearTasksSelection,
  resetTasksTableState,
  setTasksPage,
  setTasksSelection,
  setTasksViewAll,
  setTasksDefualtFilters,
} = tasksSlice.actions;

export const selectTasksRows = (state) => state.tasks.rows;
export const selectTasksPagination = (state) => state.tasks.pagination;
export const selectTasksViewAll = (state) => state.tasks.viewAll;
export const selectTasksDefaultFilters = (state) => state.tasks.defaultFilters;
export const selectTasksPage = (state) => state.tasks.page;
export const selectTasksLoading = (state) => state.tasks.loading;
export const selectTasksDeleting = (state) => state.tasks.deleting;
export const selectTasksSelectedRowIds = (state) => state.tasks.selectedRowIds;
export const selectTasksError = (state) => state.tasks.error;

export default tasksSlice.reducer;
