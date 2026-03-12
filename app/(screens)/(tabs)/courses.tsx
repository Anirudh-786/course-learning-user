import React, { useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ImageBackground,
  TouchableOpacity,
  ScrollView,
  Image,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import GradientBackground from "@/components/GradientBackground";
import { useSelector } from "react-redux";
import { RootState } from "../../../components/ApiServices/store";
import { useGetProfileQuery } from "@/components/ApiServices/apiService";
import { router, useFocusEffect } from "expo-router";
import { useTranslation } from "react-i18next"; // ✅ Added for language support

export default function CoursesScreen() {
  const { t } = useTranslation(); // ✅ translation hook
  const userId = useSelector((state: RootState) => state.auth.user?._id);

  const {
    data: profileData,
    isLoading,
    refetch,
    error,
  } = useGetProfileQuery(userId || "", { skip: !userId });

  useFocusEffect(
    useCallback(() => {
      if (userId) refetch();
    }, [userId, refetch])
  );

  const courses = profileData?.data?.courses || [];

  if (isLoading) {
    return (
      <GradientBackground style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#fff" />
          <Text style={styles.loadingText}>
            {t("loading_error")}
          </Text>
        </View>
      </GradientBackground>
    );
  }

  if (error) {
    return (
      <GradientBackground style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{t("failed_profile")}</Text>
        </View>
      </GradientBackground>
    );
  }

  return (
    <GradientBackground style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.heading}>{t("my_courses")}</Text>
          {courses.length === 0 && (
            <Text style={styles.noCoursesText}>{t("no_my_courses")}</Text>
          )}
        </View>

        {/* Course List */}
        {courses.map((course) => {
          return (
            <TouchableOpacity
              key={course._id}
              style={styles.card}
              onPress={() =>
                router.push({
                  pathname: "/(screens)/screen/classes",
                  params: {
                    id: course._id,
                  },
                })
              }
            >
              <ImageBackground
                source={{ uri: course.thumbnail }}
                style={styles.cardImage}
                imageStyle={styles.cardImageStyle}
              >
                <View style={styles.overlay} />

                <View style={styles.textContainer}>
                  <Text style={styles.courseTitle}>
                    {course.courseName}
                  </Text>
                  <Text style={styles.courseCreator}>
                    {t("category")}: {course.instructor?.name || "Unknown"}
                  </Text>

                  <View style={styles.row}>
                    <Ionicons name="star" size={14} color="#f5b50a" />
                    <Text style={styles.rating}>
                      {course.averageRating || 0} ({course.totalStudents || 0})
                    </Text>
                  </View>
                </View>

                <View style={styles.playButton}>
                  <Image
                    source={require("../../../assets/images/play_icon.png")}
                    style={{ height: 36, width: 36 }}
                  />
                </View>
              </ImageBackground>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    fontSize: 16,
    color: "#fff",
    fontFamily: "Inter-Regular",
    marginTop: 10,
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorText: {
    fontSize: 16,
    color: "#fff",
    fontFamily: "Inter-Regular",
    textAlign: "center",
  },
  header: {
    marginTop: 60,
    marginBottom: 20,
  },
  heading: {
    fontSize: 20,
    color: "#fff",
    fontFamily: "Inter-SemiBold",
  },
  noCoursesText: {
    fontSize: 16,
    color: "#fff",
    opacity: 0.8,
    fontFamily: "Inter-Regular",
    marginTop: 10,
  },
  card: {
    borderRadius: 12,
    marginBottom: 16,
    overflow: "hidden",
  },
  cardImage: {
    height: 160,
    justifyContent: "space-between",
    borderRadius: 12,
  },
  cardImageStyle: {
    borderRadius: 12,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  textContainer: {
    padding: 12,
    paddingTop: 30,
  },
  courseTitle: {
    fontSize: 14,
    color: "#fff",
    fontFamily: "Inter-SemiBold",
    marginBottom: 4,
  },
  courseCreator: {
    fontSize: 12,
    color: "#fff",
    opacity: 0.8,
    fontFamily: "Inter-Regular",
    marginBottom: 6,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  rating: {
    color: "#fff",
    fontSize: 12,
    marginLeft: 4,
    fontFamily: "Inter-Regular",
  },
  playButton: {
    position: "absolute",
    right: 16,
    top: "50%",
    transform: [{ translateY: -10 }],
  },
});
