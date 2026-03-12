import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  ScrollView,
  Alert,
} from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import GradientBackground from "@/components/GradientBackground";
import { useSelector } from "react-redux";
import { RootState } from "@/components/ApiServices/store";
import { useSubmitQuizMutation } from "@/components/ApiServices/apiService";
import { useTranslation } from "react-i18next"; // ✅ Added for i18n

export default function QuizQuestionScreen() {
  const { t } = useTranslation(); // ✅ Translation hook
  const userId = useSelector((state: RootState) => state.auth.user?._id);
  const params = useLocalSearchParams();
  const quizId = params._id;
  const title = params.tital || t("quiz");
  const timeLimit = params.timeLimit ? parseInt(params.timeLimit as string) : 15;
  const questions = params.questions ? JSON.parse(params.questions as string) : [];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [timer, setTimer] = useState(timeLimit * 60);
  const [loading, setLoading] = useState(false);

  const [answers, setAnswers] = useState<
    { questionId: string; selectedOptionIndex: number }[]
  >([]);

  const [submitQuiz] = useSubmitQuizMutation();

  const currentQuestion = questions[currentIndex];
  const totalQuestions = questions.length;

  useEffect(() => {
    if (timer <= 0) {
      handleSubmit();
      return;
    }
    const interval = setInterval(() => setTimer((prev) => prev - 1), 1000);
    return () => clearInterval(interval);
  }, [timer]);

  const formatTime = (timeInSeconds: number) => {
    const minutes = Math.floor(timeInSeconds / 60);
    const seconds = timeInSeconds % 60;
    return `${minutes.toString().padStart(2, "0")}:${seconds
      .toString()
      .padStart(2, "0")}`;
  };

  const handleOptionSelect = (optionId: string, optionIndex: number) => {
    setSelectedOption(optionId);

    const updatedAnswers = [...answers];
    const existingIndex = updatedAnswers.findIndex(
      (a) => a.questionId === currentQuestion._id
    );

    if (existingIndex >= 0) {
      updatedAnswers[existingIndex].selectedOptionIndex = optionIndex;
    } else {
      updatedAnswers.push({
        questionId: currentQuestion._id,
        selectedOptionIndex: optionIndex,
      });
    }

    setAnswers(updatedAnswers);
  };

  const handleNext = () => {
    if (!selectedOption) {
      Alert.alert(t("select_option_alert"));
      return;
    }

    if (currentIndex < totalQuestions - 1) {
      setCurrentIndex(currentIndex + 1);
      setSelectedOption(null);
    } else {
      handleSubmit();
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setSelectedOption(null);
    }
  };

  const handleSubmit = async () => {
    if (answers.length === 0) {
      Alert.alert(t("answer_one_question_alert"));
      return;
    }

    try {
      setLoading(true);

      const payload = {
        customerId: userId,
        quizId: quizId,
        answers: answers,
      };

      const response: any = await submitQuiz(payload).unwrap();

      if (response?.success) {
        console.log("✅ Quiz Submitted:", response.result);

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
        Alert.alert(t("submission_failed"), response?.message || t("try_again"));
      }
    } catch (error: any) {
      console.error("❌ Error submitting quiz:", error);
      Alert.alert(t("error"), t("quiz_submit_error"));
    } finally {
      setLoading(false);
    }
  };

  const progress = ((currentIndex + 1) / totalQuestions) * 100;

  return (
    <GradientBackground style={styles.container}>
      {/* Timer */}
      <View style={styles.timerContainer}>
        <Text style={styles.timerText}>⏱ {formatTime(timer)}</Text>
      </View>

      {/* Title */}
      <Text style={styles.title}>{title}</Text>

      <View style={{ paddingHorizontal: 20 }}>
        {/* Progress bar */}
        <View style={styles.progressBarContainer}>
          <View style={[styles.progressBarFill, { width: `${progress}%` }]} />
        </View>

        {/* Question counter */}
        <Text style={styles.scoreText}>
          {currentIndex + 1}/{totalQuestions}
        </Text>

        {/* Question */}
        <Text style={styles.questionText}>
          Q{currentIndex + 1}. {currentQuestion?.questionText}
        </Text>

        {currentQuestion?.picture ? (
          <Image
            source={{ uri: currentQuestion.picture }}
            style={styles.questionImage}
            resizeMode="contain"
          />
        ) : null}

        <ScrollView style={{ marginBottom: 20 }}>
          {currentQuestion?.options?.map((opt: any, index: number) => {
            const isSelected = selectedOption === opt._id;
            return (
              <TouchableOpacity
                key={index}
                style={[
                  styles.optionContainer,
                  isSelected && styles.optionSelected,
                ]}
                onPress={() => handleOptionSelect(opt._id, index)}
                activeOpacity={0.8}
              >
                <View
                  style={[
                    styles.radioCircle,
                    isSelected && styles.radioCircleSelected,
                  ]}
                >
                  {isSelected && <View style={styles.radioDot} />}
                </View>
                <Text style={styles.optionText}>
                  {String.fromCharCode(97 + index)}) {opt.text}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Buttons */}
        <View style={styles.buttonContainer}>
          {currentIndex > 0 ? (
            <TouchableOpacity style={styles.prevButton} onPress={handlePrev}>
              <Text style={styles.buttonText}>{t("prev")}</Text>
            </TouchableOpacity>
          ) : (
            <View style={{ flex: 1 }} />
          )}

          <TouchableOpacity
            style={styles.nextButton}
            onPress={handleNext}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#000" />
            ) : (
              <Text style={styles.buttonText}>
                {currentIndex === totalQuestions - 1 ? t("submit") : t("next")}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingBottom: 20,
  },
  timerContainer: {
    alignItems: "center",
    marginTop: 60,
    width: "100%",
    backgroundColor: "#fff",
  },
  timerText: {
    color: "#000",
    fontSize: 16,
    fontWeight: "600",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  title: {
    fontFamily: "Inter-Regular",
    fontSize: 24,
    color: "#FFFFFF",
    width: "100%",
    marginTop: 20,
    textAlign: "center",
  },
  progressBarContainer: {
    height: 6,
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    marginTop: 30,
  },
  progressBarFill: {
    height: 6,
    backgroundColor: "#38E54D",
    borderRadius: 10,
  },
  scoreText: {
    color: "#38E54D",
    fontSize: 18,
    fontWeight: "600",
    marginTop: 10,
    textAlign: "left",
  },
  questionText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
    marginTop: 30,
    lineHeight: 24,
  },
  questionImage: {
    width: "100%",
    height: 150,
    borderRadius: 10,
    backgroundColor: "#000",
    marginTop: 10,
  },
  optionContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    marginTop: 15,
    backgroundColor: "transparent",
  },
  optionSelected: {
    borderColor: "#38E54D",
  },
  radioCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  radioCircleSelected: {
    borderColor: "#38E54D",
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#38E54D",
  },
  optionText: {
    color: "#fff",
    fontSize: 16,
    flexShrink: 1,
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: "auto",
    gap: 15,
  },
  prevButton: {
    flex: 1,
    backgroundColor: "#8CFF98",
    paddingVertical: 12,
    borderRadius: 30,
    alignItems: "center",
  },
  nextButton: {
    flex: 1,
    backgroundColor: "#8CFF98",
    paddingVertical: 12,
    borderRadius: 30,
    alignItems: "center",
  },
  buttonText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#000",
  },
});
