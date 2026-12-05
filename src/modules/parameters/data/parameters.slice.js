import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { deleteParameters, getParametersList } from "./parameters.service";
import { normalizeParametersRow } from "../utils/parameters.utils";

const initialState = {
  rows: [],
  pagination: {},
  page: 1,
  loading: false,
  deleting: false,
  selectedRowIds: [],
  error: "",
};

export const fetchParameters = createAsyncThunk(
  "parameters/fetchParameters",
  async ({ filterState, page }, { rejectWithValue }) => {
    const res = await getParametersList({ filterState, page });

    if (!res.success) {
      return rejectWithValue(res?.message || "Error while fetching parameters");
    }

    return {
      rows: (res.data || []).map(normalizeParametersRow),
      pagination: res.pagination || {},
    };
  },
);

export const deleteParametersItems = createAsyncThunk(
  "parameters/deleteParametersItems",
  async (selectedRowIds, { rejectWithValue }) => {
    const res = await deleteParameters(selectedRowIds);

    if (!res.success) {
      return rejectWithValue(res?.message || "Error while deleting parameters");
    }

    return {
      message: res?.message || "Parameters deleted successfully",
      deletedIds: selectedRowIds,
    };
  },
);

const parametersSlice = createSlice({
  name: "parameters",
  initialState,
  reducers: {
    setParametersPage(state, action) {
      state.page = action.payload || 1;
    },
    setParametersSelection(state, action) {
      state.selectedRowIds = Array.isArray(action.payload)
        ? action.payload
        : [];
    },
    clearParametersSelection(state) {
      state.selectedRowIds = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchParameters.pending, (state) => {
        state.loading = true;
        state.error = "";
      })
      .addCase(fetchParameters.fulfilled, (state, action) => {
        state.loading = false;
        state.rows = action.payload.rows;
        state.pagination = action.payload.pagination;
        state.selectedRowIds = [];
      })
      .addCase(fetchParameters.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Error while fetching parameters";
      })
      .addCase(deleteParametersItems.pending, (state) => {
        state.deleting = true;
        state.error = "";
      })
      .addCase(deleteParametersItems.fulfilled, (state) => {
        state.deleting = false;
        state.selectedRowIds = [];
      })
      .addCase(deleteParametersItems.rejected, (state, action) => {
        state.deleting = false;
        state.error = action.payload || "Error while deleting parameters";
      });
  },
});

export const {
  clearParametersSelection,
  setParametersPage,
  setParametersSelection,
} = parametersSlice.actions;

export const selectParametersRows = (state) => state.parameters.rows;
export const selectParametersPagination = (state) =>
  state.parameters.pagination;
export const selectParametersPage = (state) => state.parameters.page;
export const selectParametersLoading = (state) => state.parameters.loading;
export const selectParametersDeleting = (state) => state.parameters.deleting;
export const selectParametersSelectedRowIds = (state) =>
  state.parameters.selectedRowIds;
export const selectParametersError = (state) => state.parameters.error;

export default parametersSlice.reducer;
