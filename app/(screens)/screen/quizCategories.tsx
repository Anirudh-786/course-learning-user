import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import GradientBackground from "@/components/GradientBackground";
import PlaceHeader from "@/components/modals/placeHeader";
import { useGetQuizzesByCategoryQuery } from "@/components/ApiServices/apiService";
import { useTranslation } from "react-i18next"; // ✅ Added for i18n

export default function QuizCategoriesScreen() {
  const { t } = useTranslation(); // ✅ Translation hook
  const params = useLocalSearchParams();
  const title = typeof params.title === "string" ? params.title : t("quiz");
  const { data: quizzesResponse, isLoading, isError } = useGetQuizzesByCategoryQuery(title);
  const quizzes = quizzesResponse?.data || [];

  return (
    <GradientBackground style={styles.container}>
      <PlaceHeader title={title} iconColor="#EBEFF2" titleColor="#EBEFF2" />
      {isLoading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#fff" />
          <Text style={styles.messageText}>{t("loading_quizzes")}</Text>
        </View>
      ) : isError ? (
        <View style={styles.centerContainer}>
          <Text style={styles.messageText}>{t("failed_to_load_quizzes")}</Text>
        </View>
      ) : quizzes.length === 0 ? (
        <View style={styles.centerContainer}>
          <Text style={styles.messageText}>{t("no_quizzes_available")}</Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          showsVerticalScrollIndicator={false}
        >
          {quizzes.map((item) => (
            <TouchableOpacity
              key={item._id}
              style={styles.card}
              activeOpacity={0.8}
              onPress={() =>
                router.push({
                  pathname: "/(screens)/screen/quizModual",
                  params: {
                    _id: item._id,
                    title: item.title,
                  },
                })
              }
            >
              <View style={styles.imageContainer}>
                <Image
                  source={
                    item.thumbnail
                      ? { uri: item.thumbnail }
                      : require("@/assets/images/quiz_info.png")
                  }
                  style={styles.image}
                  resizeMode="contain"
                />
              </View>
              <View style={styles.textContainer}>
                <Text style={styles.cardTitle}>{item.title}</Text>
                <Text style={styles.cardSubtitle} numberOfLines={1}>
                  {item.course?.courseName || t("no_course_name")}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 10,
  },
  scrollContainer: {
    paddingVertical: 10,
    gap: 12,
    paddingTop: 15,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  imageContainer: {
    width: 80,
    height: 80,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
  image: {
    width: "100%",
    height: "100%",
    borderRadius: 8,
  },
  textContainer: {
    flex: 1,
    justifyContent: "center",
  },
  cardTitle: {
    fontSize: 16,
    color: "#000",
    fontFamily: "Inter-SemiBold",
  },
  cardSubtitle: {
    fontSize: 13,
    color: "#555",
    marginTop: 4,
    fontFamily: "Inter-Regular",
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  messageText: {
    color: "#fff",
    marginTop: 8,
    fontSize: 14,
    fontFamily: "Inter-Regular",
  },
});
