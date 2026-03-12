// app/(screens)/ExamCategoriesScreen.tsx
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
import { Ionicons } from "@expo/vector-icons";
import GradientBackground from "@/components/GradientBackground";
import PlaceHeader from "@/components/modals/placeHeader";
import { useLocalSearchParams, router } from "expo-router";
import { useGetCoursesByCategoryQuery } from "@/components/ApiServices/apiService";
import { useTranslation } from "react-i18next"; // ✅ i18n import

export default function ExamCategoriesScreen() {
  const { t } = useTranslation(); // ✅ initialize translator
  const params = useLocalSearchParams();
  const title =
    typeof params.title === "string" ? params.title : t("exam_category_default");

  // ✅ Fetch data
  const {
    data: coursesData,
    isLoading,
    isError,
  } = useGetCoursesByCategoryQuery(title);

  // ✅ Loading state
  if (isLoading) {
    return (
      <GradientBackground style={styles.centered}>
        <ActivityIndicator size="large" color="#fff" />
        <Text style={styles.loadingText}>{t("loading_courses")}</Text>
      </GradientBackground>
    );
  }

  // ✅ Error or empty data
  if (isError || !coursesData?.data?.length) {
    return (
      <GradientBackground style={styles.centered}>
        <Text style={styles.errorText}>
          {t("no_courses_found_for", { title })}
        </Text>
      </GradientBackground>
    );
  }

  // ✅ Render course list
  return (
    <GradientBackground style={styles.container}>
      <PlaceHeader title={title} iconColor="#EBEFF2" titleColor="#EBEFF2" />

      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
      >
        {coursesData.data.map((course: any) => (
          <TouchableOpacity
            key={course._id}
            activeOpacity={0.8}
            style={styles.card}
            onPress={() =>
              router.push({
                pathname: "/(screens)/screen/examTopic",
                params: {
                  id: course._id,
                  title: course.courseName,
                },
              })
            }
          >
            <View style={styles.leftSection}>
              <Image
                source={
                  course.thumbnail
                    ? { uri: course.thumbnail }
                    : require("@/assets/images/exam_categories_icon.png")
                }
                style={styles.image}
              />
            </View>

            <View style={styles.middleSection}>
              <Text style={styles.title}>{course.courseName}</Text>
            </View>

            <View style={styles.rightSection}>
              <Ionicons name="arrow-forward" size={25} color="#000" />
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </GradientBackground>
  );
}

// ✅ Styles unchanged
const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
  },
  scrollContainer: {
    paddingBottom: 20,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 10,
    marginVertical: 6,
    overflow: "hidden",
  },
  leftSection: {
    width: 90,
    height: 90,
    backgroundColor: "#f0f0f0",
  },
  image: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  middleSection: {
    flex: 1,
    paddingHorizontal: 10,
  },
  title: {
    fontSize: 18,
    fontFamily: "Inter-SemiBold",
    color: "#000",
  },
  rightSection: {
    paddingRight: 15,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    color: "#fff",
    marginTop: 10,
    fontSize: 16,
  },
  errorText: {
    color: "#fff",
    fontSize: 16,
    textAlign: "center",
    paddingHorizontal: 20,
  },
});
