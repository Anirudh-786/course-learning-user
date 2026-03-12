import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  StatusBar,
  Dimensions,
} from "react-native";
import { router } from "expo-router";
import { Images } from "@/constants/images";
import GradientBackground from "@/components/GradientBackground";
import BannerSlider from "@/components/BannerSlider";
import { moderateScale, scale, verticalScale } from "react-native-size-matters";

const { width, height } = Dimensions.get("window");

const banners = [
  require("@/assets/images/banner_1.png"),
  require("@/assets/images/banner_2.png"),
  require("@/assets/images/banner_3.png"),
];

export default function SplashScreen() {
  return (
    <GradientBackground style={styles.container}>
      <StatusBar
        barStyle="light-content"
        translucent
        backgroundColor="transparent"
      />
      <Image source={Images.logo} style={styles.logo} resizeMode="contain" />

      <View style={styles.contentContainer}>
        <TouchableOpacity
          style={styles.signUpBtn}
          onPress={() => router.push("/signUp")}
        >
          <Text style={styles.btnText}>Sign Up</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.loginBtn}
          onPress={() => router.push("/signIn")}
        >
          <Text style={styles.btnText}>Login</Text>
        </TouchableOpacity>

        <BannerSlider data={banners} />
      </View>

      <Text style={styles.footer}>© 2025 OCIT All Rights Reserved</Text>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    paddingTop: verticalScale(80),
    paddingBottom: verticalScale(30),
  },
  logo: {
    width: scale(160),
    height: scale(160),
    marginBottom: verticalScale(10),
  },
  contentContainer: {
    flex: 1,
    width: "100%",
    alignItems: "center",
  },
  signUpBtn: {
    borderWidth: 1,
    borderColor: "#fff",
    borderRadius: moderateScale(30),
    paddingVertical: verticalScale(12),
    alignItems: "center",
    marginBottom: verticalScale(14),
    width: "60%",
    marginTop: verticalScale(120),
  },
  loginBtn: {
    borderWidth: 1,
    borderColor: "#fff",
    borderRadius: moderateScale(30),
    paddingVertical: verticalScale(12),
    alignItems: "center",
    width: "60%",
  },
  btnText: {
    color: "#fff",
    fontSize: moderateScale(20),
    fontFamily: "Inter-Bold",
  },
  footer: {
    color: "#fff",
    fontSize: moderateScale(14),
    fontFamily: "Inter-Medium",
    textAlign: "center",
    marginBottom: verticalScale(20),
  },
});
