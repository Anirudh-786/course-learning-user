import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
} from "react-native";
import GradientBackground from "@/components/GradientBackground";
import PlaceHeader from "@/components/modals/placeHeader";
import { useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next"; // ✅ Added for i18n

export default function ReviewScreen() {
  const { t } = useTranslation(); // ✅ Initialize translation hook
  const params = useLocalSearchParams();
  const answers = params.answers ? JSON.parse(params.answers as string) : [];

  const getOptionLabel = (index: number) => {
    return String.fromCharCode(97 + index) + ")";
  };

  return (
    <GradientBackground style={styles.container}>
      <PlaceHeader
        title={t("review_answers")}
        iconColor="#EBEFF2"
        titleColor="#EBEFF2"
      />

      <ScrollView showsVerticalScrollIndicator={false}>
        {answers.map((item: any, index: number) => {
          const question = item.questionId;
          const correct = item.isCorrect;

          return (
            <View key={question._id}>
              {/* Header */}
              <View style={styles.questionHeader}>
                <Text style={styles.questionNumber}>
                  {t("question")} {index + 1}
                </Text>
                <Text style={styles.scoreText}>
                  {correct
                    ? `${item.marksObtained}/${question.marks}`
                    : `0/${question.marks}`}
                </Text>
              </View>

              {/* Question Card */}
              <View style={styles.questionCard}>
                <Text style={styles.questionText}>
                  {t("question_prefix")} {index + 1}. {question.questionText}
                </Text>

                {/* If there's a question image */}
                {question.picture ? (
                  <Image
                    source={{ uri: question.picture }}
                    style={styles.questionImage}
                    resizeMode="contain"
                  />
                ) : null}

                {/* Options */}
                {question.options.map((option: any, optIndex: number) => {
                  const isSelected = optIndex === item.selectedOptionIndex;
                  const isOptionCorrect = option.isCorrect;

                  let borderColor = "#fff";
                  if (isOptionCorrect) borderColor = "#4CAF50";
                  else if (isSelected && !isOptionCorrect)
                    borderColor = "#E74C3C";

                  return (
                    <TouchableOpacity
                      key={option._id}
                      style={[styles.optionBox, { borderColor }]}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.optionText}>
                        {getOptionLabel(optIndex)} {option.text}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          );
        })}
      </ScrollView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  questionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 15,
    marginBottom: 5,
  },
  questionNumber: {
    fontSize: 22,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  scoreText: {
    fontSize: 22,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  questionCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 15,
    marginVertical: 10,
  },
  questionText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#000",
    marginBottom: 10,
  },
  questionImage: {
    width: "100%",
    height: 180,
    borderRadius: 10,
    marginBottom: 10,
    backgroundColor: "#f0f0f0",
  },
  optionBox: {
    borderWidth: 1.5,
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginVertical: 5,
  },
  optionText: {
    fontSize: 15,
    color: "#222",
  },
});
