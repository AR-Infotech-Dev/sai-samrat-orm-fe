import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { deleteMaterials, getMaterialsList } from "./materials.service";
import { normalizeMaterialRow } from "../utils/material.utils";

const initialState = {
  rows: [],
  pagination: {},
  page: 1,
  loading: false,
  deleting: false,
  selectedRowIds: [],
  error: "",
};

export const fetchMaterials = createAsyncThunk(
  "materials/fetchMaterials",
  async ({ filterState, page }, { rejectWithValue }) => {
    const res = await getMaterialsList({ filterState, page });

    if (!res.success) {
      return rejectWithValue(res?.message || "Error while fetching materials");
    }

    return {
      rows: (res.data || []).map(normalizeMaterialRow),
      pagination: res.pagination || {},
    };
  },
);

export const deleteMaterialItems = createAsyncThunk(
  "materials/deleteMaterialItems",
  async (selectedRowIds, { rejectWithValue }) => {
    const res = await deleteMaterials(selectedRowIds);

    if (!res.success) {
      return rejectWithValue(res?.message || "Error while deleting materials");
    }

    return {
      message: res?.message || "Materials deleted successfully",
      deletedIds: selectedRowIds,
    };
  },
);

const materialsSlice = createSlice({
  name: "materials",
  initialState,
  reducers: {
    setMaterialsPage(state, action) {
      state.page = action.payload || 1;
    },
    setMaterialsSelection(state, action) {
      state.selectedRowIds = Array.isArray(action.payload)
        ? action.payload
        : [];
    },
    clearMaterialsSelection(state) {
      state.selectedRowIds = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMaterials.pending, (state) => {
        state.loading = true;
        state.error = "";
      })
      .addCase(fetchMaterials.fulfilled, (state, action) => {
        state.loading = false;
        state.rows = action.payload.rows;
        state.pagination = action.payload.pagination;
        state.selectedRowIds = [];
      })
      .addCase(fetchMaterials.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Error while fetching materials";
      })
      .addCase(deleteMaterialItems.pending, (state) => {
        state.deleting = true;
        state.error = "";
      })
      .addCase(deleteMaterialItems.fulfilled, (state) => {
        state.deleting = false;
        state.selectedRowIds = [];
      })
      .addCase(deleteMaterialItems.rejected, (state, action) => {
        state.deleting = false;
        state.error = action.payload || "Error while deleting materials";
      });
  },
});

export const {
  clearMaterialsSelection,
  setMaterialsPage,
  setMaterialsSelection,
} = materialsSlice.actions;

export const selectMaterialsRows = (state) => state.materials.rows;
export const selectMaterialsPagination = (state) => state.materials.pagination;
export const selectMaterialsPage = (state) => state.materials.page;
export const selectMaterialsLoading = (state) => state.materials.loading;
export const selectMaterialsDeleting = (state) => state.materials.deleting;
export const selectMaterialsSelectedRowIds = (state) =>
  state.materials.selectedRowIds;
export const selectMaterialsError = (state) => state.materials.error;

export default materialsSlice.reducer;
