import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  getCastingClosing,
  closeCastingBatch,
  decideCastingBatch,
} from "./castingClosing.service";

export const fetchCastingClosing = createAsyncThunk(
  "castingClosing/fetch",
  async (batchId, { rejectWithValue }) => {
    const res = await getCastingClosing(batchId);
    return res.success
      ? res.data
      : rejectWithValue(res.message || "Unable to load batch closing");
  },
);
export const saveCastingClosing = createAsyncThunk(
  "castingClosing/save",
  async ({ batchId, mode, payload }, { rejectWithValue }) => {
    const res = await (
      mode === "close" ? closeCastingBatch : decideCastingBatch
    )(batchId, payload);
    return res.success
      ? res.data
      : rejectWithValue({
          message: res.message || "Unable to save batch action",
          errors: res.errors || {},
        });
  },
);
const initialState = {
  batchId: null,
  context: null,
  loading: false,
  saving: false,
  error: "",
  requestId: null,
};
const slice = createSlice({
  name: "castingClosing",
  initialState,
  reducers: { clearCastingClosing: () => ({ ...initialState }) },
  extraReducers: (builder) =>
    builder
      .addCase(fetchCastingClosing.pending, (state, action) => {
        state.batchId = action.meta.arg;
        state.context = null;
        state.loading = true;
        state.error = "";
        state.requestId = action.meta.requestId;
      })
      .addCase(fetchCastingClosing.fulfilled, (state, action) => {
        if (state.requestId !== action.meta.requestId) return;
        state.loading = false;
        state.context = action.payload;
      })
      .addCase(fetchCastingClosing.rejected, (state, action) => {
        if (state.requestId !== action.meta.requestId) return;
        state.loading = false;
        state.error = action.payload || action.error.message;
      })
      .addCase(saveCastingClosing.pending, (state) => {
        state.saving = true;
      })
      .addCase(saveCastingClosing.fulfilled, (state) => {
        state.saving = false;
      })
      .addCase(saveCastingClosing.rejected, (state) => {
        state.saving = false;
      }),
});
export const { clearCastingClosing } = slice.actions;
export default slice.reducer;
