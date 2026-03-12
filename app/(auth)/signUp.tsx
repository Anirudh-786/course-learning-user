import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  Dimensions,
  ScrollView,
  Alert,
  ActivityIndicator,
} from "react-native";
import { Images } from "@/constants/images";
import GradientBackground from "@/components/GradientBackground";
import BannerSlider from "@/components/BannerSlider";
import { router } from "expo-router";

const { width } = Dimensions.get("window");

export default function SignUpScreen() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const banners = [
    require("@/assets/images/banner_1.png"),
    require("@/assets/images/banner_2.png"),
    require("@/assets/images/banner_3.png"),
  ];

  const handleRegister = async () => {
    if (!name.trim()) {
      Alert.alert("Please enter your name");
      return;
    }

    if (phone.length !== 10) {
      Alert.alert("Please enter a valid 10-digit phone number");
      return;
    }

    try {
      setIsLoading(true);

      const response = await fetch(
        "https://course-learning-backend.onrender.com/api/customer",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: name.trim(),
            mobile: phone,
          }),
        }
      );

      const data = await response.json();

      if (response.status === 201 && data.success) {
        Alert.alert("Success", data.message, [
          {
            text: "OK",
            onPress: () =>
              router.push({
                pathname: "/signIn",
                params: { mobile: phone },
              }),
          },
        ]);
      } else {
        Alert.alert("Error", data.message || "Something went wrong");
      }
    } catch (error) {
      Alert.alert("Error", "Unable to register. Please try again later.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <GradientBackground style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title}>Let’s Get started</Text>

        {/* Name Input */}
        <View style={styles.inputContainer}>
          <Image source={Images.name} style={styles.leftIcon} />
          <TextInput
            style={styles.input}
            placeholder="Name"
            placeholderTextColor="#eee"
            value={name}
            onChangeText={setName}
          />
        </View>

        {/* Phone Input */}
        <View style={styles.inputContainer}>
          <Image source={Images.phone} style={styles.leftIcon} />
          <TextInput
            style={styles.input}
            placeholder="Phone Number"
            placeholderTextColor="#eee"
            keyboardType="phone-pad"
            value={phone}
            onChangeText={setPhone}
            maxLength={10}
          />
        </View>

        {/* Register Button */}
        <TouchableOpacity
          style={[styles.registerBtn, isLoading && styles.disabledBtn]}
          onPress={handleRegister}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#000" />
          ) : (
            <Text style={styles.registerBtnText}>Register</Text>
          )}
        </TouchableOpacity>

        {/* OR Section */}
        <View style={styles.orContainer}>
          <View style={styles.line} />
          <Text style={styles.orText}>Or sign up with</Text>
          <View style={styles.line} />
        </View>

        <TouchableOpacity style={styles.googleBtn}>
          <Image source={Images.google} style={styles.googleIcon} />
        </TouchableOpacity>

        {/* Sign In */}
        <View style={styles.signInContainer}>
          <Text style={styles.noAccountText}>Already have an account? </Text>
          <TouchableOpacity onPress={() => router.push("/signIn")}>
            <Text style={styles.signInText}>Sign in</Text>
          </TouchableOpacity>
        </View>

        {/* Banner */}
        <View style={{ marginTop: 20 }}>
          <BannerSlider data={banners} />
        </View>
      </ScrollView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  scrollContent: {
    paddingTop: 100,
    paddingBottom: 40,
    alignItems: "center",
  },

  title: {
    fontSize: 24,
    color: "#fff",
    fontFamily: "Inter-SemiBold",
    marginBottom: 40,
  },

  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    width: "90%",
    height: 50,
    backgroundColor: "#D6004D",
    borderRadius: 8,
    marginBottom: 15,
    paddingHorizontal: 15,
  },

  leftIcon: {
    width: 22,
    height: 22,
    marginRight: 10,
  },

  input: {
    flex: 1,
    fontSize: 16,
    color: "#fff",
  },

  registerBtn: {
    width: "90%",
    height: 48,
    backgroundColor: "#79F283",
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    marginVertical: 25,
  },

  disabledBtn: {
    backgroundColor: "#A0A0A0",
  },

  registerBtnText: {
    fontSize: 16,
    fontFamily: "Inter-Medium",
    color: "#000",
  },

  orContainer: {
    flexDirection: "row",
    alignItems: "center",
    width: width - 60,
    marginBottom: 25,
  },

  line: {
    flex: 1,
    height: 1,
    backgroundColor: "#eee",
  },

  orText: {
    marginHorizontal: 10,
    color: "#eee",
    fontSize: 14,
  },

  googleBtn: {
    width: 56,
    height: 56,
    borderRadius: 30,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 30,
  },

  googleIcon: {
    width: 40,
    height: 40,
  },

  signInContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: 30,
  },

  noAccountText: {
    color: "#eee",
    fontSize: 16,
  },

  signInText: {
    color: "#79F283",
    fontSize: 16,
  },
});