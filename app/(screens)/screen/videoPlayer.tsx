import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams } from "expo-router";
import GradientBackground from "@/components/GradientBackground";
import PlaceHeader from "@/components/modals/placeHeader";
import { useSelector } from "react-redux";
import { RootState } from "@/components/ApiServices/store";
import { useTranslation } from "react-i18next";
import { WebView } from "react-native-webview";

export default function VideoPlayerScreen() {
  const { t } = useTranslation();
  const { id, content } = useLocalSearchParams();
  const studentId = useSelector((state: RootState) => state.auth.user?._id);

  const parsedContent = JSON.parse(content as string);

  const [selectedVideo, setSelectedVideo] = useState<any>(null);
  const [status, setStatus] = useState<any>({
    positionMillis: 0,
    durationMillis: 0,
  });

  const webViewRef = useRef<WebView>(null);

  useEffect(() => {
    const foundVideo = parsedContent.find((item: any) => item._id === id);

    if (foundVideo && foundVideo.isFreePreview) {
      setSelectedVideo(foundVideo);
    } else {
      const freeVideo = parsedContent.find((item: any) => item.isFreePreview);
      setSelectedVideo(freeVideo || null);

      if (foundVideo && !foundVideo.isFreePreview) {
        Alert.alert(t("access_restricted"), t("purchase_course_message"));
      }
    }
  }, [id]);

  const formatTime = (seconds: number) => {
    if (!seconds || isNaN(seconds)) return "00:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins < 10 ? "0" + mins : mins}:${secs < 10 ? "0" + secs : secs}`;
  };

  const handleVideoSelect = (item: any) => {
    if (item.isFreePreview) {
      setSelectedVideo(item);
      setStatus({ positionMillis: 0, durationMillis: 0 });
    } else {
      Alert.alert(t("access_restricted"), t("purchase_course_message"));
    }
  };

  // ✅ Handle WebView messages (time tracking)
  const handleWebViewMessage = (event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);

      setStatus({
        positionMillis: data.currentTime * 1000,
        durationMillis: data.duration * 1000,
      });
    } catch (err) {
      console.log("Message parse error", err);
    }
  };

  // Inject JS to track video inside iframe
  const injectedJS = `
    setInterval(function() {
      const video = document.querySelector("video");
      if (video) {
        window.ReactNativeWebView.postMessage(JSON.stringify({
          currentTime: video.currentTime,
          duration: video.duration
        }));
      }
    }, 1000);
    true;
  `;

  return (
    <GradientBackground style={styles.container}>
      <PlaceHeader title="" iconColor="#EBEFF2" titleColor="#EBEFF2" />

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.videoContainer}>
          {selectedVideo ? (
            <>
              <WebView
                ref={webViewRef}
                source={{ uri: selectedVideo.videoUrl }}
                style={styles.video}
                javaScriptEnabled
                domStorageEnabled
                allowsFullscreenVideo
                injectedJavaScript={injectedJS}
                onMessage={handleWebViewMessage}
              />

              {/* Time Overlay */}
              <View style={styles.timeContainer}>
                <Text style={styles.timeText}>
                  {formatTime(status.positionMillis / 1000)} /{" "}
                  {formatTime(status.durationMillis / 1000)}
                </Text>
              </View>
            </>
          ) : (
            <View style={styles.videoPlaceholder}>
              <Ionicons name="play-circle" size={64} color="#ccc" />
            </View>
          )}
        </View>

        <View style={styles.textContainer}>
          <Text style={styles.title}>{selectedVideo?.chapterName}</Text>
          <Text style={styles.subtitle}>{t("instructor_name")}</Text>
        </View>

        <Text style={styles.demoTitle}>{t("demo_videos")}</Text>

        {parsedContent.map((item: any) => (
          <TouchableOpacity
            key={item._id}
            style={[
              styles.demoItem,
              !item.isFreePreview && { opacity: 0.5 },
            ]}
            onPress={() => handleVideoSelect(item)}
          >
            <Image
              source={require("../../../assets/images/video_player_icon.png")}
              style={{ height: 80, width: 140 }}
            />

            <View style={styles.infoContainer}>
              <Text style={styles.chapterTitle}>{item.chapterName}</Text>
              <Text style={styles.description} numberOfLines={2}>
                {item.description}
              </Text>

              <View style={styles.durationRow}>
                <Ionicons name="time-outline" size={12} color="#EBEFF2" />
                <Text style={styles.durationText}>
                  {item.duration} {t("minutes")}
                </Text>
              </View>

              {!item.isFreePreview && (
                <View style={styles.lockTag}>
                  <Ionicons name="lock-closed-outline" size={12} color="#fff" />
                  <Text style={styles.lockText}>{t("premium")}</Text>
                </View>
              )}
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 16, paddingTop: 20 },
  videoContainer: {
    width: "100%",
    height: 220,
    backgroundColor: "#000",
    borderRadius: 12,
    overflow: "hidden",
    marginTop: 15,
    position: "relative",
  },
  video: { width: "100%", height: "100%" },
  videoPlaceholder: {
    width: "100%",
    height: "100%",
    backgroundColor: "#000",
    justifyContent: "center",
    alignItems: "center",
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
  textContainer: { marginTop: 16 },
  title: { fontSize: 22, color: "#fff", fontFamily: "Inter-Bold" },
  subtitle: {
    fontSize: 14,
    color: "#B0B0B0",
    marginTop: 4,
    fontFamily: "Inter-Regular",
  },
  demoTitle: {
    fontSize: 18,
    color: "#fff",
    marginTop: 20,
    fontFamily: "Inter-SemiBold",
  },
  demoItem: { flexDirection: "row", marginTop: 14 },
  infoContainer: { flex: 1, marginLeft: 12 },
  chapterTitle: {
    fontSize: 16,
    color: "#fff",
    fontFamily: "Inter-Bold",
  },
  description: {
    fontSize: 10,
    color: "#FFFFFF",
    fontFamily: "Inter-Regular",
    marginTop: 4,
  },
  durationRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 6,
  },
  durationText: {
    color: "#EBEFF2",
    marginLeft: 4,
    fontSize: 10,
    fontFamily: "Inter-Regular",
  },
  lockTag: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 6,
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  lockText: {
    color: "#fff",
    fontSize: 10,
    marginLeft: 4,
    fontFamily: "Inter-SemiBold",
  },
});
