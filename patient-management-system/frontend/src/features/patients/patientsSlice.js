import { createAsyncThunk, createSlice, isAnyOf } from '@reduxjs/toolkit';
import api, { getError } from '../../api/axios';

const thunk = (name, fn) =>
  createAsyncThunk(`patients/${name}`, async (arg, { rejectWithValue }) => {
    try {
      const { data } = await fn(arg);
      return data.data;
    } catch (err) {
      return rejectWithValue(getError(err));
    }
  });

export const fetchPatients = thunk('fetchAll', (params) => api.get('/patients', { params }));
export const fetchPatientById = thunk('fetchOne', (id) => api.get(`/patients/${id}`));
export const addPatient = thunk('add', (body) => api.post('/patients', body));
export const updatePatient = thunk('update', ({ id, data }) => api.put(`/patients/${id}`, data));
export const deletePatient = thunk('delete', (id) => api.delete(`/patients/${id}`));

const mutations = [addPatient, updatePatient, deletePatient];

const patientsSlice = createSlice({
  name: 'patients',
  initialState: { items: [], selected: null, loading: false, saving: false, error: null, saveError: null },
  reducers: {
    clearSaveError(state) {
      state.saveError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPatients.pending, (s) => { s.loading = true; s.error = null; })
      .addCase(fetchPatients.fulfilled, (s, a) => { s.loading = false; s.items = a.payload; })
      .addCase(fetchPatients.rejected, (s, a) => { s.loading = false; s.error = a.payload; })
      .addCase(fetchPatientById.pending, (s) => { s.loading = true; s.selected = null; s.error = null; })
      .addCase(fetchPatientById.fulfilled, (s, a) => { s.loading = false; s.selected = a.payload; })
      .addCase(fetchPatientById.rejected, (s, a) => { s.loading = false; s.error = a.payload; })
      .addMatcher(isAnyOf(...mutations.map((t) => t.pending)), (s) => { s.saving = true; s.saveError = null; })
      .addMatcher(isAnyOf(...mutations.map((t) => t.fulfilled)), (s) => { s.saving = false; })
      .addMatcher(isAnyOf(...mutations.map((t) => t.rejected)), (s, a) => { s.saving = false; s.saveError = a.payload; });
  },
});

export const { clearSaveError } = patientsSlice.actions;
export default patientsSlice.reducer;