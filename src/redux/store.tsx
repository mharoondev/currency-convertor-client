import { configureStore } from "@reduxjs/toolkit";
import currencyReducer from "./slices/currencySlice";
export const store = configureStore({
  reducer: {
    currency: currencyReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // Ignore these field paths in all actions
        ignoredActionPaths: [
          "payload.createdAt",
          "payload.updatedAt",
        ],
        // Ignore these paths in the state
        ignoredPaths: [
          "currency.data.createdAt",
          "currency.data.updatedAt",
        ],
      },
    }),
});

// ✅ Export types for usage in components
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export default store;
