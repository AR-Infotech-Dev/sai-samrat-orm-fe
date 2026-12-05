import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  deleteCastingProductions,
  getCastingProductionsList,
} from "./castingProductions.service";
import { normalizeCastingProductionRow } from "../utils/castingProduction.utils";

const initialState = {
  rows: [],
  pagination: {},
  page: 1,
  loading: false,
  deleting: false,
  selectedRowIds: [],
  error: "",
};

export const fetchCastingProductions = createAsyncThunk(
  "castingProductions/fetchCastingProductions",
  async ({ filterState, page }, { rejectWithValue }) => {
    const res = await getCastingProductionsList({ filterState, page });

    if (!res.success) {
      return rejectWithValue(
        res?.message || "Error while fetching castingProductions",
      );
    }

    return {
      rows: (res.data || []).map(normalizeCastingProductionRow),
      pagination: res.pagination || {},
    };
  },
);

export const deleteCastingProductionItems = createAsyncThunk(
  "castingProductions/deleteCastingProductionItems",
  async (selectedRowIds, { rejectWithValue }) => {
    const res = await deleteCastingProductions(selectedRowIds);

    if (!res.success) {
      return rejectWithValue(
        res?.message || "Error while deleting castingProductions",
      );
    }

    return {
      message: res?.message || "CastingProductions deleted successfully",
      deletedIds: selectedRowIds,
    };
  },
);

const castingProductionsSlice = createSlice({
  name: "castingProductions",
  initialState,
  reducers: {
    setCastingProductionsPage(state, action) {
      state.page = action.payload || 1;
    },
    setCastingProductionsSelection(state, action) {
      state.selectedRowIds = Array.isArray(action.payload)
        ? action.payload
        : [];
    },
    clearCastingProductionsSelection(state) {
      state.selectedRowIds = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCastingProductions.pending, (state) => {
        state.loading = true;
        state.error = "";
      })
      .addCase(fetchCastingProductions.fulfilled, (state, action) => {
        state.loading = false;
        state.rows = action.payload.rows;
        state.pagination = action.payload.pagination;
        state.selectedRowIds = [];
      })
      .addCase(fetchCastingProductions.rejected, (state, action) => {
        state.loading = false;
        state.error =
          action.payload || "Error while fetching castingProductions";
      })
      .addCase(deleteCastingProductionItems.pending, (state) => {
        state.deleting = true;
        state.error = "";
      })
      .addCase(deleteCastingProductionItems.fulfilled, (state) => {
        state.deleting = false;
        state.selectedRowIds = [];
      })
      .addCase(deleteCastingProductionItems.rejected, (state, action) => {
        state.deleting = false;
        state.error =
          action.payload || "Error while deleting castingProductions";
      });
  },
});

export const {
  clearCastingProductionsSelection,
  setCastingProductionsPage,
  setCastingProductionsSelection,
} = castingProductionsSlice.actions;

export const selectCastingProductionsRows = (state) =>
  state.castingProductions.rows;
export const selectCastingProductionsPagination = (state) =>
  state.castingProductions.pagination;
export const selectCastingProductionsPage = (state) =>
  state.castingProductions.page;
export const selectCastingProductionsLoading = (state) =>
  state.castingProductions.loading;
export const selectCastingProductionsDeleting = (state) =>
  state.castingProductions.deleting;
export const selectCastingProductionsSelectedRowIds = (state) =>
  state.castingProductions.selectedRowIds;
export const selectCastingProductionsError = (state) =>
  state.castingProductions.error;

export default castingProductionsSlice.reducer;
