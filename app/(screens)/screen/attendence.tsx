import React from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from "react-native";
import GradientBackground from "@/components/GradientBackground";
import PlaceHeader from "@/components/modals/placeHeader";
import { router } from "expo-router";
import { useTranslation } from "react-i18next"; // ✅ Added for i18n

const { width } = Dimensions.get("window");

export default function MarkAttendanceScreen() {
  const { t } = useTranslation(); // ✅ Initialize translation hook

  return (
    <GradientBackground style={styles.container}>
      {/* Header */}
      <PlaceHeader
        title={t("mark_attendance")}
        iconColor="#EBEFF2"
        titleColor="#EBEFF2"
      />

      {/* Heading */}
      <Text style={styles.heading}>
        {t("select_to_mark_attendance")}
      </Text>

      {/* Attendance Options */}
      <View style={styles.optionContainer}>
        {/* Scan QR */}
        <TouchableOpacity
          style={[styles.optionCard, { backgroundColor: "#F5AA2C" }]}
          onPress={() => router.push("/screen/qrCode")}
        >
          <Image
            source={require("@/assets/images/qrCode.png")}
            style={styles.icon}
          />
          <Text style={styles.optionTitle}>{t("scan_qr")}</Text>
          <Text style={styles.optionSubtitle}>
            {t("scan_qr_description")}
          </Text>
        </TouchableOpacity>

        {/* Face Recognition */}
        <TouchableOpacity
          style={[styles.optionCard, { backgroundColor: "#00C0EB" }]}
          onPress={() => router.push("/screen/faceRec")}
        >
          <Image
            source={require("@/assets/images/face-recognition.png")}
            style={styles.icon}
          />
          <Text style={styles.optionTitle}>{t("face_recognition")}</Text>
          <Text style={styles.optionSubtitle}>
            {t("face_recognition_description")}
          </Text>
        </TouchableOpacity>
      </View>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    position: "relative",
  },
  heading: {
    fontSize: 24,
    color: "#FFFFFF",
    fontWeight: "500",
    textAlign: "center",
    marginTop: 40,
  },
  optionContainer: {
    marginTop: 80,
    alignItems: "center",
  },
  optionCard: {
    width: 171,
    height: 213,
    borderRadius: 20,
    paddingVertical: 25,
    alignItems: "center",
    marginBottom: 30,
    elevation: 4,
  },
  icon: {
    width: 64,
    height: 64,
    marginBottom: 10,
  },
  optionTitle: {
    marginTop: 16,
    fontSize: 16,
    fontWeight: "500",
    color: "#000",
  },
  optionSubtitle: {
    fontSize: 14,
    fontWeight: "300",
    color: "#333",
    textAlign: "center",
    marginTop: 20,
    width: "75%",
  },
});
