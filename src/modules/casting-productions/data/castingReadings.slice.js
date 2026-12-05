import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import {
  getCastingReadings,
  addCastingReading
} from './castingReadings.service';

export const fetchCastingReadings = createAsyncThunk(
  'castingReadings/fetch',
  async ({ batchId, page = 1 }, { rejectWithValue }) => {
    const res = await getCastingReadings(batchId, page);
    return res.success
      ? res.data
      : rejectWithValue(res.message || 'Unable to load batch readings');
  }
);
export const saveCastingReading = createAsyncThunk(
  'castingReadings/save',
  async ({ batchId, payload }, { rejectWithValue }) => {
    const res = await addCastingReading(batchId, payload);
    return res.success
      ? res.data
      : rejectWithValue({
          message: res.message || 'Unable to save reading',
          errors: res.errors || {}
        });
  }
);
const slice = createSlice({
  name: 'castingReadings',
  initialState: {
    batchId: null,
    context: null,
    loading: false,
    saving: false,
    error: '',
    requestId: null
  },
  reducers: {
    clearCastingReadings (state) {
      state.context = null;
      state.batchId = null;
      state.error = '';
      state.requestId = null;
    }
  },
  extraReducers: builder =>
    builder
      .addCase(fetchCastingReadings.pending, (state, action) => {
        if (String(state.batchId) !== String(action.meta.arg.batchId)) {
          state.context = null;
          state.batchId = action.meta.arg.batchId;
        }
        state.loading = true;
        state.error = '';
        state.requestId = action.meta.requestId;
      })
      .addCase(fetchCastingReadings.fulfilled, (state, action) => {
        if (state.requestId !== action.meta.requestId) return;
        state.loading = false;
        const next = action.payload;
        if (action.meta.arg.page > 1 && state.context) {
          const seen = new Set(state.context.history.map(row => row.check_id));
          next.history = [
            ...state.context.history,
            ...next.history.filter(row => !seen.has(row.check_id))
          ];
        }
        state.context = next;
      })
      .addCase(fetchCastingReadings.rejected, (state, action) => {
        if (state.requestId !== action.meta.requestId) return;
        state.loading = false;
        state.error = action.payload || action.error.message;
      })
      .addCase(saveCastingReading.pending, state => {
        state.saving = true;
      })
      .addCase(saveCastingReading.fulfilled, state => {
        state.saving = false;
      })
      .addCase(saveCastingReading.rejected, state => {
        state.saving = false;
      })
});
export const { clearCastingReadings } = slice.actions;
export default slice.reducer;
