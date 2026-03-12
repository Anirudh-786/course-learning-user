import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  ActivityIndicator,
} from "react-native";
import GradientBackground from "@/components/GradientBackground";
import PlaceHeader from "@/components/modals/placeHeader";
import { router, useLocalSearchParams } from "expo-router";
import { useGetCouponsByCustomerQuery } from "@/components/ApiServices/apiService";
import { useTranslation } from "react-i18next"; // ✅ Added for multilingual support

export default function PaymentScreen() {
  const { t } = useTranslation(); // ✅ translation hook
  const { id, title, price } = useLocalSearchParams();

  const { data, isLoading, isError } = useGetCouponsByCustomerQuery(id);

  const [selectedCoupon, setSelectedCoupon] = useState<any>(null);

  const originalPrice = Number(price) || 1499;
  const discountAmount = selectedCoupon
    ? (originalPrice * selectedCoupon.discount) / 100
    : 0;

  const finalPrice = useMemo(
    () => originalPrice - discountAmount,
    [discountAmount]
  );

  return (
    <GradientBackground style={styles.container}>
      <PlaceHeader
        title={t("payment")}
        iconColor="#EBEFF2"
        titleColor="#EBEFF2"
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 180 }}
      >
        <Text style={styles.HeaderText}>{title}</Text>

        {/* Coupons Section */}
        <View
          style={{ flexDirection: "row", alignItems: "center", marginTop: 20 }}
        >
          <Image
            source={require("@/assets/images/coupons.png")}
            style={styles.paymentIcon}
            resizeMode="contain"
          />
          <Text style={styles.paymentLabel}>{t("coupons")}</Text>
        </View>

        <View style={styles.couponContainer}>
          {isLoading ? (
            <ActivityIndicator color="#79F283" size="small" />
          ) : isError ? (
            <Text style={{ color: "#EBEFF2", opacity: 0.8 }}>
              {t("failed_to_load_coupons")}
            </Text>
          ) : data?.coupons?.length > 0 ? (
            data.coupons.map((coupon: any, index: number) => (
              <View key={index} style={styles.couponRow}>
                <Text
                  style={[
                    styles.couponCode,
                    {
                      color:
                        selectedCoupon?.code === coupon.code
                          ? "#79F283"
                          : "#EBEFF2",
                    },
                  ]}
                >
                  {coupon.code} ({coupon.discount}% {t("off")})
                </Text>

                {selectedCoupon?.code === coupon.code ? (
                  <Text style={styles.couponSelected}>{t("selected")}</Text>
                ) : (
                  <TouchableOpacity onPress={() => setSelectedCoupon(coupon)}>
                    <Text style={styles.couponApply}>{t("apply")}</Text>
                  </TouchableOpacity>
                )}
              </View>
            ))
          ) : (
            <Text style={{ color: "#EBEFF2", opacity: 0.7 }}>
              {t("no_coupons_available")}
            </Text>
          )}

          <TouchableOpacity style={styles.allCouponsContainer}>
            <Text style={styles.allCoupons}>{t("all_coupons")}</Text>
            <Image
              source={require("../../../assets/images/downArrow.png")}
              style={styles.allCouponsIcon}
              resizeMode="contain"
            />
          </TouchableOpacity>
        </View>

        {/* Price Details */}
        <View
          style={{ flexDirection: "row", alignItems: "center", marginTop: 20 }}
        >
          <Image
            source={require("@/assets/images/priceDetails.png")}
            style={styles.paymentIcon}
            resizeMode="contain"
          />
          <Text style={styles.paymentLabel}>{t("price_details")}</Text>
        </View>

        <View style={styles.priceContainer}>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>{t("total_mrp")}</Text>
            <Text style={[styles.priceValue, { color: "#EBEFF2" }]}>
              ₹{originalPrice}
            </Text>
          </View>

          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>{t("coupon_discount")}</Text>
            <Text style={[styles.priceValue, { color: "#C8031E" }]}>
              {selectedCoupon ? `-₹${discountAmount.toFixed(2)}` : "₹0"}
            </Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.priceRow}>
            <Text style={styles.totalLabel}>{t("total_amount")}</Text>
            <Text style={styles.totalValue}>₹{finalPrice.toFixed(2)}</Text>
          </View>
        </View>

        {/* Saving Banner */}
        {selectedCoupon && (
          <View style={styles.savingBanner}>
            <Text style={styles.savingText}>
              {t("you_are_saving", {
                amount: discountAmount.toFixed(2),
                percent: selectedCoupon.discount,
              })}
            </Text>
          </View>
        )}
      </ScrollView>

      {/* ✅ Fixed Bottom Section */}
      <View style={styles.bottomContainer}>
        <View style={styles.paymentContainer}>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Image
              source={require("@/assets/images/payment1.png")}
              style={styles.paymentIcon}
              resizeMode="contain"
            />
            <Text style={styles.paymentLabel}>{t("choose_payment_method")}</Text>
          </View>
          <TouchableOpacity>
            <Text style={styles.paymentSelect}>{t("select")}</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.continueButton}
          onPress={() =>
            router.push({
              pathname: "/(screens)/screen/paymentMethod",
              params: {
                id,
                total: finalPrice.toFixed(2),
                discountAmount: discountAmount.toFixed(2),
                couponCode: selectedCoupon?.code || "",
              },
            })
          }
        >
          <Text style={styles.continueText}>{t("continue")}</Text>
        </TouchableOpacity>
      </View>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
  },
  HeaderText: {
    fontFamily: "Inter-Bold",
    fontSize: 20,
    color: "#EBEFF2",
    marginTop: 20,
  },
  couponContainer: {
    marginTop: 10,
    backgroundColor: "rgba(255,255,255,0.05)",
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 15,
  },
  paymentIcon: {
    width: 22,
    height: 22,
    marginRight: 8,
  },
  couponRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  couponCode: {
    fontFamily: "Inter-Medium",
    fontSize: 15,
    color: "#EBEFF2",
  },
  couponSelected: {
    fontFamily: "Inter-Medium",
    fontSize: 14,
    color: "#79F283",
  },
  couponApply: {
    fontFamily: "Inter-Medium",
    fontSize: 14,
    color: "#EBEFF2",
    opacity: 0.8,
  },
  allCouponsContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
    marginTop: 6,
  },
  allCouponsIcon: {
    width: 16,
    height: 16,
    marginLeft: 5,
  },
  allCoupons: {
    color: "#79F283",
    fontFamily: "Inter-Medium",
    fontSize: 13,
    marginTop: 4,
  },
  priceContainer: {
    backgroundColor: "rgba(255,255,255,0.05)",
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 15,
    marginTop: 10,
  },
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  priceLabel: {
    color: "#EBEFF2",
    fontFamily: "Inter-Regular",
    fontSize: 14,
  },
  priceValue: {
    fontFamily: "Inter-SemiBold",
    fontSize: 14,
  },
  divider: {
    height: 1,
    backgroundColor: "#ffffff",
    marginVertical: 6,
  },
  totalLabel: {
    fontFamily: "Inter-SemiBold",
    fontSize: 18,
    color: "#EBEFF2",
  },
  totalValue: {
    fontFamily: "Inter-Bold",
    fontSize: 15,
    color: "#79F283",
  },
  savingBanner: {
    backgroundColor: "#79F283",
    borderRadius: 15,
    paddingVertical: 10,
    marginTop: 15,
    alignItems: "center",
  },
  savingText: {
    fontFamily: "Inter-SemiBold",
    fontSize: 14,
    color: "#000",
  },
  bottomContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(255,255,255,0.05)",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    paddingTop: 15,
    paddingBottom: 25,
  },
  paymentContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  paymentLabel: {
    color: "#EBEFF2",
    fontFamily: "Inter-Medium",
    fontSize: 15,
  },
  paymentSelect: {
    color: "#EBEFF2",
    fontFamily: "Inter-Medium",
    fontSize: 15,
    opacity: 0.9,
  },
  continueButton: {
    backgroundColor: "#79F283",
    borderRadius: 30,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 12,
  },
  continueText: {
    color: "#000",
    fontFamily: "Inter-SemiBold",
    fontSize: 16,
  },
});
