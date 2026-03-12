// app/(screens)/screen/questions.tsx
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Image,
  ScrollView,
  Alert,
  ActivityIndicator,
} from "react-native";
import GradientBackground from "@/components/GradientBackground";
import { useLocalSearchParams, router } from "expo-router";
import { useSubmitExamMutation } from "@/components/ApiServices/apiService";
import { useSelector } from "react-redux";
import { RootState } from "@/components/ApiServices/store";
import { useTranslation } from "react-i18next"; // ✅ Added

export default function QuestionsScreen() {
  const { t } = useTranslation(); // ✅ Translation hook
  const userId = useSelector((state: RootState) => state.auth.user?._id);
  const params = useLocalSearchParams();

  const title = typeof params.title === "string" ? params.title : t("exam");
  const questions =
    typeof params.questions === "string" ? JSON.parse(params.questions) : [];
  const examType = typeof params.examType === "string" ? params.examType : "";
  const examId = typeof params.id === "string" ? params.id : "";
  const durationMinutes = parseInt(params.duration as string) || 15;

  const [currentQuestion, setCurrentQuestion] = useState<number>(0);
  const [selectedOptionIndex, setSelectedOptionIndex] = useState<number | null>(
    null
  );
  const [answers, setAnswers] = useState<
    { questionId: string; selectedOptionIndex: number }[]
  >([]);
  const [timeLeft, setTimeLeft] = useState<number>(durationMinutes * 60);
  const [loading, setLoading] = useState<boolean>(false);

  const [submitExam] = useSubmitExamMutation();

  // 🕒 Timer logic
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  };

  const currentQ = questions[currentQuestion];
  const progress = ((currentQuestion + 1) / questions.length) * 100;

  // 🧠 Save current answer and move to next
  const handleSaveAndNext = () => {
    if (selectedOptionIndex === null) {
      Alert.alert(t("select_option_before_continue"));
      return;
    }

    const questionId = currentQ._id;
    const existingIndex = answers.findIndex((a) => a.questionId === questionId);

    let updatedAnswers = [...answers];
    if (existingIndex !== -1) {
      updatedAnswers[existingIndex].selectedOptionIndex = selectedOptionIndex;
    } else {
      updatedAnswers.push({ questionId, selectedOptionIndex });
    }
    setAnswers(updatedAnswers);

    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
      const nextQuestion = questions[currentQuestion + 1];
      const saved = updatedAnswers.find(
        (a) => a.questionId === nextQuestion._id
      );
      setSelectedOptionIndex(saved ? saved.selectedOptionIndex : null);
    } else {
      handleSubmit(updatedAnswers);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      const prevQuestion = questions[currentQuestion - 1];
      setCurrentQuestion(currentQuestion - 1);
      const saved = answers.find((a) => a.questionId === prevQuestion._id);
      setSelectedOptionIndex(saved ? saved.selectedOptionIndex : null);
    }
  };

  // ✅ Submit Exam to API
  const handleSubmit = async (finalAnswers = answers) => {
    if (finalAnswers.length === 0) {
      Alert.alert(t("answer_one_question"));
      return;
    }
    console.log("data", userId, examId, answers);
    try {
      setLoading(true);

      const payload = {
        customerId: userId,
        examId: examId,
        answers: answers,
      };

      console.log("📤 Submitting Exam Payload:", payload);

      const response: any = await submitExam(payload).unwrap();

      console.log("✅ Exam Submit Response:", response);

      if (response?.success) {
        router.push({
          pathname: "/(screens)/screen/finish",
          params: {
            totalQuestions: response.result.totalQuestions,
            attempted: response.result.attemptedQuestions,
            correct: response.result.correctAnswers,
            incorrect: response.result.incorrectAnswers,
            answers: JSON.stringify(response.result.answers),
          },
        });
      } else {
        Alert.alert(
          t("submission_failed"),
          response?.message || t("try_again")
        );
      }
    } catch (error: any) {
      console.error("❌ Error submitting exam:", error);
      Alert.alert(t("error"), t("exam_submit_error"));
    } finally {
      setLoading(false);
    }
  };

  // Load saved answer for current question on mount/change
  useEffect(() => {
    const saved = answers.find((a) => a.questionId === currentQ?._id);
    setSelectedOptionIndex(saved ? saved.selectedOptionIndex : null);
  }, [currentQuestion]);

  return (
    <GradientBackground style={styles.container}>
      <SafeAreaView style={{ flex: 1 }}>
        {/* Header with Timer */}
        <View style={styles.header}>
          <View style={styles.timerContainer}>
            <Image
              source={require("@/assets/images/watch.png")}
              style={styles.watchImage}
            />
            <Text style={styles.timer}>{formatTime(timeLeft)}</Text>
          </View>

          <TouchableOpacity
            style={styles.finishBtn}
            onPress={() => handleSubmit()}
            disabled={loading}
          >
            <Text style={styles.finishText}>
              {loading ? t("submitting") : t("finish")}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Exam Title */}
        <View>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.examTypeText}>
            {examType === "live" ? t("live_exam") : t("practice_exam")}
          </Text>
        </View>

        {/* Progress Bar */}
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${progress}%` }]} />
          </View>
          <Text style={styles.progressText}>
            {currentQuestion + 1}/{questions.length}
          </Text>
        </View>

        {/* Question and Options */}
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingBottom: 80 }}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.questionContainer}>
            <Text style={styles.questionText}>
              Q{currentQuestion + 1}. {currentQ?.questionText}
            </Text>

            {currentQ?.picture ? (
              <Image
                source={{ uri: currentQ.picture }}
                style={styles.questionImage}
              />
            ) : null}

            {currentQ?.options?.map((option: any, index: number) => (
              <TouchableOpacity
                key={option._id}
                style={[
                  styles.optionContainer,
                  selectedOptionIndex === index && styles.selectedOption,
                ]}
                onPress={() => setSelectedOptionIndex(index)}
                disabled={loading}
              >
                <View style={styles.radioOuter}>
                  {selectedOptionIndex === index && (
                    <View style={styles.radioInner} />
                  )}
                </View>
                <Text style={styles.optionText}>
                  {String.fromCharCode(97 + index)}) {option.text}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>

        {/* Buttons */}
        <View style={styles.buttonContainer}>
          {currentQuestion > 0 && (
            <TouchableOpacity
              style={styles.prevButton}
              onPress={handlePrevious}
              disabled={loading}
            >
              <Text style={styles.prevText}>{t("previous_question")}</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={styles.nextButton}
            onPress={handleSaveAndNext}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#000" />
            ) : (
              <Text style={styles.nextText}>
                {currentQuestion === questions.length - 1
                  ? t("submit_exam")
                  : t("save_next")}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </GradientBackground>
  );
}

// 🎨 Styles remain unchanged
const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 40,
  },
  timerContainer: { flexDirection: "row", alignItems: "center" },
  watchImage: { width: 18, height: 18, marginRight: 6 },
  timer: { color: "#fff", fontSize: 14, fontWeight: "500" },
  finishBtn: {
    backgroundColor: "#F5AA2C",
    paddingHorizontal: 15,
    paddingVertical: 5,
    borderRadius: 15,
  },
  finishText: { color: "#000", fontWeight: "bold" },
  title: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "500",
    alignSelf: "center",
    marginTop: 20,
  },
  examTypeText: {
    color: "#ccc",
    fontSize: 14,
    textAlign: "center",
    marginTop: 4,
  },
  progressContainer: { marginTop: 10, alignItems: "center" },
  progressText: {
    color: "#A8FFB5",
    fontSize: 18,
    fontWeight: "400",
    marginTop: 10,
    alignSelf: "flex-start",
  },
  progressBar: {
    width: "100%",
    height: 5,
    backgroundColor: "#ccc",
    borderRadius: 10,
    marginTop: 5,
  },
  progressFill: { height: 5, backgroundColor: "#00FF00", borderRadius: 10 },
  questionContainer: { marginTop: 20 },
  questionText: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "500",
    marginBottom: 15,
  },
  questionImage: {
    width: "100%",
    height: 180,
    borderRadius: 10,
    resizeMode: "contain",
    marginBottom: 15,
  },
  optionContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 15,
    marginVertical: 6,
  },
  selectedOption: { backgroundColor: "rgba(121, 242, 131, 0.2)" },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#fff",
    marginRight: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#79F283",
  },
  optionText: { color: "#fff", fontSize: 18, fontWeight: "400", flexShrink: 1 },
  buttonContainer: { marginTop: 15, alignItems: "center" },
  nextButton: {
    width: "95%",
    backgroundColor: "#79F283",
    borderRadius: 20,
    paddingVertical: 15,
    alignItems: "center",
    marginVertical: 5,
  },
  nextText: { color: "#000", fontSize: 16, fontWeight: "500" },
  prevButton: {
    width: "95%",
    backgroundColor: "#F5AA2C",
    borderRadius: 20,
    paddingVertical: 15,
    alignItems: "center",
    marginVertical: 10,
  },
  prevText: { color: "#000", fontSize: 16, fontWeight: "500" },
});
