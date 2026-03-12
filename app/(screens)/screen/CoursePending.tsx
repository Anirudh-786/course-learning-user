import React from "react";
import { View, Text, Image, StyleSheet, TouchableOpacity } from "react-native";
import GradientBackground from "@/components/GradientBackground";
import PlaceHeader from "@/components/modals/placeHeader";
import { useTranslation } from "react-i18next"; // ✅ Added for translations

export default function CourseCompletionScreen() {
  const { t } = useTranslation(); // ✅ use translation hook

  return (
    <GradientBackground style={styles.container}>
      <PlaceHeader title="" iconColor="#EBEFF2" titleColor="#EBEFF2" />

      <View style={styles.content}>
        {/* Certificate Icon + Text + Badge */}
        <View style={styles.row}>
          <Image
            source={require("@/assets/images/Certificate.png")}
            style={styles.icon}
            resizeMode="contain"
          />

          <View style={styles.textSection}>
            <View style={styles.rowBetween}>
              <Text style={styles.certificateText}>
                {t("certificate_for")} {"\n"}Python For Beginners
              </Text>

              <TouchableOpacity style={styles.pendingBadge}>
                <Text style={styles.pendingText}>{t("pending")}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Info Text */}
        <Text style={styles.infoText}>{t("awaiting_admin_approval")}</Text>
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
    justifyContent: "center",
    alignItems: "center",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  icon: {
    width: 90,
    height: 70,
    marginRight: 15,
  },
  textSection: {
    flexDirection: "column",
    alignItems: "flex-start",
  },
  rowBetween: {
    flexDirection: "row",
    alignItems: "center",
  },
  certificateText: {
    fontSize: 16,
    color: "#FFFFFF",
    fontFamily: "Inter-SemiBold",
    lineHeight: 22,
  },
  pendingBadge: {
    backgroundColor: "#FF7A00",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 4,
    marginLeft: 10,
    marginBottom: 70,
  },
  pendingText: {
    color: "#fff",
    fontSize: 13,
    fontFamily: "Inter-Medium",
  },
  infoText: {
    color: "#C5C5C5",
    fontSize: 14,
    fontFamily: "Inter-Regular",
    marginTop: 10,
  },
});
