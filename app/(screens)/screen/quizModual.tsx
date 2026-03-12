import React from "react";
import {
  Text,
  StyleSheet,
  View,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Image,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import GradientBackground from "@/components/GradientBackground";
import PlaceHeader from "@/components/modals/placeHeader";
import { useGetQuizzesByCourseQuery } from "@/components/ApiServices/apiService";
import { useTranslation } from "react-i18next"; // ✅ Added for i18n

export default function QuizModualScreen() {
  const { t } = useTranslation(); // ✅ Translation hook
  const params = useLocalSearchParams();
  const courseId = typeof params._id === "string" ? params._id : "";
  const courseTitle =
    typeof params.title === "string" ? params.title : t("quizzes");
  const router = useRouter();

  const { data, isLoading } = useGetQuizzesByCourseQuery(courseId);
  const quizzes = data?.data || [];

  const handleStartQuiz = (
    quizId: string,
    questions: any,
    time: any,
    tital: any
  ) => {
    router.push({
      pathname: "/(screens)/screen/quizQuestion",
      params: {
        _id: quizId,
        questions: JSON.stringify(questions),
        timeLimit: time,
        tital: tital,
      },
    });
  };

  if (isLoading) {
    return (
      <GradientBackground style={styles.container}>
        <PlaceHeader
          title={courseTitle}
          iconColor="#EBEFF2"
          titleColor="#EBEFF2"
        />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#EBEFF2" />
          <Text style={styles.loadingText}>{t("loading_quizzes")}</Text>
        </View>
      </GradientBackground>
    );
  }

  return (
    <GradientBackground style={styles.container}>
      <PlaceHeader
        title={courseTitle}
        iconColor="#EBEFF2"
        titleColor="#EBEFF2"
      />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {quizzes.length > 0 ? (
          quizzes.map((quiz) => (
            <View key={quiz._id} style={styles.card}>
              <Image
                source={require("@/assets/images/quiz_modual_icon.png")}
                style={styles.icon}
                resizeMode="contain"
              />
              <View style={styles.cardContent}>
                <Text style={styles.title}>{quiz.title}</Text>
                <Text style={styles.time}>
                  {quiz.timeLimit} {t("minutes")}
                </Text>

                <TouchableOpacity
                  style={styles.startButton}
                  onPress={() =>
                    handleStartQuiz(
                      quiz._id,
                      quiz.questions || [],
                      quiz.timeLimit,
                      quiz.title
                    )
                  }
                >
                  <Text style={styles.startButtonText}>{t("start_quiz")}</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        ) : (
          <Text style={styles.noQuizText}>{t("no_quizzes_available")}</Text>
        )}
      </ScrollView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    color: "#EBEFF2",
    marginTop: 10,
    fontSize: 14,
    fontFamily: "Inter-Regular",
  },
  scrollContent: {
    paddingTop: 20,
    paddingBottom: 40,
  },
  card: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#FFFFFF",
    padding: 10,
    marginBottom: 12,
    borderRadius: 12,
  },
  icon: {
    width: 100,
    height: 80,
  },
  cardContent: {
    flex: 1,
  },
  title: {
    fontSize: 11,
    fontFamily: "Inter-SemiBold",
    color: "#000000",
    marginBottom: 5,
  },
  time: {
    fontSize: 10,
    fontFamily: "Inter-Regular",
    color: "#666666",
    marginBottom: 5,
  },
  startButton: {
    backgroundColor: "#79F283",
    borderRadius: 8,
    height: 21,
    width: 84,
    justifyContent: "center",
  },
  startButtonText: {
    fontSize: 11,
    fontFamily: "Inter-SemiBold",
    color: "#000000",
    textAlign: "center",
  },
  noQuizText: {
    color: "#FFFFFF",
    fontSize: 16,
    textAlign: "center",
    marginTop: 50,
    fontFamily: "Inter-Regular",
  },
});
