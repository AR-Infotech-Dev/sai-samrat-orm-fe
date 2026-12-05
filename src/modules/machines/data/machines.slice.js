import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { deleteMachines, getMachinesList } from "./machines.service";
import { normalizeMachinesRow } from "../utils/machines.utils";

const initialState = {
  rows: [],
  pagination: {},
  page: 1,
  loading: false,
  deleting: false,
  selectedRowIds: [],
  error: "",
};

export const fetchMachines = createAsyncThunk(
  "machines/fetchMachines",
  async ({ filterState, page }, { rejectWithValue }) => {
    const res = await getMachinesList({ filterState, page });

    if (!res.success) {
      return rejectWithValue(res?.message || "Error while fetching machines");
    }

    return {
      rows: (res.data || []).map(normalizeMachinesRow),
      pagination: res.pagination || {},
    };
  },
);

export const deleteMachinesItems = createAsyncThunk(
  "machines/deleteMachinesItems",
  async (selectedRowIds, { rejectWithValue }) => {
    const res = await deleteMachines(selectedRowIds);

    if (!res.success) {
      return rejectWithValue(res?.message || "Error while deleting machines");
    }

    return {
      message: res?.message || "Machines deleted successfully",
      deletedIds: selectedRowIds,
    };
  },
);

const machinesSlice = createSlice({
  name: "machines",
  initialState,
  reducers: {
    setMachinesPage(state, action) {
      state.page = action.payload || 1;
    },
    setMachinesSelection(state, action) {
      state.selectedRowIds = Array.isArray(action.payload)
        ? action.payload
        : [];
    },
    clearMachinesSelection(state) {
      state.selectedRowIds = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMachines.pending, (state) => {
        state.loading = true;
        state.error = "";
      })
      .addCase(fetchMachines.fulfilled, (state, action) => {
        state.loading = false;
        state.rows = action.payload.rows;
        state.pagination = action.payload.pagination;
        state.selectedRowIds = [];
      })
      .addCase(fetchMachines.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Error while fetching machines";
      })
      .addCase(deleteMachinesItems.pending, (state) => {
        state.deleting = true;
        state.error = "";
      })
      .addCase(deleteMachinesItems.fulfilled, (state) => {
        state.deleting = false;
        state.selectedRowIds = [];
      })
      .addCase(deleteMachinesItems.rejected, (state, action) => {
        state.deleting = false;
        state.error = action.payload || "Error while deleting machines";
      });
  },
});

export const { clearMachinesSelection, setMachinesPage, setMachinesSelection } =
  machinesSlice.actions;

export const selectMachinesRows = (state) => state.machines.rows;
export const selectMachinesPagination = (state) => state.machines.pagination;
export const selectMachinesPage = (state) => state.machines.page;
export const selectMachinesLoading = (state) => state.machines.loading;
export const selectMachinesDeleting = (state) => state.machines.deleting;
export const selectMachinesSelectedRowIds = (state) =>
  state.machines.selectedRowIds;
export const selectMachinesError = (state) => state.machines.error;

export default machinesSlice.reducer;
