import React from "react";
import { Tabs } from "expo-router";
import { Image } from "react-native";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function TabLayout() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: true,
        tabBarStyle: {
          height: 70,
          backgroundColor: "#F3F4F6",
          marginBottom: insets.bottom,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: "500",
          marginTop: 0,
        },
        tabBarActiveTintColor: "#E91E24",
        tabBarInactiveTintColor: "#000",
      }}
    >
      {/* Home */}
      <Tabs.Screen
        name="home"
        options={{
          title: t("welcome"),
          tabBarLabel: t("welcome"),
          tabBarIcon: ({ focused }) => (
            <Image
              source={require("@/assets/images/home_icon.png")}
              style={{
                width: 24,
                height: 24,
                tintColor: focused ? "#E91E24" : "#000",
              }}
              resizeMode="contain"
            />
          ),
        }}
      />

      {/* My Courses */}
      <Tabs.Screen
        name="courses"
        options={{
          title: t("my_courses"),
          tabBarLabel: t("my_courses"),
          tabBarIcon: ({ focused }) => (
            <Image
              source={require("@/assets/images/mycourse_icon.png")}
              style={{
                width: 24,
                height: 24,
                tintColor: focused ? "#E91E24" : "#000",
              }}
              resizeMode="contain"
            />
          ),
        }}
      />

      {/* Quiz */}
      <Tabs.Screen
        name="quiz"
        options={{
          title: t("quiz"),
          tabBarLabel: t("quiz"),
          tabBarIcon: ({ focused }) => (
            <Image
              source={require("@/assets/images/quiz_icon.png")}
              style={{
                width: 24,
                height: 24,
                tintColor: focused ? "#E91E24" : "#000",
              }}
              resizeMode="contain"
            />
          ),
        }}
      />

      {/* My Profile */}
      <Tabs.Screen
        name="profile"
        options={{
          title: t("manage_profile"),
          tabBarLabel: t("manage_profile"),
          tabBarIcon: ({ focused }) => (
            <Image
              source={require("@/assets/images/profile_icon.png")}
              style={{
                width: 24,
                height: 24,
                tintColor: focused ? "#E91E24" : "#000",
              }}
              resizeMode="contain"
            />
          ),
        }}
      />
    </Tabs>
  );
}
