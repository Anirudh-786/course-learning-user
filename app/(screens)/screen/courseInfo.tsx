// app/(screens)/CourseInfoScreen.tsx
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import GradientBackground from "@/components/GradientBackground";
import PlaceHeader from "@/components/modals/placeHeader";
import { router, useLocalSearchParams } from "expo-router";
import { useGetCourseByIdQuery } from "@/components/ApiServices/apiService";
import { useTranslation } from "react-i18next"; // ✅ Import translation hook

export default function CourseInfoScreen() {
  const { t } = useTranslation(); // ✅ initialize i18n
  const { id, isPurchese } = useLocalSearchParams();
  const { data, isLoading, isError } = useGetCourseByIdQuery(id);
  const isPurchased = isPurchese === "true";

  if (isLoading) {
    return (
      <GradientBackground>
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#00FF91" />
        </View>
      </GradientBackground>
    );
  }

  if (isError || !data?.data) {
    return (
      <GradientBackground>
        <View style={styles.centered}>
          <Text style={{ color: "#fff" }}>{t("loading_error")}</Text>
        </View>
      </GradientBackground>
    );
  }

  const course = data.data;

  const handleVideoPress = (item) => {
    if (!isPurchased && !item.isFreePreview) {
      Alert.alert(t("access_restricted"), t("purchase_course_message"));
      return;
    }

    router.push({
      pathname: "/(screens)/screen/videoPlayer",
      params: {
        id: item._id,
        content: JSON.stringify(course.content),
        courseId: course._id,
      },
    });
  };

  return (
    <GradientBackground style={styles.container}>
      <PlaceHeader title="" iconColor="#EBEFF2" titleColor="#EBEFF2" style={{ paddingLeft: 15 }} />

      <ScrollView showsVerticalScrollIndicator={false}>
        <Image source={{ uri: course.thumbnail }} style={styles.coverImage} />

        <View style={styles.content}>
          <Text style={styles.courseTitle}>{course.courseName}</Text>

          <View style={styles.authorRow}>
            <Text style={styles.authorName}>
              {course.instructor?.name || t("instructor_name")}
            </Text>
            <View style={styles.ratingRow}>
              <Ionicons name="star" size={14} color="#FFD700" />
              <Text style={styles.ratingText}>
                {course.averageRating ? course.averageRating.toFixed(1) : "0.0"}
              </Text>
            </View>
          </View>

          <Text style={styles.subscribers}>
            {t("subscribers")} {course.totalStudents ?? 0}
          </Text>
          <Text style={styles.price}>₹{course.price}</Text>

          {/* Buy Button */}
          {!isPurchased && (
            <TouchableOpacity
              style={styles.buyButton}
              onPress={() =>
                router.push({
                  pathname: "/(screens)/screen/payment",
                  params: {
                    id: course._id,
                    title: course.courseName,
                    price: course.price,
                  },
                })
              }
            >
              <Text style={styles.buyButtonText}>{t("buy_course")}</Text>
            </TouchableOpacity>
          )}

          {/* Description */}
          <Text style={styles.sectionTitle}>{t("description")}</Text>
          <Text style={styles.descriptionText}>{course.description}</Text>

          {/* Demo / Course Videos */}
          <Text style={styles.sectionTitle}>{t("demo_videos")}</Text>

          {course.content && course.content.length > 0 ? (
            course.content.map((item) => (
              <TouchableOpacity
                key={item._id}
                style={[
                  styles.videoCard,
                  !item.isFreePreview && !isPurchased
                    ? { opacity: 0.6 }
                    : { opacity: 1 },
                ]}
                activeOpacity={0.8}
                onPress={() => handleVideoPress(item)}
              >
                <View style={styles.videoRow}>
                  <Image
                    source={require("@/assets/images/video_player_icon.png")}
                    style={{ height: 90, width: 160 }}
                  />
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text style={styles.videoTitle}>{item.chapterName}</Text>
                    <Text style={styles.videoDesc}>{item.description}</Text>
                    <Text style={styles.videoTime}>
                      ⏱ {item.duration} {t("minutes")}
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))
          ) : (
            <Text style={styles.noContent}>{t("no_courses")}</Text>
          )}
        </View>
      </ScrollView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  coverImage: {
    width: "90%",
    height: 180,
    borderRadius: 8,
    marginBottom: 20,
    marginTop: 15,
    marginHorizontal: "5%",
  },
  content: { paddingHorizontal: 20 },
  courseTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  authorRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
  },
  authorName: {
    color: "#C7C7C7",
    fontSize: 13,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  ratingText: {
    color: "#FFD700",
    fontSize: 13,
    marginLeft: 3,
  },
  subscribers: {
    color: "#9CA3AF",
    fontSize: 13,
    marginTop: 3,
  },
  price: {
    color: "#79F283",
    fontSize: 18,
    fontWeight: "600",
    marginTop: 6,
  },
  buyButton: {
    backgroundColor: "#007BFF",
    paddingVertical: 12,
    borderRadius: 20,
    marginTop: 15,
    alignItems: "center",
  },
  buyButtonText: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 16,
  },
  sectionTitle: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "600",
    marginTop: 25,
    marginBottom: 8,
  },
  descriptionText: {
    color: "#C7C7C7",
    fontSize: 13,
    lineHeight: 18,
  },
  videoCard: {
    borderRadius: 12,
    paddingTop: 10,
  },
  videoRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  videoTitle: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 15,
  },
  videoDesc: {
    color: "#B0B0B0",
    fontSize: 12,
    marginTop: 2,
  },
  videoTime: {
    color: "#9CA3AF",
    fontSize: 12,
    marginTop: 4,
  },
  noContent: {
    color: "#C7C7C7",
    fontSize: 13,
    marginTop: 6,
  },
});
