/* eslint-disable import/first */
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ScrollView,
} from "react-native";
import { Images } from "@/constants/images";
import VerifyOtpModal from "@/components/verifyOtpModal";
import GradientBackground from "@/components/GradientBackground";
import { router, useLocalSearchParams } from "expo-router";
import {
  useSendOtpMutation,
  useVerifyOtpMutation,
} from "@/components/ApiServices/apiService";
import { setLoginResponse } from "@/components/ApiServices/authSlice";
import { useDispatch } from "react-redux";

const { width } = Dimensions.get("window");

export default function SignInScreen() {
  const dispatch = useDispatch();
  const params = useLocalSearchParams();
  const [mobile, setMobile] = useState(params.mobile || "");
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [generatedOtp, setGeneratedOtp] = useState("");

  const [sendOtpMutation] = useSendOtpMutation();
  const [verifyOtpMutation] = useVerifyOtpMutation();

  const handleSendOtp = async () => {
    if (mobile.length !== 10) {
      Alert.alert("Please enter a valid 10-digit phone number");
      return;
    }

    setIsLoading(true);

    try {
      const response = await sendOtpMutation({ mobile }).unwrap();

      if (response.success) {
        setGeneratedOtp(response.otp); // store OTP
        setShowOtpModal(true); // open modal
      } else {
        Alert.alert("Error", response.message || "Failed to send OTP");
      }
    } catch (error: any) {
      const message =
        error?.data?.message ||
        error?.error ||
        "Something went wrong while sending OTP";
      Alert.alert("Error", message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReSendOtp = async () => {
    try {
      const response = await sendOtpMutation({ mobile }).unwrap();

      if (response.success) {
        setGeneratedOtp(response.otp);
      } else {
        Alert.alert("Error", response.message || "Failed to resend OTP");
      }
    } catch (error: any) {
      const message =
        error?.data?.message ||
        error?.error ||
        "Something went wrong while resending OTP";
      Alert.alert("Error", message);
    }
  };

  const handleVerifyOtp = async (otp: string) => {
    if (!otp || otp.length !== 6) {
      Alert.alert("Error", "Please enter a valid 6-digit OTP");
      return;
    }

    try {
      const response = await verifyOtpMutation({ mobile, otp }).unwrap();

      if (response.success) {
        const token = response?.token;
        const user = response?.customer;

        setShowOtpModal(false);
        if (!user) {
          Alert.alert("⚠️ Warning", "User data missing from response");
        }
        console.log("Login successful. Token:", token, "User:", user);
        if (token) {
          dispatch(
            setLoginResponse({
              token,
              user: user || null,
            }),
          );
          router.push("/selectLanguage");
        } else {
          Alert.alert("Error", "Login token missing.");
        }
      } else {
        Alert.alert("Error", response.message || "Verification failed");
      }
    } catch (error: any) {
      const message =
        error?.data?.message ||
        error?.error ||
        "Invalid OTP. Please try again.";
      Alert.alert("Error", message);
    }
  };

  return (
    <GradientBackground style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1, width: "100%" }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={{ alignItems: "center", flex: 1 }}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.title}>Sign In</Text>
          <Text style={styles.subtitle}>
            Hi! Welcome back, you've been missed
          </Text>

          <Text style={styles.label}>Mobile Number</Text>

          <TextInput
            style={styles.input}
            keyboardType="phone-pad"
            placeholder="Enter Mobile Number"
            placeholderTextColor="#eee"
            value={mobile}
            onChangeText={setMobile}
            maxLength={10}
            editable={!isLoading}
          />

          <TouchableOpacity
            style={[styles.signInBtn, isLoading && styles.disabledBtn]}
            onPress={handleSendOtp}
            disabled={isLoading}
          >
            <Text style={styles.signInBtnText}>
              {isLoading ? "Sending OTP..." : "Sign In"}
            </Text>
          </TouchableOpacity>

          <View style={styles.orContainer}>
            <View style={styles.line} />
            <Text style={styles.orText}>Or sign in with</Text>
            <View style={styles.line} />
          </View>

          <TouchableOpacity style={styles.googleBtn}>
            <Image
              source={Images.google}
              style={styles.googleIcon}
              resizeMode="contain"
            />
          </TouchableOpacity>

          <View style={styles.signUpContainer}>
            <Text style={styles.noAccountText}>Don't have an account? </Text>
            <TouchableOpacity onPress={() => router.push("/signUp")}>
              <Text style={styles.signUpText}>Sign Up</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <VerifyOtpModal
        visible={showOtpModal}
        onCancel={() => setShowOtpModal(false)}
        onVerify={handleVerifyOtp}
        onResend={handleReSendOtp}
        mobileNumber={mobile}
        generatedOtp={generatedOtp}
      />
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 50 },
  title: { fontSize: 24, color: "#fff", marginBottom: 5 },
  subtitle: { fontSize: 14, color: "#eee", marginBottom: 30 },
  label: {
    fontSize: 16,
    color: "#fff",
    marginBottom: 8,
    width: "100%",
    paddingLeft: 20,
  },
  input: {
    width: "90%",
    height: 48,
    backgroundColor: "#C80C1E",
    borderRadius: 8,
    paddingHorizontal: 15,
    color: "#fff",
    marginBottom: 35,
  },
  signInBtn: {
    width: "90%",
    height: 48,
    backgroundColor: "#79F283",
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 35,
  },
  disabledBtn: { backgroundColor: "#ccc" },
  signInBtnText: { color: "#000", fontSize: 16 },
  orContainer: {
    flexDirection: "row",
    alignItems: "center",
    width: width - 60,
    marginBottom: 25,
  },
  line: { flex: 1, height: 1, backgroundColor: "#eee" },
  orText: { marginHorizontal: 10, color: "#eee" },
  googleBtn: {
    width: 50,
    height: 50,
    borderRadius: 30,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  googleIcon: { width: 50, height: 50 },
  signUpContainer: { flexDirection: "row", justifyContent: "center" },
  noAccountText: { color: "#eee", fontSize: 16 },
  signUpText: { color: "#79F283", fontSize: 16, fontWeight: "bold" },
});
