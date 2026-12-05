import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { deleteParts, getPartsList } from "./parts.service";
import { normalizeManufacturingPartsRow } from "../utils/manufacturingParts.utils";

const initialState = {
  rows: [],
  pagination: {},
  page: 1,
  loading: false,
  deleting: false,
  selectedRowIds: [],
  error: "",
};

export const fetchParts = createAsyncThunk(
  "parts/fetchParts",
  async ({ filterState, page }, { rejectWithValue }) => {
    const res = await getPartsList({ filterState, page });

    if (!res.success) {
      return rejectWithValue(res?.message || "Error while fetching parts");
    }

    return {
      rows: (res.data || []).map(normalizeManufacturingPartsRow),
      pagination: res.pagination || {},
    };
  },
);

export const deleteManufacturingPartsItems = createAsyncThunk(
  "parts/deleteManufacturingPartsItems",
  async (selectedRowIds, { rejectWithValue }) => {
    const res = await deleteParts(selectedRowIds);

    if (!res.success) {
      return rejectWithValue(res?.message || "Error while deleting parts");
    }

    return {
      message: res?.message || "Parts deleted successfully",
      deletedIds: selectedRowIds,
    };
  },
);

const partsSlice = createSlice({
  name: "parts",
  initialState,
  reducers: {
    setPartsPage(state, action) {
      state.page = action.payload || 1;
    },
    setPartsSelection(state, action) {
      state.selectedRowIds = Array.isArray(action.payload)
        ? action.payload
        : [];
    },
    clearPartsSelection(state) {
      state.selectedRowIds = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchParts.pending, (state) => {
        state.loading = true;
        state.error = "";
      })
      .addCase(fetchParts.fulfilled, (state, action) => {
        state.loading = false;
        state.rows = action.payload.rows;
        state.pagination = action.payload.pagination;
        state.selectedRowIds = [];
      })
      .addCase(fetchParts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Error while fetching parts";
      })
      .addCase(deleteManufacturingPartsItems.pending, (state) => {
        state.deleting = true;
        state.error = "";
      })
      .addCase(deleteManufacturingPartsItems.fulfilled, (state) => {
        state.deleting = false;
        state.selectedRowIds = [];
      })
      .addCase(deleteManufacturingPartsItems.rejected, (state, action) => {
        state.deleting = false;
        state.error = action.payload || "Error while deleting parts";
      });
  },
});

export const { clearPartsSelection, setPartsPage, setPartsSelection } =
  partsSlice.actions;

export const selectPartsRows = (state) => state.parts.rows;
export const selectPartsPagination = (state) => state.parts.pagination;
export const selectPartsPage = (state) => state.parts.page;
export const selectPartsLoading = (state) => state.parts.loading;
export const selectPartsDeleting = (state) => state.parts.deleting;
export const selectPartsSelectedRowIds = (state) => state.parts.selectedRowIds;
export const selectPartsError = (state) => state.parts.error;

export default partsSlice.reducer;
