import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ToastAndroid,
  Platform,
  Alert,
} from "react-native";
import * as Clipboard from "expo-clipboard";
import GradientBackground from "@/components/GradientBackground";
import PlaceHeader from "@/components/modals/placeHeader";
import { useSelector } from "react-redux";
import { RootState } from "@/components/ApiServices/store";
import { useTranslation } from "react-i18next"; // ✅ Added for i18n support

export default function EarnScreen() {
  const { t } = useTranslation(); // ✅ initialize translation hook
  const referralCode = useSelector(
    (state: RootState) => state.auth.user?.referralCode || "N/A"
  );

  const handleCopy = async () => {
    await Clipboard.setStringAsync(referralCode);
    if (Platform.OS === "android") {
      ToastAndroid.show(t("copied_to_clipboard"), ToastAndroid.SHORT);
    } else {
      Alert.alert(t("copied_to_clipboard"));
    }
  };

  return (
    <GradientBackground style={styles.container}>
      {/* Header */}
      <PlaceHeader title={t("refer_earn")} iconColor="#EBEFF2" titleColor="#EBEFF2" />

      {/* Refer & Earn Card */}
      <View style={styles.referCard}>
        <Image
          source={require("@/assets/images/madel_icon.png")}
          style={styles.icon}
        />
        <View style={styles.referTextContainer}>
          <Text style={styles.referTitle}>{t("refer_earn")}</Text>
          <Text style={styles.referSubtitle}>
            {t("invite_and_earn")}
          </Text>
        </View>
      </View>

      {/* Bring with Buddy Section */}
      <View style={styles.buddyCard}>
        <Image
          source={require("@/assets/images/earn_icon.png")}
          style={styles.buddyImage}
          resizeMode="contain"
        />
        <Text style={styles.buddyText}>{t("bring_with_buddy")}</Text>

        <View style={styles.referralBox}>
          <Text style={styles.referralLabel}>
            {t("share_referral_message")}
          </Text>

          <View style={styles.codeBox}>
            <Text style={styles.referralCode}>{referralCode}</Text>
            <TouchableOpacity style={styles.copyButton} onPress={handleCopy}>
              <Text style={styles.copyText}>{t("copy")}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 20,
  },

  // Red top card
  referCard: {
    flexDirection: "row",
    backgroundColor: "#C8031E",
    borderRadius: 16,
    paddingVertical: 20,
    paddingHorizontal: 20,
    alignItems: "center",
    marginTop: 20,
  },
  icon: {
    width: 50,
    height: 50,
    marginRight: 16,
  },
  referTextContainer: {
    flex: 1,
  },
  referTitle: {
    fontSize: 20,
    color: "#fff",
    fontFamily: "Inter-Bold",
  },
  referSubtitle: {
    fontSize: 13,
    color: "#fff",
    marginTop: 4,
    fontFamily: "Inter-Regular",
  },

  // White bottom card
  buddyCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    alignItems: "center",
    marginTop: 24,
    paddingVertical: 24,
    paddingHorizontal: 16,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 4,
  },
  buddyImage: {
    width: 200,
    height: 140,
  },
  buddyText: {
    fontSize: 18,
    fontFamily: "Inter-Bold",
    color: "#111",
    marginTop: 16,
  },

  referralBox: {
    marginTop: 16,
    width: "100%",
    alignItems: "center",
  },
  referralLabel: {
    fontSize: 14,
    color: "#444",
    fontFamily: "Inter-Regular",
    textAlign: "center",
    marginBottom: 10,
  },
  codeBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F4F4F4",
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 16,
    width: "80%",
    justifyContent: "space-between",
  },
  referralCode: {
    fontSize: 16,
    color: "#111",
    fontFamily: "Inter-Bold",
  },
  copyButton: {
    backgroundColor: "#E0E0E0",
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  copyText: {
    fontSize: 14,
    fontFamily: "Inter-Medium",
    color: "#111",
  },
});
