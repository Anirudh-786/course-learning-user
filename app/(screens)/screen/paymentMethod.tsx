import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Modal,
  ActivityIndicator,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import GradientBackground from "@/components/GradientBackground";
import PlaceHeader from "@/components/modals/placeHeader";
import { useSelector } from "react-redux";
import { RootState } from "@/components/ApiServices/store";
import { useCreateTransactionMutation } from "@/components/ApiServices/apiService";
import { useTranslation } from "react-i18next"; // ✅ Added for i18n

export default function PaymentMethodScreen() {
  const { t } = useTranslation(); // ✅ Translation hook
  const [selectedMethod, setSelectedMethod] = useState("Googlepay");
  const [modalVisible, setModalVisible] = useState(false);
  const params = useLocalSearchParams();
  const { id, total, discountAmount, couponCode } = params;
  const userId = useSelector((state: RootState) => state.auth.user?._id);

  const [createTransaction, { isLoading }] = useCreateTransactionMutation();

  const handlePayment = async () => {
    try {
      const transactionId = "trx" + Math.random().toString(36).substring(2, 9);

      const payload = {
        studentId: userId,
        courseId: id,
        amount: total,
        transactionId,
        couponApplied: couponCode || null,
        discountAmount: discountAmount || 0,
      };

      const response = await createTransaction(payload).unwrap();

      if (response?.success) {
        setModalVisible(true);

        // Close modal and navigate after delay
        setTimeout(() => {
          setModalVisible(false);
        }, 2000);
      }
    } catch (error) {
      console.error("Payment Error:", error);
    }
  };

  const paymentOptions = [
    {
      id: "Googlepay",
      name: "Google Pay",
      icon: require("@/assets/images/googlepay.png"),
    },
    {
      id: "Phonepe",
      name: "PhonePe",
      icon: require("@/assets/images/phonepe.png"),
    },
    {
      id: "Paytm",
      name: "Paytm",
      icon: require("@/assets/images/paytm.png"),
    },
    {
      id: "NetBanking",
      name: t("net_banking"), // ✅ Translatable
      icon: require("@/assets/images/netbanking.png"),
    },
  ];

  return (
    <GradientBackground style={styles.container}>
      <PlaceHeader title="" iconColor="#EBEFF2" titleColor="#EBEFF2" />
      <Text style={styles.hedingText}>{t("select_payment_option")}</Text>

      {/* UPI Section */}
      <View style={styles.section}>
        <View style={styles.upiRow}>
          <Image
            source={require("@/assets/images/upi.png")}
            style={styles.upiIcon}
          />
          <Text style={styles.upiText}>{t("upi")}</Text>
        </View>

        {/* Payment Options */}
        {paymentOptions.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={styles.optionRow}
            activeOpacity={0.7}
            onPress={() => setSelectedMethod(item.id)}
          >
            <View
              style={[
                styles.radioOuter,
                selectedMethod === item.id && styles.radioOuterSelected,
              ]}
            >
              {selectedMethod === item.id && <View style={styles.radioInner} />}
            </View>
            <Image source={item.icon} style={styles.optionIcon} />
            <Text style={styles.optionText}>{item.name}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Pay Button */}
      <View
        style={{ flex: 1, flexDirection: "column-reverse", marginBottom: 30 }}
      >
        <TouchableOpacity
          style={styles.payButton}
          onPress={handlePayment}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.payText}>
              {t("pay_amount", { amount: total })}
            </Text>
          )}
        </TouchableOpacity>
      </View>

      {/* ✅ Payment Success Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Image
              source={require("@/assets/images/success_icon.png")}
              style={styles.successIcon}
            />
            <Text style={styles.successText}>{t("payment_successful")}</Text>
          </View>
        </View>
      </Modal>
    </GradientBackground>
  );
}

// ✅ Styles (unchanged)
const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
  },
  section: {
    marginTop: 30,
  },
  hedingText: {
    fontSize: 20,
    fontFamily: "Inter-SemiBold",
    color: "#FFFFFF",
  },
  upiRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 30,
  },
  upiIcon: {
    width: 28,
    height: 28,
    resizeMode: "contain",
    marginRight: 10,
  },
  upiText: {
    fontSize: 16,
    fontFamily: "Inter-SemiBold",
    color: "#FFFFFF",
  },
  optionRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 25,
  },
  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: "#00FF75",
    justifyContent: "center",
    alignItems: "center",
  },
  radioOuterSelected: {
    borderColor: "#00FF75",
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#00FF75",
  },
  optionIcon: {
    width: 25,
    height: 25,
    marginHorizontal: 10,
    resizeMode: "contain",
  },
  optionText: {
    fontSize: 15,
    fontFamily: "Inter-Medium",
    color: "#FFFFFF",
  },
  payButton: {
    backgroundColor: "#63FF85",
    borderRadius: 25,
    paddingVertical: 16,
    alignItems: "center",
  },
  payText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontFamily: "Inter-SemiBold",
  },
  modalContainer: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 30,
    alignItems: "center",
  },
  successIcon: {
    width: 80,
    height: 80,
    resizeMode: "contain",
    marginBottom: 15,
  },
  successText: {
    fontSize: 18,
    fontFamily: "Inter-SemiBold",
    color: "#000000",
  },
});
