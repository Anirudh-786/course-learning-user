import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Image,
  Platform,
  Pressable,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import DateTimePicker from "@react-native-community/datetimepicker";
import GradientBackground from "@/components/GradientBackground";
import PlaceHeader from "@/components/modals/placeHeader";
import { useSelector } from "react-redux";
import { RootState } from "@/components/ApiServices/store";
import {
  useGetProfileQuery,
  useUpdateProfileMutation,
} from "@/components/ApiServices/apiService";
import { useTranslation } from "react-i18next"; // ✅ Added for multilingual support

export default function EditProfileScreen() {
  const { t } = useTranslation(); // ✅ initialize i18n
  const token = useSelector((state: RootState) => state.auth.token);
  const userId = useSelector((state: RootState) => state.auth.user?._id);

  const { data, isLoading, error } = useGetProfileQuery(userId || "", {
    skip: !userId,
  });

  const [updateProfile] = useUpdateProfileMutation();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [gender, setGender] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [dob, setDob] = useState("");
  const [address, setAddress] = useState("");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    if (data?.success && data.data) {
      const user = data.data;
      setFullName(user.name || "");
      setEmail(user.email || "");
      setPhone(user.mobile || "");
      setDob(user.dob ? new Date(user.dob).toLocaleDateString("en-GB") : "");
      setGender((user.gender || "").toLowerCase());
      setAddress(user.address || "");
      setImage(user.picture || null);
    }
  }, [data]);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(t("permission_denied"), t("permission_message"));
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const handleDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(Platform.OS === "ios");
    if (selectedDate) {
      const formattedDate = selectedDate.toLocaleDateString("en-GB");
      setDob(formattedDate);
    }
  };

  const handleSave = async () => {
    if (!fullName.trim() || !phone.trim() || !dob.trim() || !gender.trim() || !address.trim()) {
      Alert.alert(t("validation_error"), t("fill_all_fields"));
      return;
    }

    const capitalizedGender = gender.charAt(0).toUpperCase() + gender.slice(1);
    const pictureUri = image && !image.startsWith("http") ? image : undefined;

    const payload = {
      id: userId,
      name: fullName.trim(),
      email: email.trim(),
      mobile: phone.trim(),
      address: address.trim(),
      appLanguage: "ENGLISH",
      gender: capitalizedGender,
      dob: dob.trim(),
      picture: pictureUri,
    };

    setIsUpdating(true);
    try {
      await updateProfile(payload).unwrap();
      Alert.alert(t("success"), t("profile_updated"));
    } catch (err) {
      console.error("Update error:", err);
      Alert.alert(t("error"), t("update_failed"));
    } finally {
      setIsUpdating(false);
    }
  };

  if (isLoading) {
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

  return (
    <GradientBackground style={styles.container}>
      <PlaceHeader title={t("manage_profile")} iconColor="#EBEFF2" titleColor="#EBEFF2" />

      <View style={styles.content}>
        {/* Profile Image Picker */}
        <Pressable style={styles.profileContainer} onPress={pickImage}>
          <Image
            source={{
              uri: image || "https://cdn-icons-png.flaticon.com/512/149/149071.png",
            }}
            style={styles.profileImage}
          />
          <View style={styles.editBadge}>
            <Ionicons name="camera" size={16} color="#fff" />
          </View>
        </Pressable>

        {/* Full Name */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>
            {t("full_name")} <Text style={styles.required}>*</Text>
          </Text>
          <TextInput
            value={fullName}
            onChangeText={setFullName}
            placeholder={t("enter_full_name")}
            style={styles.input}
            placeholderTextColor="#9CA3AF"
          />
        </View>

        {/* Email */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>{t("email_id")}</Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="example@gmail.com"
            style={styles.input}
            keyboardType="email-address"
            placeholderTextColor="#9CA3AF"
          />
        </View>

        {/* Phone Number */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>
            {t("phone_number")} <Text style={styles.required}>*</Text>
          </Text>
          <TextInput
            value={phone}
            onChangeText={setPhone}
            placeholder={t("enter_phone_number")}
            style={styles.input}
            keyboardType="phone-pad"
            placeholderTextColor="#9CA3AF"
          />
        </View>

        {/* Date of Birth */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>
            {t("dob")} <Text style={styles.required}>*</Text>
          </Text>
          <Pressable
            style={styles.dateInputContainer}
            onPress={() => setShowDatePicker(true)}
          >
            <TextInput
              value={dob}
              editable={false}
              placeholder="DD/MM/YYYY"
              style={styles.dateInput}
              placeholderTextColor="#9CA3AF"
            />
            <Ionicons name="calendar-outline" size={20} color="#242424" />
          </Pressable>
          {showDatePicker && (
            <DateTimePicker
              value={dob ? new Date(dob.split("/").reverse().join("-")) : new Date()}
              mode="date"
              display="default"
              onChange={handleDateChange}
            />
          )}
        </View>

        {/* Gender */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>
            {t("gender")} <Text style={styles.required}>*</Text>
          </Text>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={gender}
              onValueChange={(itemValue) => setGender(itemValue)}
              style={styles.picker}
            >
              <Picker.Item label={t("select_gender")} value="" />
              <Picker.Item label={t("male")} value="male" />
              <Picker.Item label={t("female")} value="female" />
              <Picker.Item label={t("other")} value="other" />
            </Picker>
          </View>
        </View>

        {/* Address */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>
            {t("address")} <Text style={styles.required}>*</Text>
          </Text>
          <TextInput
            value={address}
            onChangeText={setAddress}
            placeholder={t("enter_address")}
            style={styles.input}
            placeholderTextColor="#9CA3AF"
          />
        </View>

        {/* Save Button */}
        <TouchableOpacity
          style={styles.saveButton}
          onPress={handleSave}
          disabled={isUpdating}
        >
          {isUpdating ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={styles.saveButtonText}>{t("save")}</Text>
          )}
        </TouchableOpacity>
      </View>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 24 },
  content: { alignItems: "center", marginTop: 30 },
  profileContainer: { marginBottom: 20, position: "relative" },
  profileImage: { width: 80, height: 80, borderRadius: 40, backgroundColor: "#D1D5DB" },
  editBadge: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: "#32E875",
    borderRadius: 12,
    padding: 4,
    borderWidth: 2,
    borderColor: "#fff",
  },
  inputGroup: { width: "100%", marginBottom: 16 },
  label: { color: "#fff", fontSize: 13, marginBottom: 6, fontFamily: "Inter-Regular" },
  required: { color: "red" },
  input: {
    backgroundColor: "#F3F4F6",
    borderRadius: 8,
    paddingHorizontal: 16,
    height: 40,
    fontSize: 13,
    fontFamily: "Inter-Regular",
    color: "#000",
  },
  dateInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F3F4F6",
    borderRadius: 8,
    paddingHorizontal: 16,
    height: 40,
  },
  dateInput: { flex: 1, fontSize: 13, fontFamily: "Inter-Regular", color: "#000" },
  pickerContainer: { backgroundColor: "#F3F4F6", borderRadius: 8 },
  picker: { color: "#000" },
  saveButton: {
    backgroundColor: "#32E875",
    borderRadius: 30,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 10,
    width: "100%",
  },
  saveButtonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
  errorText: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    fontSize: 16,
    color: "#C8031E",
    textAlign: "center",
  },
});
