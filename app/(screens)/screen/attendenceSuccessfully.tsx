import React from "react";
import { View, Text, Image, StyleSheet } from "react-native";
import GradientBackground from "@/components/GradientBackground";
import PlaceHeader from "@/components/modals/placeHeader";
import { useTranslation } from "react-i18next"; // ✅ Added for multilingual support

export default function AttendenceSuccessfully() {
  const { t } = useTranslation(); // ✅ initialize translation hook

  return (
    <GradientBackground style={styles.container}>
      {/* Header */}
      <PlaceHeader
        title={t("mark_attendance")}
        iconColor="#EBEFF2"
        titleColor="#EBEFF2"
      />

      {/* Content */}
      <View style={styles.content}>
        {/* Profile Image */}
        <Image
          source={require("@/assets/images/profilePic.png")}
          style={styles.profileImage}
        />

        {/* Success Icon */}
        <Image
          source={require("@/assets/images/successIcon.png")}
          style={styles.tickIcon}
        />

        {/* Success Message */}
        <Text style={styles.successText}>{t("attendance_success")}</Text>

        {/* Details Section */}
        <View style={styles.details}>
          <View style={styles.detailRow}>
            <Image
              source={require("@/assets/images/userIcon.png")}
              style={styles.icon}
            />
            <Text style={styles.detailText}>{t("username_example")}</Text>
          </View>

          <View style={styles.detailRow}>
            <Image
              source={require("@/assets/images/calender.png")}
              style={styles.icon}
            />
            <Text style={styles.detailText}>{t("attendance_date_example")}</Text>
          </View>

          <View style={styles.detailRow}>
            <Image
              source={require("@/assets/images/idIcon.png")}
              style={styles.icon}
            />
            <Text style={styles.detailText}>{t("attendance_id_example")}</Text>
          </View>
        </View>
      </View>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
  },
  content: {
    flex: 1,
    marginTop: 40,
  },
  profileImage: {
    width: 330,
    height: 368,
    borderRadius: 10,
    marginBottom: 20,
    alignSelf: "center",
  },
  tickIcon: {
    width: 44,
    height: 44,
    marginBottom: 10,
    alignSelf: "center",
  },
  successText: {
    fontSize: 20,
    fontWeight: "600",
    color: "#00FF66",
    textAlign: "center",
    marginBottom: 25,
  },
  details: {
    width: "100%",
    paddingHorizontal: 20,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  icon: {
    width: 24,
    height: 24,
    marginRight: 10,
    tintColor: "#FFFFFF",
  },
  detailText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "400",
  },
});
