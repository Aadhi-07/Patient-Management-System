import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import dashboardReducer from '../features/dashboard/dashboardSlice';
import patientsReducer from '../features/patients/patientsSlice';
import billsReducer from '../features/bills/billsSlice';
import paymentsReducer from '../features/payments/paymentsSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    dashboard: dashboardReducer,
    patients: patientsReducer,
    bills: billsReducer,
    payments: paymentsReducer,
  },
});