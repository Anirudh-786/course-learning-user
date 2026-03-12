import React, { useState, useEffect } from "react";
import { View, Text, Image, StyleSheet, TouchableOpacity } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import GradientBackground from "@/components/GradientBackground";
import PlaceHeader from "@/components/modals/placeHeader";
import { useTranslation } from "react-i18next"; // ✅ i18n import

export default function FaceScanScreen() {
  const { t } = useTranslation(); // ✅ translation hook
  const [permission, requestPermission] = useCameraPermissions();
  const [showCamera, setShowCamera] = useState(false);

  useEffect(() => {
    if (!permission?.granted) {
      requestPermission();
    }
  }, []);

  if (showCamera) {
    return (
      <View style={{ flex: 1 }}>
        <CameraView style={{ flex: 1 }} facing="front">
          <View style={styles.overlay}>
            <Text style={styles.scanText}>{t("scanning_face")}</Text>
          </View>
        </CameraView>
      </View>
    );
  }

  // Normal Screen
  return (
    <GradientBackground style={styles.container}>
      <PlaceHeader
        title={t("mark_attendance")}
        iconColor="#EBEFF2"
        titleColor="#EBEFF2"
      />

      <View style={styles.content}>
        <Text style={styles.text}>{t("face_recognition_description")}</Text>

        <TouchableOpacity onPress={() => setShowCamera(true)}>
          <Image
            source={require("@/assets/images/face-recognition.png")}
            style={styles.faceImage}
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
    fontSize: 22,
    color: "#FFFFFF",
    textAlign: "center",
    marginBottom: 70,
    fontWeight: "400",
  },
  faceImage: {
    width: 183,
    height: 183,
    resizeMode: "contain",
  },
  overlay: {
    position: "absolute",
    bottom: 100,
    width: "100%",
    alignItems: "center",
  },
  scanText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },
});
