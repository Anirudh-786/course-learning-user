import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import GradientBackground from "@/components/GradientBackground";
import PlaceHeader from "@/components/modals/placeHeader";
import { useLocalSearchParams, router } from "expo-router";
import { useGetCoursesByCategoryQuery } from "@/components/ApiServices/apiService";
import { useTranslation } from "react-i18next"; // ✅ Added for localization

export default function CourseCategoriesScreen() {
  const { t } = useTranslation(); // ✅ Initialize translator
  const params = useLocalSearchParams();
  const categoryId = params.id as string;
  const title = params.title as string;

  const { data, isLoading, isError } = useGetCoursesByCategoryQuery(title);
  const courses = data?.data || [];

  return (
    <GradientBackground style={styles.container}>
      {/* Header */}
      <PlaceHeader title="" iconColor="#EBEFF2" titleColor="#EBEFF2" />

      {isLoading ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color="#fff" />
        </View>
      ) : isError ? (
        <View style={styles.loaderContainer}>
          <Text style={styles.errorText}>{t("loading_error")}</Text>
        </View>
      ) : courses.length === 0 ? (
        <View style={styles.loaderContainer}>
          <Text style={styles.errorText}>{t("no_courses")}</Text>
        </View>
      ) : (
        <ScrollView
          style={{ width: "100%" }}
          contentContainerStyle={{ paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
        >
          {courses.map((item) => (
            <View key={item._id} style={styles.card}>
              <View style={styles.cardInner}>
                <Image
                  source={
                    item.thumbnail
                      ? { uri: item.thumbnail }
                      : require("@/assets/images/exam_categories_icon.png")
                  }
                  style={styles.icon}
                  resizeMode="cover"
                />
                <View style={{ flex: 1 }}>
                  <Text style={styles.title}>{item.courseName}</Text>
                  <Text style={styles.author}>
                    {item.instructor?.name || t("instructor_name")}
                  </Text>

                  <Text style={styles.descLabel}>{t("description")}</Text>
                  <Text numberOfLines={2} style={styles.description}>
                    {item.description}
                  </Text>

                  <TouchableOpacity
                    onPress={() =>
                      router.push({
                        pathname: "/(screens)/screen/courseInfo",
                        params: {
                          id: item._id,
                          title: item.courseName,
                        },
                      })
                    }
                  >
                    <Text style={styles.learnMore}>{t("know_more")}</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          ))}
        </ScrollView>
      )}
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorText: {
    color: "#fff",
    fontFamily: "Inter-Regular",
    fontSize: 16,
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
    alignItems: "flex-start",
  },
  icon: {
    width: 90,
    height: 90,
    borderRadius: 8,
    marginRight: 15,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: "#000",
    fontFamily: "Inter-Bold",
  },
  author: {
    fontSize: 14,
    color: "#555",
    fontFamily: "Inter-Medium",
  },
  descLabel: {
    fontSize: 14,
    fontWeight: "600",
    marginTop: 4,
    color: "#000",
    fontFamily: "Inter-SemiBold",
  },
  description: {
    fontSize: 13,
    color: "#555",
    fontFamily: "Inter-Regular",
    marginTop: 2,
  },
  learnMore: {
    fontSize: 13,
    color: "#007BFF",
    marginTop: 4,
    fontFamily: "Inter-Medium",
  },
});
