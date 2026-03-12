/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useEffect, useState, useRef } from "react";
import { Redirect } from "expo-router";
import { useSelector } from "react-redux";
import { RootState } from "@/components/ApiServices/store";

import { ActivityIndicator, View } from "react-native";

export default function Index() {
  const [initialRoute, setInitialRoute] = useState<string | null>(null);
  const notificationListener = useRef<any | null>(null);
  const responseListener = useRef<any | null>(null);
  const { isLoggedIn } = useSelector((state: RootState) => state.auth);
  return <Redirect href={isLoggedIn ? "/(screens)/(tabs)/home" : "/login"} />;
}
