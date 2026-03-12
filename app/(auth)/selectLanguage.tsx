// app/(auth)/selectLanguage.tsx
import React, { useState } from "react";
import { Text, View, StyleSheet, TouchableOpacity, Alert } from "react-native";
import { router } from "expo-router";
import GradientBackground from "@/components/GradientBackground";
import { useLanguage } from "@/components/LanguageContext";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function SelectLanguageScreen() {
  const { language, setLanguage } = useLanguage();
  const [selected, setSelected] = useState(language);
  const insets = useSafeAreaInsets();

  const languages = [
    { icon: "Aa", native: "English", english: "English", code: "en" },
    { icon: "हआ", native: "हिंदी", english: "Hindi", code: "hi" },
    { icon: "मल", native: "मराठी", english: "Marathi", code: "mr" },
  ];

  const handleLanguageSelect = (code: string) => {
    setSelected(code);
  };

  const handleContinue = async () => {
    try {
      await setLanguage(selected);
      console.log("Language set to:", selected);
      router.replace("/(screens)/(tabs)/home");
    } catch (err) {
      console.error("Error setting language:", err);
      Alert.alert("Error", "Unable to save your language. Please try again.");
    }
  };

  return (
    <GradientBackground style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.heading}>To Continue</Text>
        <Text style={styles.subHeading}>Choose your language</Text>
      </View>

      <View style={styles.languages}>
        {languages.map((lang, index) => (
          <TouchableOpacity
            key={lang.code}
            style={[
              styles.langItem,
              index === languages.length - 1 && { borderBottomWidth: 0 },
            ]}
            onPress={() => handleLanguageSelect(lang.code)}
          >
            <View style={styles.icon}>
              <Text style={styles.iconText}>
                <Text style={styles.firstLetter}>{lang.icon[0]}</Text>
                {lang.icon.length > 1 && (
                  <Text style={styles.secondLetter}>{lang.icon[1]}</Text>
                )}
              </Text>
            </View>

            <View style={styles.textContainer}>
              <Text style={styles.nativeText}>{lang.native}</Text>
              <Text style={styles.englishText}>{lang.english}</Text>
            </View>

            <View style={styles.radio}>
              <View
                style={[
                  styles.radioInner,
                  selected === lang.code && styles.radioInnerSelected,
                ]}
              />
            </View>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={[styles.button, { marginBottom: insets.bottom + 32 }]} onPress={handleContinue}>
        <Text style={styles.buttonText}>Save & Continue</Text>
      </TouchableOpacity>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
  },
  header: {
    marginTop: 80,
    marginBottom: 40,
  },
  heading: {
    fontSize: 24,
    color: "#ffffff",
    fontFamily: "Inter-Medium",
    lineHeight: 36,
  },
  subHeading: {
    fontSize: 24,
    color: "#ffffff",
    fontFamily: "Inter-Regular",
    opacity: 0.8,
    marginTop: 8,
  },
  languages: {
    flex: 1,
  },
  langItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 24,
    paddingVertical: 12,
    borderBottomColor: "#ffffff",
    borderBottomWidth: 1,
  },
  icon: {
    marginRight: 16,
    width: 54,
    height: 54,
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#ffffff",
    borderRadius: 27,
  },
  iconText: {
    width: "100%",
    textAlign: "center",
    color: "#ffffff",
    fontFamily: "Inter-Medium",
  },
  firstLetter: {
    fontFamily: "Inter-Medium",
    fontSize: 20,
  },
  secondLetter: {
    fontFamily: "Inter-Medium",
    fontSize: 12,
  },
  textContainer: {
    flex: 1,
    marginRight: 16,
  },
  nativeText: {
    fontSize: 26,
    fontFamily: "Inter-Medium",
    color: "#ffffff",
  },
  englishText: {
    fontSize: 16,
    color: "#E5E7EB",
    fontFamily: "Inter-Medium",
    marginTop: 2,
  },
  radio: {
    height: 20,
    width: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#22C55E",
    justifyContent: "center",
    alignItems: "center",
  },
  radioInner: {
    height: 15,
    width: 15,
    borderRadius: 7,
    backgroundColor: "transparent",
  },
  radioInnerSelected: {
    height: 15,
    width: 15,
    borderRadius: 7,
    backgroundColor: "#22C55E",
  },
  button: {
    backgroundColor: "#22C55E",
    borderRadius: 36,
    paddingVertical: 15,
    alignItems: "center",
    marginBottom: 32,
  },
  buttonText: {
    color: "#242424",
    fontSize: 16,
    fontFamily: "Inter-Medium",
  },
});
