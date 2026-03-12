import React from "react";
import {
  Text,
  View,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { router } from "expo-router";
import GradientBackground from "@/components/GradientBackground";
import { useGetAllCategoriesQuery } from "@/components/ApiServices/apiService";
import { useTranslation } from "react-i18next"; // ✅ Added for multilingual support

export default function QuizScreen() {
  const { t } = useTranslation(); // ✅ initialize translation hook
  const { data, isLoading, isError } = useGetAllCategoriesQuery();

  if (isLoading) {
    return (
      <GradientBackground style={styles.center}>
        <ActivityIndicator size="large" color="#fff" />
        <Text style={styles.loadingText}>{t("loading_error")}</Text>
      </GradientBackground>
    );
  }

  if (isError || !data?.data) {
    return (
      <GradientBackground style={styles.center}>
        <Text style={styles.errorText}>{t("no_categories")}</Text>
      </GradientBackground>
    );
  }

  const categories = data.data;

  return (
    <GradientBackground style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.heading}>{t("quiz")}</Text>
          <Text style={styles.subheading}>{t("category")}</Text>
        </View>

        {/* Category Grid */}
        <View style={styles.gridContainer}>
          {categories.map((category: any) => (
            <TouchableOpacity
              key={category._id}
              style={styles.card}
              onPress={() =>
                router.push({
                  pathname: "/(screens)/screen/quizCategories",
                  params: {
                    title: category.name,
                    id: category._id,
                  },
                })
              }
              activeOpacity={0.8}
            >
              <Image source={{ uri: category.image }} style={styles.image} />
              <Text style={styles.cardTitle}>{category.name}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
  },
  header: {
    marginTop: 50,
    marginBottom: 30,
  },
  heading: {
    fontSize: 24,
    color: "#ffffff",
    fontFamily: "Inter-SemiBold",
    textAlign: "center",
  },
  subheading: {
    marginTop: 20,
    fontSize: 16,
    color: "#ffffff",
    fontFamily: "Inter-SemiBold",
  },
  gridContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 6,
    width: "47%",
    marginBottom: 20,
    overflow: "hidden",
    padding: 10,
  },
  image: {
    width: "100%",
    height: 100,
    resizeMode: "cover",
    borderRadius: 6,
  },
  cardTitle: {
    fontSize: 14,
    color: "#000000",
    fontFamily: "Inter-Medium",
    textAlign: "center",
    paddingTop: 10,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorText: {
    color: "#fff",
    fontSize: 16,
    fontFamily: "Inter-Medium",
    textAlign: "center",
  },
  loadingText: {
    color: "#fff",
    fontSize: 14,
    fontFamily: "Inter-Regular",
    marginTop: 10,
  },
});
