import React, { useState, useMemo, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Image,
  ScrollView,
  ActivityIndicator,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import GradientBackground from "@/components/GradientBackground";
import {
  useGetAllCategoriesQuery,
  useGetAllCoursesQuery,
  useGetProfileQuery,
} from "@/components/ApiServices/apiService";
import { RootState } from "../../../components/ApiServices/store";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { useLanguage } from "@/components/LanguageContext";
import Carousel from "react-native-reanimated-carousel";

const { width } = Dimensions.get("window");

export default function HomeScreen() {
  const { t } = useTranslation();
  const userId = useSelector((state: RootState) => state.auth.user?._id);
  const { language } = useLanguage();

  const {
    data: categoriesData,
    isLoading,
    isError,
  } = useGetAllCategoriesQuery(undefined);

  const {
    data: coursesData,
    isLoading: coursesLoading,
  } = useGetAllCoursesQuery(undefined);

  const {
    data: profileData,
    isLoading: profileLoading,
    refetch,
  } = useGetProfileQuery(userId || "", { skip: !userId });

  useFocusEffect(
    useCallback(() => {
      if (userId) refetch();
    }, [userId, refetch])
  );

  const [searchQuery, setSearchQuery] = useState("");

  const filteredCategories = useMemo(() => {
    if (!Array.isArray(categoriesData?.data)) return [];
    return categoriesData.data.filter((category: any) =>
      String(category?.name || "")
        .toLowerCase()
        .includes(searchQuery.toLowerCase())
    );
  }, [categoriesData, searchQuery]);

  const featuredCourses = useMemo(() => {
    if (!Array.isArray(coursesData?.data)) return [];
    return coursesData.data.slice(0, 3);
  }, [coursesData]);

  return (
    <GradientBackground style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.heading}>{t("welcome")}</Text>

        <View style={styles.headerIcons}>
          <TouchableOpacity
            onPress={() => router.push("/(screens)/screen/notification")}
          >
            <Image
              source={require("../../../assets/images/notification_icon.png")}
              style={{ height: 30, width: 30, tintColor: "#fff" }}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={{ marginLeft: 16 }}
            onPress={() => router.push("/(screens)/screen/attendence")}
          >
            <Image
              source={require("../../../assets/images/qrcode_icon.png")}
              style={{ height: 30, width: 30, tintColor: "#fff" }}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={18} color="#888" style={{ marginRight: 8 }} />
        <TextInput
          placeholder={t("search_placeholder")}
          placeholderTextColor="#888"
          style={styles.searchInput}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        <Ionicons name="mic" size={16} color="#000" />
      </View>

      {/* Featured Carousel */}
      {coursesLoading ? (
        <ActivityIndicator color="#fff" style={{ marginTop: 20 }} />
      ) : featuredCourses.length === 0 ? null : (
        <View style={{ marginTop: 25 }}>
          <Carousel
            width={width - 36}
            height={135}
            autoPlay
            autoPlayInterval={5000}
            scrollAnimationDuration={800}
            data={featuredCourses}
            renderItem={({ item }) => {
              const rating =
                item?.averageRating !== null &&
                item?.averageRating !== undefined &&
                !isNaN(Number(item?.averageRating))
                  ? Number(item.averageRating).toFixed(1)
                  : "4.5";

              const reviews =
                item?.totalStudents !== null &&
                item?.totalStudents !== undefined
                  ? item.totalStudents
                  : 120;

              return (
                <View style={styles.featuredCard}>
                  <Image
                    source={{ uri: item?.thumbnail }}
                    style={styles.featuredImage}
                  />

                  <View style={{ flex: 1 }}>
                    <Text style={styles.courseTitle} numberOfLines={1}>
                      {item?.courseName || "Course"}
                    </Text>

                    {/* Rating */}
                    <View style={styles.ratingContainer}>
                      <Text style={styles.ratingText}>{rating}</Text>
                      <Ionicons
                        name="star"
                        size={12}
                        color="#FFD700"
                        style={{ marginHorizontal: 3 }}
                      />
                      <Text style={styles.ratingText}>
                        ({reviews} Reviews)
                      </Text>
                    </View>

                    <Text style={styles.courseDesc} numberOfLines={2}>
                      {item?.description || "Learn from experts"}
                    </Text>

                    <Text style={styles.courseDesc}>
                      {item?.instructor?.name || "Instructor"}
                    </Text>

                    <TouchableOpacity
                      style={styles.knowMoreButton}
                      onPress={() =>
                        router.push({
                          pathname: "/(screens)/screen/courseInfo",
                          params: {
                            id: item?._id,
                            title: item?.courseName,
                          },
                        })
                      }
                    >
                      <Text style={styles.knowMoreText}>{t("know_more")}</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            }}
          />
        </View>
      )}

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 30 }}
      >
        {/* Categories */}
        <Text style={styles.sectionTitle}>{t("category")}</Text>

        {isLoading ? (
          <ActivityIndicator color="#fff" />
        ) : isError ? (
          <Text style={{ color: "red" }}>{t("loading_error")}</Text>
        ) : filteredCategories.length === 0 ? (
          <Text style={{ color: "#fff" }}>{t("no_categories")}</Text>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {filteredCategories.map((category: any) => (
              <TouchableOpacity
                key={category._id}
                style={styles.categoryBox}
                onPress={() =>
                  router.push({
                    pathname: "/(screens)/screen/courseCategories",
                    params: { id: category._id, title: category.name },
                  })
                }
              >
                <Image
                  source={{ uri: category.image }}
                  style={styles.categoryImage}
                />
                <Text style={styles.categoryText} numberOfLines={1}>
                  {category.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}

        {/* My Courses */}
        <Text style={styles.sectionTitle}>{t("my_courses")}</Text>

        {profileLoading ? (
          <ActivityIndicator color="#fff" />
        ) : !profileData?.data?.courses?.length ? (
          <Text style={{ color: "#fff" }}>{t("no_my_courses")}</Text>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {profileData.data.courses.map((course: any) => (
              <TouchableOpacity
                key={course._id}
                style={styles.courseCard}
                onPress={() =>
                  router.push({
                    pathname: "/(screens)/screen/classes",
                    params: { id: course._id },
                  })
                }
              >
                <Image
                  source={{ uri: course.thumbnail }}
                  style={styles.courseImage}
                />
                <Text style={styles.courseName} numberOfLines={1}>
                  {course.courseName}
                </Text>
                <Text style={styles.courseAuthorSmall}>
                  {course?.instructor?.name || "Unknown"}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}
      </ScrollView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 18, paddingTop: 40 },

  header: { flexDirection: "row", justifyContent: "space-between" },

  heading: { fontSize: 30, color: "#fff", fontFamily: "Inter-SemiBold" },

  headerIcons: { flexDirection: "row" },

  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 10,
    paddingHorizontal: 12,
    marginTop: 20,
    height: 45,
  },

  searchInput: { flex: 1, fontSize: 14, color: "#000" },

  featuredCard: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    height: 120,
  },

  featuredImage: { width: 82, height: 82, borderRadius: 8, marginRight: 10 },

  courseTitle: {
    fontSize: 14,
    fontFamily: "Inter-SemiBold",
    color: "#000",
    width: "80%",
    marginBottom: 4,
  },

  courseDesc: { fontSize: 12, color: "#888", marginBottom: 4 },

  ratingContainer: { flexDirection: "row", alignItems: "center" },

  ratingText: { fontSize: 12, marginLeft: 4, color: "#888" },

  knowMoreButton: {
    backgroundColor: "#79F283",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginTop: 6,
    width: "50%",
    alignItems: "center",
  },

  knowMoreText: { fontSize: 13, fontFamily: "Inter-SemiBold" },

  sectionTitle: {
    color: "#fff",
    fontSize: 16,
    marginTop: 30,
    marginBottom: 10,
    fontFamily: "Inter-SemiBold",
  },

  categoryBox: {
    backgroundColor: "#fff",
    borderRadius: 10,
    width: 90,
    height: 110,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },

  categoryImage: { width: 60, height: 60, borderRadius: 10 },

  categoryText: { fontSize: 13 },

  courseCard: {
    backgroundColor: "#fff",
    width: 154,
    height: 185,
    borderRadius: 10,
    marginRight: 10,
    padding: 8,
  },

  courseImage: { width: "100%", height: 109, borderRadius: 8 },

  courseName: { fontSize: 13, marginTop: 6 },

  courseAuthorSmall: { fontSize: 11, color: "#888" },
});