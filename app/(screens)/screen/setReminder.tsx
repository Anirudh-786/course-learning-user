import React, { useCallback, useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Animated,
  Easing,
  Alert,
} from "react-native";
import GradientBackground from "@/components/GradientBackground";
import PlaceHeader from "@/components/modals/placeHeader";
import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import { useSelector } from "react-redux";
import { RootState } from "@/components/ApiServices/store";
import {
  useGetProfileQuery,
  useChangeReminderStatusMutation,
  useDeleteReminderMutation,
} from "@/components/ApiServices/apiService";
import { Swipeable } from "react-native-gesture-handler";
import { useTranslation } from "react-i18next";

export default function SetReminderScreen() {
  const { t } = useTranslation();
  const [selectedTab, setSelectedTab] = useState(t("my_reminders"));
  const userId = useSelector((state: RootState) => state.auth.user?._id);

  const { data, isLoading, error, refetch, isFetching } = useGetProfileQuery(
    userId || "",
    { skip: !userId }
  );

  const [enabledStates, setEnabledStates] = useState<{ [key: string]: boolean }>({});

  const [changeStatus] = useChangeReminderStatusMutation();
  const [deleteReminder] = useDeleteReminderMutation();

  useFocusEffect(
    useCallback(() => {
      if (userId) refetch();
    }, [userId, refetch])
  );

  useEffect(() => {
    if (data?.data?.reminders) {
      const userReminders = data.data.reminders;
      const states: { [key: string]: boolean } = {};

      [
        ...(userReminders.classReminder || []),
        ...(userReminders.dailyLearningReminder || []),
      ].forEach((rem) => {
        states[rem._id] = rem.enabled;
      });

      setEnabledStates(states);
    }
  }, [data]);

  if (isLoading || isFetching) {
    return (
      <GradientBackground style={styles.container}>
        <ActivityIndicator
          size="large"
          color="#C8031E"
          style={{ flex: 1, justifyContent: "center" }}
        />
      </GradientBackground>
    );
  }

  if (error || !data?.success) {
    return (
      <GradientBackground style={styles.container}>
        <Text style={styles.errorText}>{t("failed_profile")}</Text>
      </GradientBackground>
    );
  }

  const user = data.data;

  const allReminders = [
    ...(user.reminders?.classReminder || []),
    ...(user.reminders?.dailyLearningReminder || []),
  ];

  const handleToggle = async (reminderId: string, newValue: boolean) => {
    try {
      setEnabledStates((prev) => ({ ...prev, [reminderId]: newValue }));

      await changeStatus({
        customerId: userId,
        reminderId,
        status: newValue,
      }).unwrap();
    } catch (err) {
      Alert.alert(t("error"), t("update_failed"));
    }
  };

  const handleDelete = async (reminderId: string) => {
    Alert.alert(t("confirm_delete"), t("confirm_delete_message"), [
      { text: t("cancel"), style: "cancel" },
      {
        text: t("delete"),
        style: "destructive",
        onPress: async () => {
          try {
            await deleteReminder({ customerId: userId, reminderId }).unwrap();
            refetch();
          } catch (err) {
            Alert.alert(t("error"), t("delete_failed"));
          }
        },
      },
    ]);
  };

  const renderRightActions = (reminderId: string) => (
    <TouchableOpacity
      style={styles.deleteButton}
      onPress={() => handleDelete(reminderId)}
    >
      <Ionicons name="trash-outline" size={24} color="#fff" />
    </TouchableOpacity>
  );

  return (
    <GradientBackground style={styles.container}>
      <PlaceHeader title={t("reminder")} iconColor="#EBEFF2" titleColor="#EBEFF2" />

      {/* Tabs */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[
            styles.tabButton,
            selectedTab === t("set_reminders") && styles.activeTab,
          ]}
          onPress={() => setSelectedTab(t("set_reminders"))}
        >
          <Text
            style={[
              styles.tabText,
              selectedTab === t("set_reminders") && styles.activeTabText,
            ]}
          >
            {t("set_reminders")}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.tabButton,
            selectedTab === t("my_reminders") && styles.activeTab,
          ]}
          onPress={() => setSelectedTab(t("my_reminders"))}
        >
          <Text
            style={[
              styles.tabText,
              selectedTab === t("my_reminders") && styles.activeTabText,
            ]}
          >
            {t("my_reminders")}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Set Reminder Tab */}
      {selectedTab === t("set_reminders") ? (
        <View style={styles.cardContainer}>
          <TouchableOpacity
            style={styles.card}
            onPress={() =>
              router.push({
                pathname: "/screen/classReminder",
                params: { isclassRemainder: "true" },
              })
            }
          >
            <Ionicons name="school-outline" size={22} color="#000" />
            <Text style={styles.cardText}>{t("class_reminder")}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.card}
            onPress={() => router.push("/screen/classReminder")}
          >
            <Ionicons name="book-outline" size={22} color="#000" />
            <Text style={styles.cardText}>{t("daily_learning_reminder")}</Text>
          </TouchableOpacity>
        </View>
      ) : (
        /* My Reminders */
        <View style={styles.myRemindersContainer}>
          {allReminders.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="notifications-off-outline" size={40} color="#777" />
              <Text style={styles.emptyText}>No reminders set</Text>
            </View>
          ) : (
            allReminders.map((item) => {
              const firstLine = item.days.slice(0, 4).join(", ");
              const secondLine =
                item.days.length > 4 ? item.days.slice(4).join(", ") : null;

              return (
                <Swipeable
                  key={item._id}
                  renderRightActions={() => renderRightActions(item._id)}
                >
                  <View style={styles.myCard}>
                    <View style={styles.myCardLeft}>
                      <Text style={styles.myCardTitle}>{item.title}</Text>

                      <View style={styles.timeRow}>
                        <Ionicons name="time-outline" size={16} color="#555" />
                        <Text style={styles.myCardSub}>{item.time}</Text>
                      </View>

                      <View style={styles.daysContainer}>
                        <Text style={styles.myCardDays}>{firstLine}</Text>
                        {secondLine && (
                          <Text style={styles.myCardDays}>{secondLine}</Text>
                        )}
                      </View>
                    </View>

                    <CustomToggle
                      isEnabled={enabledStates[item._id] || false}
                      onToggle={(val) => handleToggle(item._id, val)}
                    />
                  </View>
                </Swipeable>
              );
            })
          )}
        </View>
      )}
    </GradientBackground>
  );
}

