import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  ActivityIndicator,
  Modal,
} from "react-native";
import { router, useFocusEffect } from "expo-router";
import GradientBackground from "@/components/GradientBackground";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "@/components/ApiServices/store";
import { useGetProfileQuery } from "@/components/ApiServices/apiService";
import { resetAuth } from "@/components/ApiServices/authSlice";
import { useTranslation } from "react-i18next";

export default function ProfileScreen() {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const token = useSelector((state: RootState) => state.auth.token);
  // console.log("Auth Token:", token);
  const userId = useSelector((state: RootState) => state.auth.user?._id);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const { data, isLoading, error, refetch, isFetching } = useGetProfileQuery(
    userId || "",
    { skip: !userId }
  );

  useFocusEffect(
    useCallback(() => {
      if (userId) refetch();
    }, [userId, refetch])
  );

  const handleLogout = () => {
    dispatch(resetAuth());
    setShowLogoutModal(false);
    router.replace("/(auth)/login");
  };

  const menuItems = [
    {
      title: t("manage_profile"),
      icon: require("../../../assets/images/manage_profile.png"),
      onPress: () => router.push("/(screens)/screen/editProfile"),
    },
    {
      title: t("refer_earn"),
      icon: require("../../../assets/images/earn_refafer.png"),
      onPress: () => router.push("/(screens)/screen/earn"),
    },
    {
      title: t("reminder"),
      icon: require("../../../assets/images/remainder.png"),
      onPress: () => router.push("/(screens)/screen/setReminder"),
    },
    {
      title: t("exam"),
      icon: require("../../../assets/images/exam_icon.png"),
      onPress: () => router.push("/(screens)/screen/exam"),
    },
    {
      title: t("attendance"),
      icon: require("../../../assets/images/attendance_icon.png"),
      onPress: () => router.push("/(screens)/screen/attendence"),
    },
    {
      title: t("logout"),
      icon: require("../../../assets/images/logout_icon.png"),
      onPress: () => setShowLogoutModal(true),
    },
  ];

  if (isLoading || isFetching) {
    return (
      <GradientBackground style={styles.container}>
        <ActivityIndicator
          size="large"
          color="#C8031E"
          style={{ flex: 1, justifyContent: "center" }}
        />
      </GradientBackground>
    );
  }

  if (error || !data?.success) {
    return (
      <GradientBackground style={styles.container}>
        <Text style={styles.errorText}>{t("failed_profile")}</Text>
      </GradientBackground>
    );
  }

  const user = data.data;

  return (
    <GradientBackground style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.name}>{user.name || "User Name"}</Text>
        <Text style={styles.email}>{user.email || "example@gmail.com"}</Text>
      </View>

      {/* Profile Image */}
      <Image
        source={
          user.picture
            ? { uri: user.picture }
            : require("../../../assets/images/profile_image.png")
        }
        style={styles.profileImage}
      />

      {/* Language Switcher */}
      {/* <View style={{ flexDirection: "row", marginTop: 10 }}>
        <TouchableOpacity
          onPress={() => i18n.changeLanguage("en")}
          style={styles.langBtn}
        >
          <Text>EN</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => i18n.changeLanguage("hi")}
          style={styles.langBtn}
        >
          <Text>हिं</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => i18n.changeLanguage("mr")}
          style={styles.langBtn}
        >
          <Text>मरा</Text>
        </TouchableOpacity>
      </View> */}

      {/* Menu List */}
      <ScrollView
        style={styles.menuContainer}
        showsVerticalScrollIndicator={false}
      >
        {menuItems.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={styles.menuItem}
            onPress={item.onPress}
            activeOpacity={0.8}
          >
            <View style={styles.menuContent}>
              <Image source={item.icon} style={styles.menuIcon} />
              <Text style={styles.menuText}>{item.title}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Logout Modal */}
      <Modal
        visible={showLogoutModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowLogoutModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>{t("logout_confirm")}</Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setShowLogoutModal(false)}
              >
                <Text style={styles.cancelButtonText}>{t("no")}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.confirmButton]}
                onPress={handleLogout}
              >
                <Text style={styles.confirmButtonText}>{t("yes")}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center" },
  header: {
    height: 186,
    width: "100%",
    backgroundColor: "#C8031E",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#A5A5A5",
    borderRadius: 8,
  },
  profileImage: { width: 105, height: 105, borderRadius: 52, marginTop: -52 },
  name: { fontSize: 16, color: "#fff", fontFamily: "Inter-SemiBold" },
  email: {
    fontSize: 12,
    color: "#fff",
    fontFamily: "Inter-Regular",
    opacity: 0.9,
  },
  menuContainer: { flex: 1, padding: 16, width: "100%", marginTop: 20 },
  menuItem: {
    backgroundColor: "#F8F8F8",
    borderRadius: 8,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#E6E6E6",
  },
  menuContent: { flexDirection: "row", alignItems: "center" },
  menuIcon: { width: 28, height: 28, marginRight: 10, resizeMode: "contain" },
  menuText: { fontSize: 18, color: "#000", fontFamily: "Inter-Medium" },
  errorText: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    fontSize: 16,
    color: "#C8031E",
    textAlign: "center",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    backgroundColor: "#FFF",
    borderRadius: 8,
    padding: 20,
    width: "80%",
    alignItems: "center",
  },
  modalTitle: {
    fontSize: 18,
    color: "#000",
    fontFamily: "Inter-Medium",
    textAlign: "center",
    marginBottom: 20,
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 6,
    marginHorizontal: 5,
    alignItems: "center",
  },
  cancelButton: {
    backgroundColor: "#F0F0F0",
    borderWidth: 1,
    borderColor: "#CCC",
  },
  confirmButton: { backgroundColor: "#C8031E" },
  cancelButtonText: { fontSize: 16, color: "#000", fontFamily: "Inter-Medium" },
  confirmButtonText: {
    fontSize: 16,
    color: "#FFF",
    fontFamily: "Inter-Medium",
  },
  langBtn: {
    backgroundColor: "#EDEDED",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    marginHorizontal: 4,
  },
});
