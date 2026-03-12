import React, { useState } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Linking,
  Alert,
} from "react-native";
import GradientBackground from "@/components/GradientBackground";
import PlaceHeader from "@/components/modals/placeHeader";
import { useGetNotificationsByTypeQuery } from "@/components/ApiServices/apiService";
import { useSelector } from "react-redux";
import { RootState } from "@/components/ApiServices/store";
import { useTranslation } from "react-i18next"; // ✅ added for multilingual support

export default function NotificationScreen() {
  const { t } = useTranslation(); // ✅ i18n hook
  const [selectedTab, setSelectedTab] = useState("Upcoming Lives");

  const typeMap = {
    [t("upcoming_lives")]: "examReminder",
    [t("new_lectures")]: "newLecture",
    [t("new_materials")]: "newMaterials",
  };

  const currentType = typeMap[selectedTab];
  const studentId = useSelector((state: RootState) => state.auth.user?._id);

  const {
    data,
    isLoading,
    isFetching,
    isError,
    error,
  } = useGetNotificationsByTypeQuery(
    { studentId, type: currentType },
    { skip: !studentId }
  );

  const notifications = data?.data || [];

  const showError =
    isError && error && !(error as any)?.status?.toString().includes("FETCH_ERROR");

  // Function to open PDF links safely
  const handleOpenPDF = async (url: string | undefined) => {
    if (!url) {
      Alert.alert(t("no_pdf_found_title"), t("no_pdf_found_message"));
      return;
    }
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert(t("error"), t("open_pdf_error_message"));
      }
    } catch (err) {
      Alert.alert(t("error"), t("pdf_open_error"));
    }
  };

  return (
    <GradientBackground style={styles.container}>
      <PlaceHeader
        title={t("notifications")}
        iconColor="#EBEFF2"
        titleColor="#EBEFF2"
      />

      {/* Tabs */}
      <View style={styles.tabContainer}>
        {Object.keys(typeMap).map((tab) => (
          <TouchableOpacity
            key={tab}
            onPress={() => setSelectedTab(tab)}
            style={[
              styles.tabButton,
              selectedTab === tab && styles.activeTabButton,
            ]}
          >
            <Text
              style={[
                styles.tabText,
                selectedTab === tab && styles.activeTabText,
              ]}
            >
              {tab}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Content */}
      <ScrollView showsVerticalScrollIndicator={false} style={{ marginTop: 10 }}>
        {isLoading || isFetching ? (
          <ActivityIndicator size="large" color="#F5AA2C" style={{ marginTop: 50 }} />
        ) : showError ? (
          <Text style={styles.errorText}>{t("failed_to_load_notifications")}</Text>
        ) : notifications.length === 0 ? (
          <Text style={styles.emptyText}>{t("no_notifications_found")}</Text>
        ) : (
          notifications.map((item) => {
            if (currentType === "examReminder") {
              const exam = item.examDetails;
              return (
                <View key={item._id} style={styles.card}>
                  <Image source={{ uri: exam?.thumbnail }} style={styles.image} />
                  <View style={styles.textContainer}>
                    <Text style={styles.title}>{item.title}</Text>
                    <Text style={styles.subtitle}>{item.message}</Text>
                    <TouchableOpacity style={styles.joinButton}>
                      <Text style={styles.joinButtonText}>{t("join_exam")}</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            }

            if (currentType === "newLecture") {
              const lecture = item.lectureDetails;
              return (
                <View key={item._id} style={styles.card1}>
                  <Image
                    source={{
                      uri:
                        lecture?.thumbnail ||
                        "https://cdn-icons-png.flaticon.com/512/1077/1077012.png",
                    }}
                    style={styles.image}
                  />
                  <View style={styles.textContainer}>
                    <Text style={styles.title1}>{lecture?.chapterName}</Text>
                    <Text style={styles.subtitle}>{item.message}</Text>
                    <TouchableOpacity style={styles.watchButton}>
                      <Text style={styles.watchButtonText}>{t("watch_now")}</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            }

            if (currentType === "newMaterials") {
              const material = item.materialDetails;
              return (
                <TouchableOpacity
                  key={item._id}
                  style={styles.materialCard}
                  onPress={() => handleOpenPDF(material?.pdfLink)}
                  activeOpacity={0.7}
                >
                  <Image
                    source={{
                      uri: "https://cdn-icons-png.flaticon.com/512/337/337946.png",
                    }}
                    style={styles.pdfIcon}
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.materialTitle}>{material?.title}</Text>
                    <Text numberOfLines={2} style={styles.subtitle}>
                      {item.message}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            }

            return null;
          })
        )}
      </ScrollView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 15,
  },
  tabContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },
  tabButton: {
    flex: 1,
    marginHorizontal: 4,
    backgroundColor: "#fff",
    borderRadius: 8,
    paddingVertical: 8,
    alignItems: "center",
  },
  activeTabButton: {
    backgroundColor: "#F5AA2C",
  },
  tabText: {
    color: "#000",
    fontSize: 14,
    fontWeight: "500",
  },
  activeTabText: {
    color: "#fff",
    fontWeight: "700",
  },
  card: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 10,
    marginTop: 15,
    padding: 5,
    elevation: 2,
  },
  card1: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 10,
    marginTop: 15,
    padding: 5,
    elevation: 2,
  },
  image: {
    width: 80,
    height: 80,
    borderRadius: 8,
  },
  textContainer: {
    flex: 1,
    marginLeft: 10,
    justifyContent: "center",
  },
  title: {
    fontSize: 12,
    color: "#000",
    fontWeight: "600",
  },
  title1: {
    fontSize: 12,
    color: "#000",
    fontWeight: "600",
  },
  subtitle: {
    fontSize: 10,
    fontWeight: "400",
    color: "#555",
    marginTop: 4,
  },
  joinButton: {
    backgroundColor: "#79F283",
    borderRadius: 10,
    paddingVertical: 6,
    paddingHorizontal: 15,
    alignSelf: "flex-start",
    marginTop: 8,
  },
  joinButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 12,
  },
  watchButton: {
    backgroundColor: "#79F283",
    borderRadius: 10,
    paddingVertical: 6,
    paddingHorizontal: 15,
    alignSelf: "flex-start",
    marginTop: 8,
  },
  watchButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 12,
  },
  materialCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 12,
    marginTop: 15,
    elevation: 2,
  },
  pdfIcon: {
    width: 45,
    height: 45,
    marginRight: 10,
  },
  materialTitle: {
    fontSize: 14,
    color: "#000",
    fontWeight: "600",
  },
  errorText: {
    color: "red",
    textAlign: "center",
    marginTop: 20,
  },
  emptyText: {
    textAlign: "center",
    marginTop: 40,
    fontSize: 18,
    color: "#f3f3f3",
  },
});
