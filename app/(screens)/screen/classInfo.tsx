import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Image,
} from "react-native";
import GradientBackground from "@/components/GradientBackground";
import PlaceHeader from "@/components/modals/placeHeader";
import { useLocalSearchParams, router, useFocusEffect } from "expo-router";
import { useSelector } from "react-redux";
import { RootState } from "@/components/ApiServices/store";
import { useUpdateVideoProgressMutation } from "@/components/ApiServices/apiService";
import { WebView } from "react-native-webview";

export default function ClassInfoScreen() {
  const studentId = useSelector((state: RootState) => state.auth.user?._id);
  const params = useLocalSearchParams();

  const courseId = params.courseId;
  const content = params.content ? JSON.parse(params.content as string) : [];
  const resourse = params.resourse ? JSON.parse(params.resourse as string) : [];

  const [currentLecture, setCurrentLecture] = useState<any>({
    id: params.id,
    title: params.title,
    duration: params.duration,
    desc: params.desc,
    videoUrl: params.videoUrl,
    index: params.index,
  });

  const [status, setStatus] = useState<any>({
    positionMillis: 0,
    durationMillis: 0,
  });

  const webViewRef = useRef<WebView>(null);
  const [updateVideoProgress] = useUpdateVideoProgressMutation();
  const [isProgressUpdated, setIsProgressUpdated] = useState(false);

  const nextChapters = content.filter(
    (item: any) => item.id !== currentLecture.id
  );

  const formatTime = (seconds: number) => {
    if (!seconds || isNaN(seconds)) return "00:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins < 10 ? "0" + mins : mins}:${secs < 10 ? "0" + secs : secs}`;
  };

  // ✅ Handle message from WebView
  const handleWebViewMessage = async (event: any) => {
    const data = JSON.parse(event.nativeEvent.data);

    setStatus({
      positionMillis: data.currentTime * 1000,
      durationMillis: data.duration * 1000,
    });
    console.log("📹 Video Status:", data);

    if (data.ended && !isProgressUpdated) {
      setIsProgressUpdated(true);

      try {
        await updateVideoProgress({
          customerId: studentId,
          courseId,
          videoIndex: currentLecture.index,
          watchedDuration: formatTime(data.duration),
          totalDuration: formatTime(data.duration),
        });

        console.log("✅ Video progress updated after completion");
      } catch (err) {
        console.log("❌ Failed to update progress", err);
      }
    }
  };

  // Reset progress when lecture changes
  useEffect(() => {
    setIsProgressUpdated(false);
    setStatus({ positionMillis: 0, durationMillis: 0 });
  }, [currentLecture]);

  useFocusEffect(
    useCallback(() => {
      return () => {
        webViewRef.current?.stopLoading();
      };
    }, [])
  );

  // Inject JS to track video inside iframe
  const injectedJavaScript = `
    setInterval(function() {
      const video = document.querySelector("video");
      if (video) {
        window.ReactNativeWebView.postMessage(JSON.stringify({
          currentTime: video.currentTime,
          duration: video.duration,
          ended: video.ended
        }));
      }
    }, 1000);
    true;
  `;

  return (
    <GradientBackground style={styles.container}>
      <PlaceHeader title="" iconColor="#EBEFF2" titleColor="#EBEFF2" />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* --- WebView Video Section --- */}
        <View style={styles.videoContainer}>
          <WebView
            ref={webViewRef}
            source={{ uri: currentLecture.videoUrl }}
            style={styles.video}
            javaScriptEnabled
            domStorageEnabled
            allowsFullscreenVideo
            injectedJavaScript={injectedJavaScript}
            onMessage={handleWebViewMessage}
          />

          {/* Time Display */}
          <View style={styles.timeContainer}>
            <Text style={styles.timeText}>
              {formatTime(status.positionMillis / 1000)} /{" "}
              {formatTime(status.durationMillis / 1000)}
            </Text>
          </View>
        </View>

        {/* --- Title and Duration --- */}
        <Text style={styles.title}>{currentLecture.title}</Text>
        <Text style={styles.duration}>{currentLecture.duration}</Text>

        {/* --- Description --- */}
        <Text style={styles.sectionTitle}>Description</Text>
        <Text style={styles.description}>{currentLecture.desc}</Text>

        {/* --- Resource Button --- */}
        <TouchableOpacity
          style={styles.resourseBotton}
          onPress={() =>
            router.push({
              pathname: "/(screens)/screen/resourse",
              params: { resourse: JSON.stringify(resourse) },
            })
          }
        >
          <Text style={styles.resourseText}>Resources</Text>
        </TouchableOpacity>

        {/* --- Next Chapters --- */}
        {nextChapters.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Next Chapters</Text>
            {nextChapters.map((item: any) => (
              <TouchableOpacity
                key={item.id}
                style={styles.nextChapterCard}
                onPress={() => setCurrentLecture({ ...item })}
              >
                <Image
                  source={require("@/assets/images/course_icon.png")}
                  style={styles.nextChapterImage}
                />
                <View style={styles.nextChapterTextContainer}>
                  <Text style={styles.nextChapterTitle}>{item.title}</Text>
                  <Text style={styles.nextChapterDesc} numberOfLines={2}>
                    {item.desc}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </>
        )}
      </ScrollView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 20, paddingTop: 20 },
  videoContainer: {
    width: "100%",
    height: 230,
    backgroundColor: "#000",
    borderRadius: 12,
    overflow: "hidden",
    marginTop: 10,
    position: "relative",
  },
  video: {
    width: "100%",
    height: "100%",
  },
  timeContainer: {
    position: "absolute",
    bottom: 8,
    right: 12,
    backgroundColor: "rgba(0,0,0,0.6)",
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  timeText: {
    color: "#fff",
    fontSize: 12,
    fontFamily: "Inter-Regular",
  },
  title: {
    fontSize: 22,
    fontFamily: "Inter-Bold",
    color: "#FFFFFF",
    marginTop: 20,
  },
  duration: {
    fontSize: 14,
    fontFamily: "Inter-Medium",
    color: "#FFFFFF",
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: "Inter-SemiBold",
    color: "#FFFFFF",
    marginBottom: 8,
  },
  description: {
    fontSize: 13,
    fontFamily: "Inter-Regular",
    color: "#FFFFFF",
    lineHeight: 20,
    marginBottom: 10,
  },
  resourseBotton: {
    backgroundColor: "#00C0E8",
    width: 82,
    height: 24,
    borderRadius: 4,
    marginBottom: 30,
    justifyContent: "center",
  },
  resourseText: {
    fontSize: 13,
    fontFamily: "Inter-SemiBold",
    color: "#FFFFFF",
    textAlign: "center",
  },
  nextChapterCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#EBEFF2",
    borderRadius: 12,
    padding: 10,
    marginBottom: 10,
  },
  nextChapterImage: {
    width: 100,
    height: 80,
    borderRadius: 8,
  },
  nextChapterTextContainer: {
    flex: 1,
    marginLeft: 10,
  },
  nextChapterTitle: {
    fontSize: 16,
    fontFamily: "Inter-Bold",
    color: "#000",
  },
  nextChapterDesc: {
    fontSize: 12,
    fontFamily: "Inter-Regular",
    color: "#777",
    marginTop: 4,
  },
});
