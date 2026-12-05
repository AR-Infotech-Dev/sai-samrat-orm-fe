import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { deleteShifts, getShiftsList } from "./shifts.service";
import { normalizeShiftRow } from "../utils/shift.utils";

const initialState = {
  rows: [],
  pagination: {},
  page: 1,
  loading: false,
  deleting: false,
  selectedRowIds: [],
  error: "",
};

export const fetchShifts = createAsyncThunk(
  "shifts/fetchShifts",
  async ({ filterState, page }, { rejectWithValue }) => {
    const res = await getShiftsList({ filterState, page });

    if (!res.success) {
      return rejectWithValue(res?.message || "Error while fetching shifts");
    }

    return {
      rows: (res.data || []).map(normalizeShiftRow),
      pagination: res.pagination || {},
    };
  },
);

export const deleteShiftItems = createAsyncThunk(
  "shifts/deleteShiftItems",
  async (selectedRowIds, { rejectWithValue }) => {
    const res = await deleteShifts(selectedRowIds);

    if (!res.success) {
      return rejectWithValue(res?.message || "Error while deleting shifts");
    }

    return {
      message: res?.message || "Shifts deleted successfully",
      deletedIds: selectedRowIds,
    };
  },
);

const shiftsSlice = createSlice({
  name: "shifts",
  initialState,
  reducers: {
    setShiftsPage(state, action) {
      state.page = action.payload || 1;
    },
    setShiftsSelection(state, action) {
      state.selectedRowIds = Array.isArray(action.payload)
        ? action.payload
        : [];
    },
    clearShiftsSelection(state) {
      state.selectedRowIds = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchShifts.pending, (state) => {
        state.loading = true;
        state.error = "";
      })
      .addCase(fetchShifts.fulfilled, (state, action) => {
        state.loading = false;
        state.rows = action.payload.rows;
        state.pagination = action.payload.pagination;
        state.selectedRowIds = [];
      })
      .addCase(fetchShifts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Error while fetching shifts";
      })
      .addCase(deleteShiftItems.pending, (state) => {
        state.deleting = true;
        state.error = "";
      })
      .addCase(deleteShiftItems.fulfilled, (state) => {
        state.deleting = false;
        state.selectedRowIds = [];
      })
      .addCase(deleteShiftItems.rejected, (state, action) => {
        state.deleting = false;
        state.error = action.payload || "Error while deleting shifts";
      });
  },
});

export const { clearShiftsSelection, setShiftsPage, setShiftsSelection } =
  shiftsSlice.actions;

export const selectShiftsRows = (state) => state.shifts.rows;
export const selectShiftsPagination = (state) => state.shifts.pagination;
export const selectShiftsPage = (state) => state.shifts.page;
export const selectShiftsLoading = (state) => state.shifts.loading;
export const selectShiftsDeleting = (state) => state.shifts.deleting;
export const selectShiftsSelectedRowIds = (state) =>
  state.shifts.selectedRowIds;
export const selectShiftsError = (state) => state.shifts.error;

export default shiftsSlice.reducer;
