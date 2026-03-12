import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Easing,
  Platform,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams } from "expo-router";
import GradientBackground from "@/components/GradientBackground";
import PlaceHeader from "@/components/modals/placeHeader";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useSelector } from "react-redux";
import { RootState } from "@/components/ApiServices/store";
import { useCreateDailyReminderMutation } from "@/components/ApiServices/apiService";
import { useTranslation } from "react-i18next";

export default function ClassReminderScreen() {
  const { t } = useTranslation();
  const { isclassRemainder } = useLocalSearchParams();
  const userId = useSelector((state: RootState) => state.auth.user?._id);

  const [isEnabled, setIsEnabled] = useState(true);
  const [selectedDays, setSelectedDays] = useState<string[]>([]);
  const [reminderText, setReminderText] = useState(t("default_reminder_text"));
  const [time, setTime] = useState(new Date());
  const [showTimePicker, setShowTimePicker] = useState(false);

  const [date, setDate] = useState(new Date());
const [showDatePicker, setShowDatePicker] = useState(false);

  const [createDailyReminder, { isLoading }] =
    useCreateDailyReminderMutation();

  const isClassRemainder = isclassRemainder === "true";

  const onChangeDate = (event: any, selectedDate?: Date) => {
  setShowDatePicker(false);
  if (selectedDate) setDate(selectedDate);
};

  const daysOfWeek = [
    { key: "Sunday", label: t("S") },
    { key: "Monday", label: t("M") },
    { key: "Tuesday", label: t("T") },
    { key: "Wednesday", label: t("W") },
    { key: "Thursday", label: t("Th") },
    { key: "Friday", label: t("F") },
    { key: "Saturday", label: t("Sa") },
  ];

  const toggleDay = (dayKey: string) => {
    if (selectedDays.includes(dayKey)) {
      setSelectedDays(selectedDays.filter((d) => d !== dayKey));
    } else {
      setSelectedDays([...selectedDays, dayKey]);
    }
  };

  const onChangeTime = (event: any, selectedTime?: Date) => {
    setShowTimePicker(false);
    if (selectedTime) setTime(selectedTime);
  };

  const handleSetReminder = async () => {
    if (!userId) {
      Alert.alert(t("error"), t("user_not_found"));
      return;
    }

    if (!reminderText.trim()) {
      Alert.alert(t("error"), t("enter_reminder_placeholder"));
      return;
    }

    if (!selectedDays.length) {
      Alert.alert(t("select_days_title"), t("select_days_message"));
      return;
    }

    try {
      const formattedTime = time
        .toLocaleTimeString("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
        })
        .toString();

      const payload = {
        customerId: userId,
        enabled: isEnabled,
        title: reminderText,
        time: formattedTime,
        days: selectedDays,
        notificationChannels: {
          push: true,
          email: true,
          sms: true,
        },
      };

      const response: any = await createDailyReminder(payload).unwrap();

      if (response?.success) {
        Alert.alert(t("success"), t("reminder_set_success"));
        setReminderText("");
        setSelectedDays([]);
      } else {
        Alert.alert(t("failed"), response?.message || t("reminder_set_failed"));
      }
    } catch (err) {
      console.error("Reminder error:", err);
      Alert.alert(t("error"), t("reminder_set_error"));
    }
  };

  return (
    <GradientBackground style={styles.container}>
      <PlaceHeader
        title={t("reminder_title")}
        iconColor="#EBEFF2"
        titleColor="#EBEFF2"
      />

      <View style={styles.inputBox}>
        <TextInput
          style={styles.textInput}
          value={reminderText}
          onChangeText={setReminderText}
          placeholder={t("enter_reminder_placeholder")}
          placeholderTextColor="#999"
        />
      </View>

     <TouchableOpacity
  style={styles.row}
  onPress={() => setShowTimePicker(true)}
  activeOpacity={0.7}
>
  <Ionicons name="time-outline" size={20} color="#000" />
  <Text style={styles.label}>
    {time.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    })}
  </Text>
