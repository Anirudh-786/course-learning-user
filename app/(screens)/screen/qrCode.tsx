import React from "react";
import { View, Text, Image, StyleSheet, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import GradientBackground from "@/components/GradientBackground";
import PlaceHeader from "@/components/modals/placeHeader";
import { useTranslation } from "react-i18next"; // ✅ Added for multilingual support

export default function QrCode() {
  const router = useRouter();
  const { t } = useTranslation(); // ✅ Translation hook

  return (
    <GradientBackground style={styles.container}>
      <PlaceHeader
        title={t("mark_attendance")}
        iconColor="#EBEFF2"
        titleColor="#EBEFF2"
      />

      {/* Content */}
      <View style={styles.content}>
        <Text style={styles.text}>
          {t("scan_qr_to_mark_attendance")}
        </Text>

        <TouchableOpacity
          onPress={() => router.push("/screen/attendenceSuccessfully")}
        >
          <Image
            source={require("@/assets/images/qrCode.png")}
            style={styles.qrImage}
          />
        </TouchableOpacity>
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
    alignItems: "center",
    justifyContent: "center",
  },
  text: {
    fontSize: 24,
    color: "#FFFFFF",
    textAlign: "center",
    marginBottom: 70,
    fontWeight: "400",
  },
  qrImage: {
    width: 183,
    height: 183,
    resizeMode: "contain",
  },
});
