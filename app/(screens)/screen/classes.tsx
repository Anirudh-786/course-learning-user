import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import GradientBackground from "@/components/GradientBackground";
import PlaceHeader from "@/components/modals/placeHeader";
import { router, useLocalSearchParams, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useGetProfileQuery } from "@/components/ApiServices/apiService";
import { useSelector } from "react-redux";
import { RootState } from "@/components/ApiServices/store";
import { useTranslation } from "react-i18next"; // ✅ Added i18n

export default function ClassesScreen() {
  const { t } = useTranslation(); // ✅ i18n hook
  const [activeTab, setActiveTab] = useState<"recorded" | "live">("recorded");
  const { id } = useLocalSearchParams();
  const userId = useSelector((state: RootState) => state.auth.user?._id);

  const { data, isLoading, error, refetch, isFetching } = useGetProfileQuery(
    userId || "",
    { skip: !userId }
  );

  useFocusEffect(
    useCallback(() => {
      if (userId) refetch();
    }, [userId, refetch])
  );

  if (isLoading || isFetching) {
    return (
      <GradientBackground style={styles.container}>
        <ActivityIndicator size="large" color="#FFF" style={{ marginTop: 100 }} />
      </GradientBackground>
    );
  }

  if (error || !data?.data || !data.data.courses) {
    return (
      <GradientBackground style={styles.container}>
        <Text style={{ color: "#FFF", marginTop: 100, textAlign: "center" }}>
          {t("failed_to_load_profile")}
        </Text>
      </GradientBackground>
    );
  }

  const courseId = id as string;
  const course = data.data.courses.find((c: any) => c._id === courseId);

  if (!course) {
    return (
      <GradientBackground style={styles.container}>
        <Text style={{ color: "#FFF", marginTop: 100, textAlign: "center" }}>
          {t("course_not_found")}
        </Text>
      </GradientBackground>
    );
  }

  const userVideoProgress = data.data.videoProgress || [];

  const getLatestProgress = (videoIndex: number) => {
    const relevant = userVideoProgress.filter(
      (v: any) => v.course === course._id && v.videoIndex === videoIndex
    );
    if (relevant.length === 0) return null;
    return relevant.reduce((latest, current) =>
      new Date(current.lastWatchedAt) > new Date(latest.lastWatchedAt) ? current : latest
    );
  };

  const lectures = course.content?.map((item: any, index: number) => ({
    id: item._id,
    title: item.chapterName,
    duration: item.duration,
    desc: item.description,
    videoUrl: item.videoUrl,
    index,
  }));

  const liveLectures = [
    {
      id: 1,
      title: t("live_qa_session"),
      desc: t("live_qa_desc"),
      time: "6:00 PM - 7:00 PM",
    },
    {
      id: 2,
      title: t("ai_project_discussion"),
      desc: t("ai_project_desc"),
      time: "8:00 PM - 9:00 PM",
    },
  ];

  return (
    <GradientBackground style={styles.container}>
      <PlaceHeader title="" iconColor="#EBEFF2" titleColor="#EBEFF2" />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header Section */}
        <View style={styles.headerSection}>
          <Text style={styles.courseTitle}>{course.courseName}</Text>
          <TouchableOpacity
            style={styles.certificateButton}
            onPress={() =>
              router.push({
                pathname: "/(screens)/screen/courseComplitation",
                params: { id: course._id, title: course.courseName },
              })
            }
          >
            <Text style={styles.certificateText}>{t("claim_certificate")}</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.subText}>{course.instructor?.name}</Text>

        {/* Tabs */}
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tabButton, activeTab === "recorded" && styles.activeTabButton]}
            onPress={() => setActiveTab("recorded")}
          >
            <Text
              style={[styles.tabText, activeTab === "recorded" && styles.activeTabText]}
            >
              {t("recorded_lectures")}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tabButton, activeTab === "live" && styles.activeTabButton]}
            onPress={() => setActiveTab("live")}
          >
            <Text style={[styles.tabText, activeTab === "live" && styles.activeTabText]}>
              {t("live_lectures")}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Recorded Lectures */}
        {activeTab === "recorded" && (
          <View style={styles.cardContainer}>
            {lectures && lectures.length > 0 ? (
              lectures.map((item: any) => {
                const progress = getLatestProgress(item.index);
                const isCompleted =
                  progress &&
                  progress.watchedDuration === progress.totalDuration &&
                  progress.completed;

                return (
                  <TouchableOpacity
                    key={item.id}
                    style={[styles.card, isCompleted && styles.completedCard]}
                    onPress={() =>
                      router.push({
                        pathname: "/(screens)/screen/classInfo",
                        params: {
                          id: item.id,
                          title: item.title,
                          duration: item.duration,
                          desc: item.desc,
                          videoUrl: item.videoUrl,
                          content: JSON.stringify(lectures),
                          resourse: JSON.stringify(course.resources),
                          courseId: course._id,
                          index: item.index,
                        },
                      })
                    }
                  >
                    <View style={styles.imageWrapper}>
                      <Image source={{ uri: course.thumbnail }} style={styles.image} />
                      {isCompleted && (
                        <View style={styles.checkOverlay}>
                          <Ionicons name="checkmark" size={28} color="#FFF" />
                        </View>
                      )}
                    </View>

                    <View style={styles.cardContent}>
                      <Text style={styles.cardTitle}>{item.title}</Text>
                      <Text style={styles.duration}>{item.duration}</Text>
                      <Text style={styles.decText}>{t("description")}</Text>
                      <Text style={styles.description}>{item.desc}</Text>
                    </View>
                  </TouchableOpacity>
                );
              })
            ) : (
              <Text style={{ color: "#FFF" }}>{t("no_recorded_lectures")}</Text>
            )}
          </View>
        )}

        {/* Live Lectures */}
        {activeTab === "live" && (
          <>
            {/* Featured Live Card */}
            <View style={[styles.card, styles.featuredCard]}>
              <Image source={{ uri: course.thumbnail }} style={styles.featuredImage} />
              <View style={styles.cardContent}>
                <Text style={styles.cardTitle}>{liveLectures[0].title}</Text>

                <View style={styles.liveStatus}>
                  <Text style={styles.liveText}>{t("live")}</Text>
                </View>

                <TouchableOpacity style={styles.joinNow}>
                  <Text style={styles.joinNowText}>{t("join_now")}</Text>
                </TouchableOpacity>
                <Text style={[styles.description, styles.featuredDescription]}>
                  {liveLectures[0].desc}
                </Text>
              </View>
            </View>

            <Text style={styles.upcomingTitle}>{t("upcoming_live_lectures")}</Text>

            {/* Upcoming list */}
            <View style={styles.cardContainer}>
              {liveLectures.slice(1).map((item) => (
                <View key={item.id} style={styles.card}>
                  <Image source={{ uri: course.thumbnail }} style={styles.image} />
                  <View style={styles.cardContent}>
                    <Text style={styles.cardTitle}>{item.title}</Text>
                    <Text style={styles.duration}>{item.time}</Text>
                    <Text style={styles.description}>{item.desc}</Text>
                  </View>
                </View>
              ))}
            </View>
          </>
        )}
      </ScrollView>
    </GradientBackground>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    position: "relative",
  },
  headerSection: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 10,
  },
  courseTitle: {
    fontSize: 18,
    fontFamily: "Inter-Bold",
    color: "#FFFFFF",
    flex: 1,
    flexWrap: "wrap",
  },
  certificateButton: {
    backgroundColor: "#00BCD4",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 5,
  },
  certificateText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontFamily: "Inter-Medium",
  },
  subText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontFamily: "Inter-Regular",
    marginBottom: 30,
  },
  tabContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: 30,
  },
  tabButton: {
    borderWidth: 1,
    borderColor: "#D3D3D3",
    paddingHorizontal: 15,
    paddingVertical: 5,
    borderRadius: 10,
    marginHorizontal: 5,
    backgroundColor: "#FFF",
  },
  activeTabButton: {
    backgroundColor: "#F5A623",
  },
  tabText: {
    fontFamily: "Inter-Medium",
    fontSize: 14,
    color: "#000",
  },
  activeTabText: {
    color: "#FFF",
  },
  cardContainer: {
    gap: 10,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    flexDirection: "row",
    padding: 10,
    marginBottom: 10,
    overflow: "hidden",
  },
  completedCard: {
    backgroundColor: "#79F283",
  },
  imageWrapper: {
    position: "relative",
  },
  image: {
    width: 80,
    height: 80,
    borderRadius: 10,
    marginRight: 10,
  },
  checkOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    width: 80,
    height: 80,
    backgroundColor: "rgba(0,0,0,0.5)",
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  featuredCard: {
    alignItems: "flex-start",
  },
  featuredImage: {
    width: 120,
    height: 120,
    borderRadius: 10,
    marginRight: 12,
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    fontFamily: "Inter-Bold",
    fontSize: 20,
    color: "#000",
  },
  duration: {
    fontFamily: "Inter-Regular",
    fontSize: 12,
    color: "#777",
    marginVertical: 3,
  },
  decText: {
    fontFamily: "Inter-Regular",
    fontSize: 12,
    color: "#000000",
  },
  description: {
    fontFamily: "Inter-Regular",
    fontSize: 12,
    color: "#555",
  },
  featuredDescription: {
    marginTop: 12,
  },
  liveStatus: {
    backgroundColor: "#FF3B30",
    height: 19,
    width: 44,
    borderRadius: 5,
    marginBottom: 10,
    marginTop: 10,
  },
  liveText: {
    color: "#FFF",
    fontFamily: "Inter-Medium",
    fontSize: 12,
    textAlign: "center",
  },
  joinNow: {
    backgroundColor: "#79F283",
    height: 28,
    width: 94,
    borderRadius: 5,
  },
  joinNowText: {
    color: "#FFF",
    fontFamily: "Inter-SemiBold",
    fontSize: 14,
    textAlign: "center",
    marginTop: 4,
  },
  upcomingTitle: {
    fontFamily: "Inter-Bold",
    fontSize: 20,
    color: "#FFFFFF",
    marginVertical: 10,
  },
});