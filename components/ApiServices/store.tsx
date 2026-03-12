import { configureStore } from "@reduxjs/toolkit";
import { apiService } from "./apiService";
import authReducer, {
  restoreAuth,
  resetAuth,
} from "./authSlice";
import AsyncStorage from "@react-native-async-storage/async-storage";

export const store = configureStore({
  reducer: {
    [apiService.reducerPath]: apiService.reducer,
    auth: authReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(apiService.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

// ⏱ 30 days in ms
const THIRTY_DAYS = 30 * 24 * 60 * 60 * 1000;

// ✅ Restore + Auto Logout
export const loadAuthData = async (dispatch: AppDispatch) => {
  try {
    const jsonValue = await AsyncStorage.getItem("authData");
    if (!jsonValue) return;

    const data = JSON.parse(jsonValue);
    const now = Date.now();

    if (
      !data.token ||
      !data.user ||
      !data.loggedInAt ||
      now - data.loggedInAt > THIRTY_DAYS
    ) {
      dispatch(resetAuth());
      await AsyncStorage.removeItem("authData");
      return;
    }

    dispatch(
      restoreAuth({
        token: data.token,
        user: data.user,
        loggedInAt: data.loggedInAt,
      })
    );
  } catch (error) {
    console.error("Error loading auth data:", error);
    dispatch(resetAuth());
  }
};
