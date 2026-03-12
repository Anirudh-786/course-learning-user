import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ViewStyle,
  TextStyle,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";

interface HeaderProps {
  title: string;
  onBack?: () => void;
  showBackButton?: boolean;
  backIconName?: keyof typeof Ionicons.glyphMap;
  rightContent?: React.ReactNode;
  style?: ViewStyle;
  titleStyle?: TextStyle;
  backButtonStyle?: ViewStyle;
  iconColor?: string;
  titleColor?: string;
}

const PlaceHeader: React.FC<HeaderProps> = ({
  title,
  onBack,
  showBackButton = true,
  backIconName = "chevron-back",
  rightContent,
  style,
  titleStyle,
  backButtonStyle,
  iconColor = "#000",
  titleColor = "#000",
}) => {
  const router = useRouter();
  const { t } = useTranslation();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      if (router.canGoBack()) {
        router.back();
      } else {
        router.replace("/"); // fallback if no history
      }
    }
  };

  return (
    <View style={[styles.header, style]}>
      {showBackButton ? (
        <TouchableOpacity
          style={[styles.backButton, backButtonStyle]}
          onPress={handleBack}
          activeOpacity={0.7}
        >
          <Ionicons name={backIconName} size={22} color={iconColor} />
        </TouchableOpacity>
      ) : (
        <View style={styles.headerSpacer} />
      )}

      <Text style={[styles.headerTitle, { color: titleColor }, titleStyle]}>
        {t(title)}
      </Text>

      {rightContent ? (
        <View style={styles.rightContentContainer}>{rightContent}</View>
      ) : (
        <View style={styles.headerSpacer} />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingTop: 40,
  },

  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    justifyContent: "center",
    alignItems: "center",
  },

  headerTitle: {
    fontSize: 18,
    flex: 1,
    marginHorizontal: 16,
    textAlign: "center",
    fontFamily: "Inter-SemiBold",
  },

  headerSpacer: {
    width: 36,
  },

  rightContentContainer: {
    minWidth: 36,
    alignItems: "flex-end",
  },
});

export default PlaceHeader;