import React, { useRef, useState, useEffect } from "react";
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
  TouchableWithoutFeedback,
  Keyboard,
} from "react-native";
import { moderateScale } from "react-native-size-matters";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface VerifyOtpModalProps {
  visible: boolean;
  onCancel: () => void;
  onResend: () => void;
  onVerify: (otp: string) => void;
  mobileNumber: string;
  generatedOtp: string;
}

const { width } = Dimensions.get("window");

const VerifyOtpModal: React.FC<VerifyOtpModalProps> = ({
  visible,
  onCancel,
  onVerify,
  onResend,
  mobileNumber,
  generatedOtp,
}) => {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [timer, setTimer] = useState(60);
  const inputs = useRef<Array<TextInput | null>>([]);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    let interval: any;

    if (visible) {
      setOtp(["", "", "", "", "", ""]);
      setTimer(60);

      interval = setInterval(() => {
        setTimer((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [visible]);

  const handleResend = () => {
    if (timer === 0) {
      onResend();
      setTimer(60);
    }
  };

  // 🔥 Handle typing
  const handleChange = (text: string, index: number) => {
    if (!/^\d?$/.test(text)) return;

    const newOtp = [...otp];
    newOtp[index] = text;
    setOtp(newOtp);

    if (text && index < 5) {
      inputs.current[index + 1]?.focus();
    }
  };

  // 🔥 Handle Backspace properly
  const handleKeyPress = (
    e: any,
    index: number
  ) => {
    if (e.nativeEvent.key === "Backspace") {
      const newOtp = [...otp];

      // If current input has value → clear it
      if (otp[index] !== "") {
        newOtp[index] = "";
        setOtp(newOtp);
        return;
      }

      // If current input is empty → move to previous and clear it
      if (index > 0) {
        inputs.current[index - 1]?.focus();
        newOtp[index - 1] = "";
        setOtp(newOtp);
      }
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={[styles.overlay, { marginBottom: insets.bottom }]}>
          <KeyboardAvoidingView
            style={{ flex: 1, justifyContent: "flex-end" }}
            behavior={Platform.OS === "ios" ? "padding" : "height"}
          >
            <View style={styles.bottomSheet}>
              <Text style={styles.title}>Verify Code</Text>

              <Text style={styles.subtitle}>
                Code sent to{" "}
                <Text style={styles.boldText}>+91-{mobileNumber}</Text>
              </Text>

              {/* 🔥 OTP visible here */}
              <Text style={{ marginBottom: 10, color: "green" }}>
                OTP: {generatedOtp}
              </Text>

              <View style={styles.otpContainer}>
                {otp.map((value, index) => (
                  <TextInput
                    key={index}
                    ref={(ref) => (inputs.current[index] = ref)}
                    style={styles.otpInput}
                    maxLength={1}
                    keyboardType="number-pad"
                    value={value}
                    onChangeText={(text) => handleChange(text, index)}
                    onKeyPress={(e) => handleKeyPress(e, index)}
                  />
                ))}
              </View>

              <Text style={styles.resendText}>
                {timer > 0
                  ? `Resend OTP in ${timer}s`
                  : "Didn’t receive the code?"}
                {timer === 0 && (
                  <Text onPress={handleResend} style={styles.resendLink}>
                    {" "}
                    Resend
                  </Text>
                )}
              </Text>

              <View style={styles.buttonRow}>
                <TouchableOpacity style={styles.cancelBtn} onPress={onCancel}>
                  <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.verifyBtn}
                  onPress={() => onVerify(otp.join(""))}
                >
                  <Text style={styles.verifyText}>Verify</Text>
                </TouchableOpacity>
              </View>
            </View>
          </KeyboardAvoidingView>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)" },
  bottomSheet: {
    backgroundColor: "#fff",
    borderTopLeftRadius: moderateScale(25),
    borderTopRightRadius: moderateScale(25),
    paddingVertical: moderateScale(35),
    paddingHorizontal: moderateScale(24),
    alignItems: "center",
  },
  title: { fontSize: moderateScale(22), marginBottom: 8 },
  subtitle: { textAlign: "center", marginBottom: 20 },
  boldText: { fontWeight: "bold" },
  otpContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    marginBottom: 20,
  },
  otpInput: {
    backgroundColor: "#C8031E",
    color: "#fff",
    textAlign: "center",
    borderRadius: 10,
    width: width * 0.12,
    height: width * 0.12,
    fontSize: moderateScale(18),
  },
  resendText: { marginBottom: 20 },
  resendLink: { color: "#79F283", fontWeight: "bold" },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
  },
  cancelBtn: {
    backgroundColor: "#E53935",
    paddingVertical: 12,
    paddingHorizontal: 35,
    borderRadius: 25,
  },
  verifyBtn: {
    backgroundColor: "#90EE90",
    paddingVertical: 12,
    paddingHorizontal: 35,
    borderRadius: 25,
  },
  cancelText: { color: "#fff" },
  verifyText: { color: "#000" },
});

export default VerifyOtpModal;