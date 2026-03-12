// app/(screens)/CourseCategoriesScreen.tsx
import React, { useEffect, useState } from "react";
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
import { useLocalSearchParams, router } from "expo-router";
import GradientBackground from "@/components/GradientBackground";
import PlaceHeader from "@/components/modals/placeHeader";
import { useGetExamsByCourseAndTypeQuery } from "@/components/ApiServices/apiService";
import { useTranslation } from "react-i18next"; // ✅ i18n import

export default function CourseCategoriesScreen() {
  const { t } = useTranslation(); // ✅ use translation hook
  const params = useLocalSearchParams();
  const id = typeof params.id === "string" ? params.id : "";
  const title = typeof params.title === "string" ? params.title : "";

  const [activeTab, setActiveTab] = useState<"practice" | "live">("practice");

  const { data, isLoading, isFetching, refetch } =
    useGetExamsByCourseAndTypeQuery({
      courseId: id,
      examType: activeTab,
    });

  useEffect(() => {
    refetch();
  }, [activeTab]);

  const exams = data?.data || [];

  return (
    <GradientBackground style={styles.container}>
      <PlaceHeader title={title} iconColor="#EBEFF2" titleColor="#EBEFF2" />

      {/* Tabs */}
      <View style={styles.tabRow}>
        <TouchableOpacity
          style={[
            styles.tabButton,
            activeTab === "practice" && styles.activeTabButton,
          ]}
          onPress={() => setActiveTab("practice")}
        >
          <Text
            style={[
              styles.tabButtonText,
              activeTab === "practice" && styles.activeTabButtonText,
            ]}
          >
            {t("practice_exam")}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.tabButton,
            activeTab === "live" && styles.activeTabButton,
          ]}
          onPress={() => setActiveTab("live")}
        >
          <Text
            style={[
              styles.tabButtonText,
              activeTab === "live" && styles.activeTabButtonText,
            ]}
          >
            {t("live_exam")}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Loader */}
      {(isLoading || isFetching) && (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color="#FFA500" />
        </View>
      )}

      {/* No Exams Found */}
      {!isLoading && !isFetching && exams.length === 0 && (
        <View style={styles.noDataContainer}>
          <Text style={styles.noDataText}>
            {t("no_exams_available", { type: t(activeTab === "live" ? "live_exam" : "practice_exam") })}
          </Text>
        </View>
      )}

      {/* Exam List */}
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        {exams.map((exam: any) => (
          <View key={exam._id} style={styles.card}>
            <Image
              source={
                exam.thumbnail
                  ? { uri: exam.thumbnail }
                  : require("@/assets/images/exam_topic_icone.png")
              }
              style={styles.examImage}
            />
            <View style={styles.cardContent}>
              <Text style={styles.examTitle}>{exam.title}</Text>
              <View style={styles.timeRow}>
                <Ionicons name="time-outline" size={12} color="#8F9297" />
                <Text style={styles.timeText}>
                  {exam.duration} {t("minutes")}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.startButton}
                onPress={() =>
                  router.push({
                    pathname: "/(screens)/screen/questions",
                    params: {
                      id: exam._id,
                      title: exam.title,
                      questions: JSON.stringify(exam.questions),
                      examType: activeTab,
                      duration: String(exam.duration ?? 15),
                    },
                  })
                }
              >
                <Text style={styles.startButtonText}>{t("start_exam")}</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
  },
  // Tabs
  tabRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
    marginTop: 20,
    marginHorizontal: 15,
  },
  tabButton: {
    backgroundColor: "#fff",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    paddingVertical: 8,
    alignItems: "center",
    width: "50%",
  },
  tabButtonText: {
    fontSize: 14,
    color: "#000",
    fontFamily: "Inter-SemiBold",
  },
  activeTabButton: {
    backgroundColor: "#FFA500",
    borderColor: "#FFA500",
  },
  activeTabButtonText: {
    color: "#fff",
  },
  loaderContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 50,
  },
  noDataContainer: {
    justifyContent: "center",
    alignItems: "center",
    marginTop: 40,
  },
  noDataText: {
    color: "#8F9297",
    fontSize: 14,
  },
  scrollContainer: {
    paddingVertical: 20,
    paddingBottom: 80,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 8,
    marginBottom: 15,
    paddingLeft: 3,
    paddingRight: 10,
  },
  examImage: {
    width: 100,
    height: 100,
    marginRight: 15,
    resizeMode: "contain",
  },
  cardContent: {
    flex: 1,
  },
  examTitle: {
    fontSize: 12,
    fontFamily: "Inter-SemiBold",
    color: "#000",
  },
  timeRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 5,
  },
  timeText: {
    fontSize: 10,
    color: "#8F9297",
    marginLeft: 4,
    fontFamily: "Inter-Regular",
  },
  startButton: {
    marginTop: 10,
    backgroundColor: "#79F283",
    borderRadius: 8,
    paddingVertical: 3,
    alignItems: "center",
    width: 79,
  },
  startButtonText: {
    color: "#000",
    fontSize: 12,
    fontFamily: "Inter-SemiBold",
  },
});
