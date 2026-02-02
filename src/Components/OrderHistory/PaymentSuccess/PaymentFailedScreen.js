import React, { useEffect } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import LottieView from "lottie-react-native";

export default function PaymentFailedScreen({ navigation, route }) {
  const reason = route?.params?.reason || "Payment could not be completed.";

  useEffect(() => {
    navigation.setOptions({
      headerShown: false,
      gestureEnabled: false,
    });
  }, []);

  return (
    <View style={styles.container}>
      <LottieView
        source={require("../../../../assets/wrong.json")}
        autoPlay
        loop={false}
        style={styles.animation}
      />

      <Text style={styles.title}>Payment Failed</Text>
      <Text style={styles.subtitle}>{reason}</Text>

      <TouchableOpacity
        style={styles.primaryBtn}
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.btnText}>Retry Payment</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.secondaryBtn}
        onPress={() =>
        navigation.pop(2)
        }
      >
        <Text style={styles.secondaryText}>Go to Home</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0B1512",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },

  animation: {
    width: 180,
    height: 180,
    marginBottom: 20,
  },

  title: {
    fontSize: 24,
    fontWeight: "800",
    color: "#FFFFFF",
    marginTop: 10,
  },

  subtitle: {
    fontSize: 14,
    color: "#9CA3AF",
    marginTop: 8,
    textAlign: "center",
  },

  primaryBtn: {
    marginTop: 36,
    backgroundColor: "#2ED573",
    paddingHorizontal: 40,
    paddingVertical: 14,
    borderRadius: 16,
  },

  btnText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0B1512",
  },

  secondaryBtn: {
    marginTop: 14,
    paddingHorizontal: 40,
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#374151",
  },

  secondaryText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#E5E7EB",
  },
});
