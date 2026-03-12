/* eslint-disable @typescript-eslint/no-unused-vars */
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Alert,
  Linking,
} from "react-native";
import GradientBackground from "@/components/GradientBackground";
import PlaceHeader from "@/components/modals/placeHeader";
import { Feather } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { useLocalSearchParams } from "expo-router";

export default function ViewCertificateScreen() {
  const { t } = useTranslation();

  const { certificateUrl } = useLocalSearchParams<{
    certificateUrl?: string;
  }>();

  const handleDownload = async () => {
    if (!certificateUrl) {
      Alert.alert(t("error"), t("certificate_not_available"));
      return;
    }

    try {
      await Linking.openURL(certificateUrl);
    } catch (error) {
      Alert.alert(t("error"), t("unable_to_open_certificate"));
    }
  };

  return (
    <GradientBackground style={styles.container}>
      {/* Header with Back Button */}
      <PlaceHeader
        title="certificate"
        showBackButton={true}
        iconColor="#EBEFF2"
        titleColor="#EBEFF2"
      />

      {/* Certificate Preview */}
      <View style={styles.content}>
        <Image
          source={require("@/assets/images/CertificateSample.png")}
          style={styles.certificateImage}
          resizeMode="contain"
        />

        {/* Download Button */}
        <TouchableOpacity style={styles.downloadButton} onPress={handleDownload}>
          <Text style={styles.downloadText}>{t("download")}</Text>
          <Feather
            name="download"
            size={18}
            color="#000"
            style={{ marginLeft: 6 }}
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
    justifyContent: "center",
    alignItems: "center",
  },

  certificateImage: {
    width: "85%",
    height: 200,
    borderRadius: 10,
    marginBottom: 20,
  },

  downloadButton: {
    backgroundColor: "#fff",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 8,
  },

  downloadText: {
    color: "#000",
    fontSize: 15,
    fontFamily: "Inter-SemiBold",
  },
});