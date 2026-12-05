import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { deleteVendors, getVendorsList } from "./vendors.service";
import { normalizeVendorRow } from "../utils/vendor.utils";

const initialState = {
  rows: [],
  pagination: {},
  page: 1,
  loading: false,
  deleting: false,
  selectedRowIds: [],
  error: "",
};

export const fetchVendors = createAsyncThunk(
  "vendors/fetchVendors",
  async ({ filterState, page }, { rejectWithValue }) => {
    const res = await getVendorsList({ filterState, page });

    if (!res.success) {
      return rejectWithValue(res?.message || "Error while fetching vendors");
    }

    return {
      rows: (res.data || []).map(normalizeVendorRow),
      pagination: res.pagination || {},
    };
  },
);

export const deleteVendorItems = createAsyncThunk(
  "vendors/deleteVendorItems",
  async (selectedRowIds, { rejectWithValue }) => {
    const res = await deleteVendors(selectedRowIds);

    if (!res.success) {
      return rejectWithValue(res?.message || "Error while deleting vendors");
    }

    return {
      message: res?.message || "Vendors deleted successfully",
      deletedIds: selectedRowIds,
    };
  },
);

const vendorsSlice = createSlice({
  name: "vendors",
  initialState,
  reducers: {
    setVendorsPage(state, action) {
      state.page = action.payload || 1;
    },
    setVendorsSelection(state, action) {
      state.selectedRowIds = Array.isArray(action.payload)
        ? action.payload
        : [];
    },
    clearVendorsSelection(state) {
      state.selectedRowIds = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchVendors.pending, (state) => {
        state.loading = true;
        state.error = "";
      })
      .addCase(fetchVendors.fulfilled, (state, action) => {
        state.loading = false;
        state.rows = action.payload.rows;
        state.pagination = action.payload.pagination;
        state.selectedRowIds = [];
      })
      .addCase(fetchVendors.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Error while fetching vendors";
      })
      .addCase(deleteVendorItems.pending, (state) => {
        state.deleting = true;
        state.error = "";
      })
      .addCase(deleteVendorItems.fulfilled, (state) => {
        state.deleting = false;
        state.selectedRowIds = [];
      })
      .addCase(deleteVendorItems.rejected, (state, action) => {
        state.deleting = false;
        state.error = action.payload || "Error while deleting vendors";
      });
  },
});

export const { clearVendorsSelection, setVendorsPage, setVendorsSelection } =
  vendorsSlice.actions;

export const selectVendorsRows = (state) => state.vendors.rows;
export const selectVendorsPagination = (state) => state.vendors.pagination;
export const selectVendorsPage = (state) => state.vendors.page;
export const selectVendorsLoading = (state) => state.vendors.loading;
export const selectVendorsDeleting = (state) => state.vendors.deleting;
export const selectVendorsSelectedRowIds = (state) =>
  state.vendors.selectedRowIds;
export const selectVendorsError = (state) => state.vendors.error;

export default vendorsSlice.reducer;