</TouchableOpacity>

{isClassRemainder && (
  <View style={styles.row}>
    <Ionicons name="notifications-outline" size={20} color="#000" />
    <Text style={styles.label}>{t("before_class_label")}</Text>
    <CustomToggle isEnabled={isEnabled} setIsEnabled={setIsEnabled} />
  </View>
)}

{showTimePicker && (
  <DateTimePicker
    value={time}
    mode="time"
    display={Platform.OS === "ios" ? "spinner" : "default"}
    onChange={onChangeTime}
  />
)}

      <TouchableOpacity
  style={[styles.inputBox, { paddingVertical: 20 }]}
  onPress={() => setShowDatePicker(true)}
  activeOpacity={0.7}
>
  <Ionicons name="calendar-outline" size={20} color="#000" />
  <Text style={styles.dateText}>
    {date.toLocaleDateString()}
  </Text>
</TouchableOpacity>

{showDatePicker && (
  <DateTimePicker
    value={date}
    mode="date"
    display={Platform.OS === "ios" ? "spinner" : "default"}
    onChange={onChangeDate}
  />
)}

      <View style={styles.weekDaysContainer}>
        {daysOfWeek.map((day) => (
          <TouchableOpacity
            key={day.key}
            onPress={() => toggleDay(day.key)}
            style={[
              styles.dayCircle,
              selectedDays.includes(day.key) && styles.selectedDay,
            ]}
          >
            <Text
              style={[
                styles.dayText,
                selectedDays.includes(day.key) && styles.selectedDayText,
              ]}
            >
              {day.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity
        style={[styles.setButton, isLoading && { opacity: 0.6 }]}
        disabled={isLoading}
        onPress={handleSetReminder}
      >
        <Text style={styles.setButtonText}>
          {isLoading ? t("setting") : t("set_reminder")}
        </Text>
      </TouchableOpacity>
    </GradientBackground>
  );
}

const CustomToggle = ({
  isEnabled,
  setIsEnabled,
}: {
  isEnabled: boolean;
  setIsEnabled: (value: boolean) => void;
}) => {
  const offset = new Animated.Value(isEnabled ? 22 : 2);

  const toggleSwitch = () => {
    Animated.timing(offset, {
      toValue: isEnabled ? 2 : 22,
      duration: 200,
      easing: Easing.out(Easing.circle),
      useNativeDriver: false,
    }).start();
    setIsEnabled(!isEnabled);
  };

  return (
    <TouchableOpacity
      activeOpacity={1}
      onPress={toggleSwitch}
      style={[
        styles.toggleContainer,
        { backgroundColor: isEnabled ? "#4CD964" : "#E5E5EA" },
      ]}
    >
      <Animated.View style={[styles.toggleThumb, { left: offset }]} />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 20 },

  inputBox: {
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    marginTop: 20,
    width: "100%",
  },

  textInput: {
    flex: 1,
    color: "#000",
    padding: 10,
    fontSize: 16,
  },

  row: {
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 15,
  },

  label: { flex: 1, color: "#000", fontSize: 14, marginLeft: 8 },

  toggleContainer: {
    width: 60,
    height: 28,
    borderRadius: 20,
    justifyContent: "center",
    paddingHorizontal: 2,
  },

  toggleThumb: {
    position: "absolute",
    width: 35,
    height: 24,
    borderRadius: 13,
    backgroundColor: "#fff",
    top: 2,
  },

  weekDaysContainer: {
    flexDirection: "row",
    gap: 10,
    marginTop: 15,
    justifyContent: "center",
  },

  dayCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },

  dayText: { color: "#000" },

  selectedDay: { backgroundColor: "#79F283" },

  selectedDayText: { color: "#fff" },

  setButton: {
    backgroundColor: "#79F283",
    paddingVertical: 14,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    marginTop: "80%",
    width: "100%",
  },

  setButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },

  dateText: {
    marginLeft: 8,
    color: "#000",
    fontSize: 14,
  },
});