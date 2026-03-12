import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  Linking,
  Alert,
} from "react-native";
import GradientBackground from "@/components/GradientBackground";
import PlaceHeader from "@/components/modals/placeHeader";
import { useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next"; // ✅ Added for multilingual support

export default function ResourseScreen() {
  const { t } = useTranslation(); // ✅ Initialize translation
  const params = useLocalSearchParams();
  const resourse = params.resourse ? JSON.parse(params.resourse as string) : [];

  const handleOpenPDF = (url: string) => {
    if (url) {
      Linking.openURL(url).catch(() => {
        Alert.alert(t("open_pdf_error_title"), t("open_pdf_error_message"));
      });
    }
  };

  return (
    <GradientBackground style={styles.container}>
      {/* Header */}
      <PlaceHeader title={t("resources")} iconColor="#EBEFF2" titleColor="#EBEFF2" />

      {/* Scrollable List */}
      <ScrollView
        style={{ width: "100%" }}
        contentContainerStyle={{ paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {resourse.length > 0 ? (
          resourse.map((item: any, index: number) => (
            <TouchableOpacity
              key={item._id || index}
              activeOpacity={0.8}
              style={styles.card}
              onPress={() => handleOpenPDF(item.pdfLink)}
            >
              <View style={styles.cardInner}>
                <Image
                  source={require("@/assets/images/pdf.png")}
                  style={styles.icon}
                />
                <Text style={styles.title}>{item.title}</Text>
              </View>
            </TouchableOpacity>
          ))
        ) : (
          <Text style={styles.noDataText}>{t("no_resources")}</Text>
        )}
      </ScrollView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 10,
    marginVertical: 8,
    paddingVertical: 10,
    paddingHorizontal: 15,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 3,
    elevation: 2,
  },
  cardInner: {
    flexDirection: "row",
    alignItems: "center",
  },
  icon: {
    width: 67,
    height: 67,
    resizeMode: "contain",
    marginRight: 15,
  },
  title: {
    fontSize: 20,
    fontWeight: "400",
    color: "#000",
    flexShrink: 1,
  },
  noDataText: {
    fontSize: 18,
    textAlign: "center",
    color: "#ccc",
    marginTop: 50,
  },
});
