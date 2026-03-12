import { router, useLocalSearchParams } from "expo-router";
import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ImageBackground,
  Image,
} from "react-native";
import { useTranslation } from "react-i18next"; // ✅ added for i18n support

export default function ResultScreen() {
  const { t } = useTranslation(); // ✅ translation hook
  const params = useLocalSearchParams();

  const totalQuestions = Number(params.totalQuestions);
  const attempted = Number(params.attempted);
  const correct = Number(params.correct);
  const incorrect = Number(params.incorrect);
  const answers = params.answers ? JSON.parse(params.answers as string) : [];

  const total = totalQuestions || 0;
  const correctAns = correct || 0;
  const attemptedAns = attempted || 0;
  const incorrectAns = incorrect || 0;
  const percentage = Math.round((correctAns / total) * 100);

  const getRemark = () => {
    if (percentage >= 80) return t("remark_excellent");
    if (percentage >= 60) return t("remark_good");
    if (percentage >= 40) return t("remark_keep_practicing");
    return t("remark_try_again");
  };

  return (
    <ImageBackground
      source={require("@/assets/images/background.jpg")}
      style={styles.background}
      resizeMode="cover"
    >
      <View style={styles.card}>
        <Text style={styles.scoreText}>
          {correctAns}/{total}
        </Text>
        <Text style={styles.remark}>{getRemark()}</Text>
        <Text style={styles.description}>
          {t("result_description", { correct: correctAns, total })}
        </Text>

        {/* ✅ Pass answers to review screen */}
        <TouchableOpacity
          style={styles.reviewButton}
          onPress={() =>
            router.push({
              pathname: "/(screens)/screen/review",
              params: { answers: JSON.stringify(answers) },
            })
          }
        >
          <Text style={styles.reviewText}>{t("review_answers")}</Text>
        </TouchableOpacity>

        <Text
          style={{
            marginRight: "auto",
            fontSize: 16,
            fontWeight: "bold",
            top: 15,
          }}
        >
          {t("result")}
        </Text>

        <View style={styles.resultContainer}>
          <View style={[styles.resultBox, { backgroundColor: "#FFEEEA" }]}>
            <Image
              source={require("@/assets/images/total.png")}
              style={styles.iconImg}
            />
            <Text style={styles.label}>{t("total_questions")}</Text>
            <Text style={styles.value}>{total}</Text>
          </View>

          <View style={[styles.resultBox, { backgroundColor: "#FFFCE5" }]}>
            <Image
              source={require("@/assets/images/attempted.png")}
              style={styles.iconImg}
            />
            <Text style={styles.label}>{t("attempted")}</Text>
            <Text style={styles.value}>{attemptedAns}</Text>
          </View>

          <View style={[styles.resultBox, { backgroundColor: "#D6FFF7" }]}>
            <Image
              source={require("@/assets/images/correct.png")}
              style={styles.iconImg}
            />
            <Text style={styles.label}>{t("correct")}</Text>
            <Text style={styles.value}>{correctAns}</Text>
          </View>

          <View style={[styles.resultBox, { backgroundColor: "#F3F3FB" }]}>
            <Image
              source={require("@/assets/images/incorrect.png")}
              style={styles.iconImg}
            />
            <Text style={styles.label}>{t("incorrect")}</Text>
            <Text style={styles.value}>{incorrectAns}</Text>
          </View>
        </View>
      </View>

      <TouchableOpacity onPress={() => router.back()}>
        <Text style={styles.takeExamText}>{t("take_another_exam")}</Text>
      </TouchableOpacity>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1, paddingHorizontal: 20 },
  card: {
    marginTop: 80,
    backgroundColor: "#fff",
    width: "100%",
    borderRadius: 15,
    paddingVertical: 90,
    paddingHorizontal: 20,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 4,
  },
  scoreText: { fontSize: 28, fontWeight: "700", color: "#000" },
  remark: { fontSize: 18, fontWeight: "600", color: "#333", marginVertical: 5 },
  description: {
    fontSize: 14,
    color: "#555",
    marginBottom: 15,
    textAlign: "center",
  },
  reviewButton: {
    backgroundColor: "#C8031E",
    paddingVertical: 10,
    paddingHorizontal: 95,
    borderRadius: 25,
    marginBottom: 15,
  },
  reviewText: { color: "#fff", fontWeight: "bold" },
  resultContainer: { width: "100%", marginTop: 30 },
  iconImg: { width: 22, height: 22, resizeMode: "contain" },
  resultBox: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 15,
    marginVertical: 5,
  },
  label: { fontSize: 14, flex: 1, marginLeft: 10, color: "#333" },
  value: { fontWeight: "bold", fontSize: 16 },
  takeExamText: {
    alignSelf: "center",
    color: "#7C191C",
    fontWeight: "600",
    marginTop: 20,
    fontSize: 16,
  },
});
