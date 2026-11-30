import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import api, { getError } from '../../api/axios';

const thunk = (name, fn) =>
  createAsyncThunk(`payments/${name}`, async (arg, { rejectWithValue }) => {
    try {
      const { data } = await fn(arg);
      return data.data;
    } catch (err) {
      return rejectWithValue(getError(err));
    }
  });

export const createOrder = thunk('createOrder', (billId) => api.post('/payments/order', { billId }));
export const verifyPayment = thunk('verify', (body) => api.post('/payments/verify', body));
export const reportPaymentStatus = thunk('reportStatus', (body) => api.post('/payments/status', body));
export const fetchPayments = thunk('fetchAll', () => api.get('/payments'));

const paymentsSlice = createSlice({
  name: 'payments',
  initialState: {
    history: [],
    status: 'idle', // idle | processing | success | failed | cancelled
    loading: false,
    historyLoading: false,
    error: null,
  },
  reducers: {
    resetPaymentStatus(state) {
      state.status = 'idle';
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createOrder.pending, (s) => { s.loading = true; s.status = 'processing'; s.error = null; })
      .addCase(createOrder.fulfilled, (s) => { s.loading = false; })
      .addCase(createOrder.rejected, (s, a) => { s.loading = false; s.status = 'failed'; s.error = a.payload; })
      .addCase(verifyPayment.pending, (s) => { s.loading = true; })
      .addCase(verifyPayment.fulfilled, (s) => { s.loading = false; s.status = 'success'; })
      .addCase(verifyPayment.rejected, (s, a) => { s.loading = false; s.status = 'failed'; s.error = a.payload; })
      .addCase(reportPaymentStatus.fulfilled, (s, a) => {
        s.status = a.meta.arg.status.toLowerCase(); // 'failed' | 'cancelled'
        s.error = a.meta.arg.reason || null;
      })
      .addCase(fetchPayments.pending, (s) => { s.historyLoading = true; })
      .addCase(fetchPayments.fulfilled, (s, a) => { s.historyLoading = false; s.history = a.payload; })
      .addCase(fetchPayments.rejected, (s, a) => { s.historyLoading = false; s.error = a.payload; });
  },
});

export const { resetPaymentStatus } = paymentsSlice.actions;
export default paymentsSlice.reducer;