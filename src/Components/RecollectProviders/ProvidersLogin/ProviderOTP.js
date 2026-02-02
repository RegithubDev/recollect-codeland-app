import React, { useRef, useState, useContext } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  Image,
  Platform,ScrollView,
  Alert
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { AuthContext } from "../../../context/AuthContext";
import { providerVerifyOtpApi } from "../../../services/Providerauth/auth";
import { getFcmTokenSafely } from "../../../utils/fcm";
import DeviceInfo from "react-native-device-info";

export default function VerifyOtpScreen({ route,navigation }) {
  const { username,password  } = route.params; // +91XXXXXXXXXX
  const { login } = useContext(AuthContext);
const [loading, setLoading] = useState(false);

  const [otp, setOtp] = useState(["", "", "", ""]);
  const inputs = useRef([]);

  const handleOtpChange = (text, index) => {
    const cleaned = text.replace(/[^0-9]/g, "");
    const newOtp = [...otp];
    newOtp[index] = cleaned;
    setOtp(newOtp);

    if (cleaned && index < 3) {
      inputs.current[index + 1].focus();
    }
  };

const handleVerifyOtp = async () => {
  const code = otp.join("");

  if (code.length !== 4) {
    Alert.alert("Invalid OTP", "Please enter 4 digit OTP");
    return;
  }

  if (loading) return;

  try {
    setLoading(true);

    const fcmToken = await getFcmTokenSafely();
    const deviceId = await DeviceInfo.getUniqueId();
    const platform = Platform.OS;

    const payload = {
      username,
      password,
      otp: code,
      fcm: {
        fcmToken,
        deviceId,
        platform,
      },
    };

    const result = await providerVerifyOtpApi(payload);
    console.log("verifyprovider",result);

    const data = result?.data;
console.log("verifyotp",data);

    await AsyncStorage.multiSet([
      ["providerToken", data.token],
      ["providerName", data.fullName || ""],
      ["providerEmail", data.email || ""],
      ["providerMobile", data.phoneNumber || ""],
    ]);

    await login(data.token, "provider");
  } catch (err) {
    Alert.alert(
      "OTP Failed",
      err?.response?.data?.error || "Invalid or expired OTP"
    );
  } finally {
    setLoading(false);
  }
};



return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        {/* 🔴 HEADER (same as Login) */}
        <View style={styles.header}>
          <Image
            source={require("../../../../assets/Recollect logo.png")}
            style={styles.logo}
          />
        </View>

        {/* ⚪ CARD (same as Login) */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <View style={styles.iconCircle}>
              <Image
                source={require("../../../../assets/providerlog.png")}
                style={styles.searchicon}
              />
            </View>
            <View>
              <Text style={styles.cardTitle}>Verify OTP</Text>
              <Text style={styles.cardSubtitle}>
                Sent to {username}
              </Text>
            </View>
          </View>

          {/* OTP INPUTS */}
          <View style={styles.otpContainer}>
            {otp.map((digit, index) => (
              <TextInput
                key={index}
                ref={(ref) => (inputs.current[index] = ref)}
                value={digit}
                onChangeText={(text) => handleOtpChange(text, index)}
                keyboardType="number-pad"
                maxLength={1}
                style={styles.otpBox}
                autoFocus={index === 0}
              />
            ))}
          </View>

          {/* VERIFY BUTTON */}
          <TouchableOpacity
            style={[styles.signInBtn, loading && { opacity: 0.7 }]}
            onPress={handleVerifyOtp}
            disabled={loading}
          >
            <Text style={styles.signInText}>
              {loading ? "Verifying..." : "Verify OTP"}
            </Text>
          </TouchableOpacity>

          <Text style={styles.supportText}>
            Didn’t receive OTP?{" "}
            <Text style={styles.supportLink}>Resend</Text>
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff6f6",
  },

  /* HEADER */
  header: {
    backgroundColor: "#E5242C",
    paddingTop: 130,
    paddingBottom: 80,
    alignItems: "center",
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
  },

  logo: {
    width: 250,
    height: 60,
    resizeMode: "contain",
    tintColor: "#fff",
  },

  /* CARD */
  card: {
    marginTop: -60,
    marginHorizontal: 20,
    backgroundColor: "#fff",
    borderRadius: 25,
    padding: 20,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 10,
    elevation: 8,
  },

  cardHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 25,
  },

  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 50,
    backgroundColor: "#FDEEEF",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },

  searchicon: {
    width: 28,
    height: 28,
    tintColor: "#E5242C",
  },

  cardTitle: {
    fontSize: 18,
    fontFamily: "Poppins-SemiBold",
    color: "#111827",
  },

  cardSubtitle: {
    color: "#818a96",
    fontSize: 13,
    marginTop: 2,
    fontFamily: "Poppins-Regular",
  },

  /* OTP */
  otpContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 30,
  },

  otpBox: {
    width: 55,
    height: 55,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: "#E5242C",
    textAlign: "center",
    fontSize: 20,
    fontFamily: "Poppins-SemiBold",
    color: "#000",
    backgroundColor: "#fff",
  },

  /* BUTTON */
  signInBtn: {
    backgroundColor: "#E5242C",
    paddingVertical: 14,
    borderRadius: 18,
    alignItems: "center",
    marginTop: 10,
  },

  signInText: {
    color: "#fff",
    fontSize: 16,
    fontFamily: "Poppins-SemiBold",
  },

  /* FOOTER */
  supportText: {
    textAlign: "center",
    marginTop: 20,
    color: "#7b8a9b",
    fontFamily: "Poppins-SemiBold",
  },

  supportLink: {
    color: "#E5242C",
    fontWeight: "600",
  },
});
