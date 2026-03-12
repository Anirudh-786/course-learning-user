import React, { useState, useMemo } from "react";
import {
  Text,
  StyleSheet,
  View,
  TextInput,
  TouchableOpacity,
  Image,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import GradientBackground from "@/components/GradientBackground";
import PlaceHeader from "@/components/modals/placeHeader";
import { useGetAllCategoriesQuery } from "@/components/ApiServices/apiService";
import { router } from "expo-router";
import { useTranslation } from "react-i18next"; // ✅ Added for multilingual support

export default function ExamScreen() {
  const { t } = useTranslation(); // ✅ translation hook
  const { data, isLoading, isError } = useGetAllCategoriesQuery();
  const [searchQuery, setSearchQuery] = useState("");

  // ✅ Filter categories based on search query
  const filteredCategories = useMemo(() => {
    if (!data?.data) return [];
    return data.data.filter((category) =>
      category.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [data, searchQuery]);

  return (
    <GradientBackground style={styles.container}>
      {/* Header */}
      <PlaceHeader
        title={t("exam")} // ✅ use translated title
        iconColor="#EBEFF2"
        titleColor="#EBEFF2"
      />

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={18} color="#888" style={{ marginRight: 8 }} />
        <TextInput
          placeholder={t("search_placeholder")}
          placeholderTextColor="#888"
          style={styles.searchInput}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        <Ionicons name="mic" size={16} color="#000" />
      </View>

      {/* Category Section */}
      <Text style={styles.sectionTitle}>{t("category")}</Text>

      {isLoading ? (
        <ActivityIndicator size="large" color="#fff" style={{ marginTop: 40 }} />
      ) : isError ? (
        <Text style={styles.errorText}>{t("loading_error")}</Text>
      ) : filteredCategories.length === 0 ? (
        <Text style={styles.errorText}>{t("no_categories")}</Text>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} style={{ marginTop: 10 }}>
          {filteredCategories.map((category) => (
            <TouchableOpacity
              key={category._id}
              style={styles.card}
              activeOpacity={0.8}
              onPress={() =>
                router.push({
                  pathname: "/(screens)/screen/examCategories",
                  params: { title: category.name, id: category._id },
                })
              }
            >
              <Image source={{ uri: category.image }} style={styles.cardImage} />
              <View style={styles.textContainer}>
                <Text style={styles.cardTitle}>{category.name}</Text>
              </View>
            </TouchableOpacity>
          ))}
          <View style={{ height: 30 }} />
        </ScrollView>
      )}
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 10,
    paddingHorizontal: 12,
    marginTop: 20,
    height: 45,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: "Inter-Regular",
    color: "#000",
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: "Inter-SemiBold",
    color: "#fff",
    marginTop: 25,
    marginBottom: 8,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F3F6FA",
    borderRadius: 12,
    padding: 10,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  cardImage: {
    width: 80,
    height: 60,
    borderRadius: 8,
    resizeMode: "cover",
  },
  textContainer: {
    marginLeft: 12,
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontFamily: "Inter-SemiBold",
    color: "#000",
  },
  errorText: {
    color: "#fff",
    fontFamily: "Inter-Regular",
    marginTop: 30,
    textAlign: "center",
  },
});
