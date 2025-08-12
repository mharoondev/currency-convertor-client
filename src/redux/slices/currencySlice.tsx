import { createSlice } from "@reduxjs/toolkit";

// Types
export interface ConversionRates {
  [currencyCode: string]: number; 
}

export interface CurrencyData {
  _id: string;
  base_code: string;
  conversion_rates: ConversionRates;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

export interface CurrencyState {
  data: CurrencyData | null; 
  loading: boolean;
  error: string | null;
}

// Initial State
const initialState: CurrencyState = {
  data: null,
  loading: false,
  error: null,
};

const currencySlice = createSlice({
  name: "currency",
  initialState,
  reducers: {
    getCurrencyStart(state) {
      state.loading = true;
      state.error = null;
    },
    getCurrencySuccess(state, action) {
      state.loading = false;
      state.data = action.payload;
    },
    getCurrencyFailure(state, action) {
      state.loading = false;
      state.error = action.payload;
    },
    clearCurrency(state) {
      state.data = null;
      state.error = null;
      state.loading = false;
    },
  },
});

export const {
  getCurrencyStart,
  getCurrencySuccess,
  getCurrencyFailure,
  clearCurrency,
} = currencySlice.actions;

export default currencySlice.reducer;
