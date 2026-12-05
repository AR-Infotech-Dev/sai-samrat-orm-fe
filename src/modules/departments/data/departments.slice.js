import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { deleteDepartments, getDepartmentsList } from "./departments.service";
import { normalizeDepartmentRow } from "../utils/department.utils";

const initialState = {
  rows: [],
  pagination: {},
  page: 1,
  loading: false,
  deleting: false,
  selectedRowIds: [],
  error: "",
};

export const fetchDepartments = createAsyncThunk(
  "departments/fetchDepartments",
  async ({ filterState, page }, { rejectWithValue }) => {
    const res = await getDepartmentsList({ filterState, page });

    if (!res.success) {
      return rejectWithValue(
        res?.message || "Error while fetching departments",
      );
    }

    return {
      rows: (res.data || []).map(normalizeDepartmentRow),
      pagination: res.pagination || {},
    };
  },
);

export const deleteDepartmentItems = createAsyncThunk(
  "departments/deleteDepartmentItems",
  async (selectedRowIds, { rejectWithValue }) => {
    const res = await deleteDepartments(selectedRowIds);

    if (!res.success) {
      return rejectWithValue(
        res?.message || "Error while deleting departments",
      );
    }

    return {
      message: res?.message || "Departments deleted successfully",
      deletedIds: selectedRowIds,
    };
  },
);

const departmentsSlice = createSlice({
  name: "departments",
  initialState,
  reducers: {
    setDepartmentsPage(state, action) {
      state.page = action.payload || 1;
    },
    setDepartmentsSelection(state, action) {
      state.selectedRowIds = Array.isArray(action.payload)
        ? action.payload
        : [];
    },
    clearDepartmentsSelection(state) {
      state.selectedRowIds = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDepartments.pending, (state) => {
        state.loading = true;
        state.error = "";
      })
      .addCase(fetchDepartments.fulfilled, (state, action) => {
        state.loading = false;
        state.rows = action.payload.rows;
        state.pagination = action.payload.pagination;
        state.selectedRowIds = [];
      })
      .addCase(fetchDepartments.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Error while fetching departments";
      })
      .addCase(deleteDepartmentItems.pending, (state) => {
        state.deleting = true;
        state.error = "";
      })
      .addCase(deleteDepartmentItems.fulfilled, (state) => {
        state.deleting = false;
        state.selectedRowIds = [];
      })
      .addCase(deleteDepartmentItems.rejected, (state, action) => {
        state.deleting = false;
        state.error = action.payload || "Error while deleting departments";
      });
  },
});

export const {
  clearDepartmentsSelection,
  setDepartmentsPage,
  setDepartmentsSelection,
} = departmentsSlice.actions;

export const selectDepartmentsRows = (state) => state.departments.rows;
export const selectDepartmentsPagination = (state) =>
  state.departments.pagination;
export const selectDepartmentsPage = (state) => state.departments.page;
export const selectDepartmentsLoading = (state) => state.departments.loading;
export const selectDepartmentsDeleting = (state) => state.departments.deleting;
export const selectDepartmentsSelectedRowIds = (state) =>
  state.departments.selectedRowIds;
export const selectDepartmentsError = (state) => state.departments.error;

export default departmentsSlice.reducer;
