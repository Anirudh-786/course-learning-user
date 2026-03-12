/* eslint-disable import/no-duplicates */
/* eslint-disable @typescript-eslint/no-unused-vars */
import "react-native-gesture-handler";
import React, { useEffect, useState } from "react";
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import "react-native-reanimated";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";
import { Provider, useDispatch, useSelector } from "react-redux";
import { store, loadAuthData } from "@/components/ApiServices/store";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { RootState } from "@/components/ApiServices/store";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import "@/components/i18n";
import { LanguageProvider } from "@/components/LanguageContext";

// Prevent auto hide
SplashScreen.preventAutoHideAsync().catch(() => {});

function AuthNavigator() {
  const colorScheme = useColorScheme();
  const { isLoggedIn } = useSelector((state: RootState) => state.auth);

  return (
    <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
      {isLoggedIn ? (
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(screens)" />
        </Stack>
      ) : (
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(auth)" />
        </Stack>
      )}
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}

function AppInitializer() {
  const dispatch = useDispatch();
  const [isRestored, setIsRestored] = useState(false);

  useEffect(() => {
    const init = async () => {
      await loadAuthData(dispatch);
      setIsRestored(true);
    };
    init();
  }, [dispatch]);

  if (!isRestored) return null;

  return <AuthNavigator />;
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    "Inter-Regular": require("../assets/fonts/Inter-Regular.ttf"),
    "Inter-Medium": require("../assets/fonts/Inter-Medium.ttf"),
    "Inter-SemiBold": require("../assets/fonts/Inter-SemiBold.ttf"),
    "Inter-Bold": require("../assets/fonts/Inter-Bold.ttf"),
    "Inter-Italic": require("../assets/fonts/Inter-Italic.ttf"),
  });

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <LanguageProvider>
        <Provider store={store}>
          <AppInitializer />
        </Provider>
      </LanguageProvider>
    </GestureHandlerRootView>
  );
}
