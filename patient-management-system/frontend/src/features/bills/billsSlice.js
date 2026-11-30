import { createAsyncThunk, createSlice, isAnyOf } from '@reduxjs/toolkit';
import api, { getError } from '../../api/axios';

const thunk = (name, fn) =>
  createAsyncThunk(`bills/${name}`, async (arg, { rejectWithValue }) => {
    try {
      const { data } = await fn(arg);
      return data.data;
    } catch (err) {
      return rejectWithValue(getError(err));
    }
  });

export const fetchBills = thunk('fetchAll', () => api.get('/bills'));
export const fetchBillById = thunk('fetchOne', (id) => api.get(`/bills/${id}`));
export const createBill = thunk('create', (body) => api.post('/bills', body));
export const updateBill = thunk('update', ({ id, data }) => api.put(`/bills/${id}`, data));
export const deleteBill = thunk('delete', (id) => api.delete(`/bills/${id}`));

const mutations = [createBill, updateBill, deleteBill];

const billsSlice = createSlice({
  name: 'bills',
  initialState: { items: [], selected: null, loading: false, saving: false, error: null, saveError: null },
  reducers: {
    clearBillSaveError(state) {
      state.saveError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBills.pending, (s) => { s.loading = true; s.error = null; })
      .addCase(fetchBills.fulfilled, (s, a) => { s.loading = false; s.items = a.payload; })
      .addCase(fetchBills.rejected, (s, a) => { s.loading = false; s.error = a.payload; })
      .addCase(fetchBillById.pending, (s) => { s.loading = true; s.selected = null; })
      .addCase(fetchBillById.fulfilled, (s, a) => { s.loading = false; s.selected = a.payload; })
      .addCase(fetchBillById.rejected, (s, a) => { s.loading = false; s.error = a.payload; })
      .addMatcher(isAnyOf(...mutations.map((t) => t.pending)), (s) => { s.saving = true; s.saveError = null; })
      .addMatcher(isAnyOf(...mutations.map((t) => t.fulfilled)), (s) => { s.saving = false; })
      .addMatcher(isAnyOf(...mutations.map((t) => t.rejected)), (s, a) => { s.saving = false; s.saveError = a.payload; });
  },
});

export const { clearBillSaveError } = billsSlice.actions;
export default billsSlice.reducer;