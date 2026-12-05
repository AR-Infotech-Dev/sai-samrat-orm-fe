import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { getInspectionBatches } from "./inspection.service";
export const fetchInspectionBatches = createAsyncThunk(
  "inspection/batches",
  async (filters, { rejectWithValue }) => {
    const res = await getInspectionBatches(filters);
    return res.success
      ? res.data || []
      : rejectWithValue(res.message || "Unable to load production batches");
  },
);
const slice = createSlice({
  name: "inspection",
  initialState: { rows: [], loading: false, error: "", requestId: null },
  reducers: {
    clearInspectionBatches(state) {
      state.rows = [];
      state.error = "";
      state.loading = false;
      state.requestId = null;
    },
  },
  extraReducers: (builder) =>
    builder
      .addCase(fetchInspectionBatches.pending, (state, action) => {
        state.loading = true;
        state.error = "";
        state.rows = [];
        state.requestId = action.meta.requestId;
      })
      .addCase(fetchInspectionBatches.fulfilled, (state, action) => {
        if (state.requestId !== action.meta.requestId) return;
        state.loading = false;
        state.rows = action.payload;
      })
      .addCase(fetchInspectionBatches.rejected, (state, action) => {
        if (state.requestId !== action.meta.requestId) return;
        state.loading = false;
        state.error = action.payload || action.error.message;
      }),
});
export const { clearInspectionBatches } = slice.actions;
export default slice.reducer;
