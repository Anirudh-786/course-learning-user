import React from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  Share,
} from "react-native";
import GradientBackground from "@/components/GradientBackground";
import PlaceHeader from "@/components/modals/placeHeader";
import { router, useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";

export default function CertificateApprovedScreen() {
  const { t } = useTranslation();
  const { id, title, certificateUrl } = useLocalSearchParams<{
    id?: string;
    title?: string;
    certificateUrl?: string;
  }>();
  console.log("Translation function:", certificateUrl);

  const handleShare = async () => {
    try {
      await Share.share({
        message: t("share_certificate_message"),
      });
    } catch (error) {
      console.log(error.message);
    }
  };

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
                {t("certificate_for")} {"\n"}
                {title}
              </Text>

              <View style={styles.approvedBadge}>
                <Text style={styles.approvedText}>{t("approved")}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Buttons */}
        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={styles.viewButton}
            onPress={() =>
              router.push({
                pathname: "/screen/certificate",
                params: {
                  certificateUrl,
                },
              })
            }
          >
            <Text style={styles.viewButtonText}>{t("view_certificate")}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.shareButton} onPress={handleShare}>
            <Image
              source={require("@/assets/images/share.png")}
              style={styles.shareIcon}
            />
            <Text style={styles.shareButtonText}>{t("share")}</Text>
          </TouchableOpacity>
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
    justifyContent: "center",
    alignItems: "center",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    width: "90%",
    marginBottom: 25,
  },
  icon: {
    width: 90,
    height: 70,
    marginRight: 15,
  },
  textSection: {
    flexDirection: "column",
  },
  rowBetween: {
    flexDirection: "row",
    alignItems: "center",
  },
  certificateText: {
    fontSize: 16,
    color: "#FFFFFF",
    fontFamily: "Inter-SemiBold",
    // lineHeight: 22,
    width: "50%",
  },
  approvedBadge: {
    backgroundColor: "#4CD964",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 4,
    marginLeft: 10,
    marginBottom: 70,
  },
  approvedText: {
    color: "#fff",
    fontSize: 13,
    fontFamily: "Inter-Medium",
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
  },
  viewButton: {
    backgroundColor: "#fff",
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 8,
  },
  viewButtonText: {
    color: "#000",
    fontSize: 14,
    fontFamily: "Inter-SemiBold",
  },
  shareButton: {
    backgroundColor: "#fff",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  shareButtonText: {
    color: "#000",
    fontSize: 14,
    fontFamily: "Inter-SemiBold",
    marginLeft: 5,
  },
  shareIcon: {
    width: 16,
    height: 16,
    resizeMode: "contain",
  },
});
