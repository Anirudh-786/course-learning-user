import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from "react-native";
import GradientBackground from "@/components/GradientBackground";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useSelector } from "react-redux";
import { RootState } from "@/components/ApiServices/store";
import { useRequestCertificateMutation } from "@/components/ApiServices/apiService";
import { useTranslation } from "react-i18next";

export default function CourseComplitationScreen() {
  const { t } = useTranslation();
  const { id, title } = useLocalSearchParams();
  const userId = useSelector((state: RootState) => state.auth.user?._id);
  const [requestCertificate, { isLoading }] = useRequestCertificateMutation();

  const handleRequestCertificate = async () => {
    try {
      const response = await requestCertificate({
        customerId: userId,
        courseId: id,
      }).unwrap();

      if (response?.status === "approved" && response?.certificateUrl) {
        router.push({
          pathname: "/(screens)/screen/courseAccept",
          params: {
            id,
            title,
            certificateUrl: response.certificateUrl,
          },
        });
      } else {
        router.push({
          pathname: "/(screens)/screen/CoursePending",
          params: { id, title },
        });
      }
    } catch (error: any) {
      const message = error?.data?.message || t("something_went_wrong");
      Alert.alert(t("error"), message);
    }
  };

  return (
    <GradientBackground style={styles.container}>
      <View style={styles.content}>
        <View style={styles.circle}>
          <Ionicons name="checkmark" size={70} color="#00C853" />
        </View>

        <Text style={styles.congratsText}>
          {t("congratulations")} 🎓{"\n"}
          {title ? title : t("your_course")}
        </Text>

        {/* Request Certificate Button */}
        <TouchableOpacity
          style={[styles.button, isLoading && { opacity: 0.7 }]}
          activeOpacity={0.8}
          disabled={isLoading}
          onPress={handleRequestCertificate}
        >
          {isLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>{t("request_certificate")}</Text>
          )}
        </TouchableOpacity>

        <Text style={styles.subText}>{t("get_official_recognition")}</Text>

        {/* Back to Home Button */}
        <TouchableOpacity
          style={styles.homeButton}
          onPress={() => router.replace("../(tabs)/home")}
        >
          <Text style={styles.homeButtonText}>{t("back_to_home")}</Text>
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

  circle: {
    width: 130,
    height: 130,
    borderRadius: 65,
    borderWidth: 5,
    borderColor: "#00C853",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 30,
  },

  congratsText: {
    fontSize: 18,
    color: "#fff",
    textAlign: "center",
    fontWeight: "600",
    marginBottom: 25,
    lineHeight: 26,
  },

  button: {
    backgroundColor: "#F5AA2C",
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 25,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 15,
    width: "80%",
  },

  buttonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },

  subText: {
    color: "#ddd",
    fontSize: 14,
    textAlign: "center",
    marginBottom: 20,
  },

  homeButton: {
    borderWidth: 1,
    borderColor: "#fff",
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 25,
    width: "80%",
    alignItems: "center",
  },

  homeButtonText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
  },
});