const CustomToggle = ({
  isEnabled,
  onToggle,
}: {
  isEnabled: boolean;
  onToggle: (value: boolean) => void;
}) => {
  const offset = new Animated.Value(isEnabled ? 22 : 2);

  const handleToggle = () => {
    Animated.timing(offset, {
      toValue: isEnabled ? 2 : 22,
      duration: 200,
      easing: Easing.out(Easing.circle),
      useNativeDriver: false,
    }).start();

    onToggle(!isEnabled);
  };

  return (
    <TouchableOpacity
      activeOpacity={1}
      onPress={handleToggle}
      style={[
        styles.toggleContainer,
        { backgroundColor: isEnabled ? "#34C759" : "#E5E5EA" },
      ]}
    >
      <Animated.View style={[styles.toggleThumb, { left: offset }]} />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 20 },

  errorText: {
    flex: 1,
    textAlign: "center",
    fontSize: 16,
    color: "#C8031E",
    marginTop: 40,
  },

  tabContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 25,
    gap: 10,
  },

  tabButton: {
    paddingVertical: 8,
    paddingHorizontal: 30,
    backgroundColor: "#fff",
    borderRadius: 8,
  },

  activeTab: { backgroundColor: "#f2b705" },

  tabText: { fontSize: 14, color: "#000", fontWeight: "500" },

  activeTabText: { color: "#fff" },

  cardContainer: { marginTop: 20, alignItems: "center", gap: 15 },

  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    width: "99%",
    padding: 25,
    borderRadius: 10,
    elevation: 3,
  },

  cardText: { fontSize: 18, fontWeight: "500", marginLeft: 10, color: "#000" },

  myRemindersContainer: { marginTop: 20, gap: 15, alignItems: "center" },

  myCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#fff",
    width: "99%",
    padding: 15,
    borderRadius: 10,
    elevation: 3,
  },

  myCardLeft: { flexDirection: "column", gap: 3 },

  myCardTitle: { fontSize: 18, fontWeight: "500", color: "#000" },

  myCardSub: { fontSize: 13, fontWeight: "400", color: "#555", marginLeft: 5 },

  timeRow: { flexDirection: "row", alignItems: "center" },

  daysContainer: { marginTop: 2 },

  myCardDays: { fontSize: 13, color: "#777" },

  emptyContainer: {
    justifyContent: "center",
    alignItems: "center",
    marginTop: 80,
  },

  emptyText: {
    marginTop: 10,
    fontSize: 16,
    color: "#777",
    fontWeight: "500",
  },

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

  deleteButton: {
    backgroundColor: "#FF3B30",
    justifyContent: "center",
    alignItems: "center",
    width: 70,
    borderRadius: 10,
    marginVertical: 5,
  },
});