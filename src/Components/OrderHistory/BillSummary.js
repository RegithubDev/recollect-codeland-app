import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  Alert,
} from "react-native";
import RazorpayCheckout from 'react-native-razorpay';
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";

export default function BillSummaryScreen({ route,navigation }) {
 
const {
  details = {},
order={},
  cartItems = [],
  invoice = {},
} = route.params || {};

   const [payingOrderId, setPayingOrderId] = useState(null);


  const createPayment = async (order) => {
  const token = await AsyncStorage.getItem('tempToken');
  const phone = await AsyncStorage.getItem('phone');
  const customerId = await AsyncStorage.getItem("customerId");
  const email = await AsyncStorage.getItem("email");

  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await axios.post(
      'https://dev.recollect.in/api/payments/create',
      {
     amount: invoice.totalBill,

        // amount: 100,

        currency: 'INR',
        userId: customerId,
        customerId: customerId,
        customerEmail: email,
        customerPhone: phone,
        description: `Payment for ${order.code}`,
        notes: JSON.stringify({
          order_id: order.code,
          product: order.type,
        }),
        orderId: order.code,
        productId: order.type,
      },
      {
        headers,
        timeout: 10000,
      }
  );

  console.log('Create Payment Response', res);
  return res.data;
};

const verifyPaymentAPI = async ({
                                  razorpayPaymentId,
                                  razorpayOrderId,
                                  razorpaySignature,
                                }) => {
  const token = await AsyncStorage.getItem('tempToken');

  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await axios.post(
      'https://dev.recollect.in/api/payments/verify',
      {
        razorpayPaymentId,
        razorpayOrderId,
        razorpaySignature,
      },
      {
        headers,
        timeout: 10000,
      }
  );

  console.log("Verify payment response", res.data);
  return res.data;
};


const handlePay = async (order) => {
  if (payingOrderId === order.id) return;

  try {
    setPayingOrderId(order.id);

    const paymentRes = await createPayment(order);

    const options = {
      // key: 'rzp_test_S0UsA2ZERziOsT',
      //  key: 'rzp_test_S5dX1hl4pno7wd',
     key:'rzp_test_S61BnFZgDLIkc6',
      amount: paymentRes.amount,
      currency: paymentRes.currency,
      name: 'Recollect',
      description: paymentRes.description,
      order_id: paymentRes.razorpayOrderId,
      prefill: {
        email: paymentRes.customerEmail,
        contact: paymentRes.customerPhone,
      },
      notes: {
        transactionId: paymentRes.transactionId,
        orderId: order.code,
      },
    };

    RazorpayCheckout.open(options)
      .then(async (success) => {
        await verifyPaymentAPI({
          razorpayPaymentId: success.razorpay_payment_id,
          razorpayOrderId: success.razorpay_order_id,
          razorpaySignature: success.razorpay_signature,
        });

        navigation.replace("PaymentSuccess");
      })
      .catch((error) => {
        navigation.replace("PaymentFailed", {
          reason: error?.description || "Payment was cancelled.",
        });
      })
      .finally(() => {
        setPayingOrderId(null);
      });

  } catch (err) {
    setPayingOrderId(null);
    navigation.replace("PaymentFailed", {
      reason: "Something went wrong. Please try again.",
    });
  }
};

 const renderItem = ({ item }) => (
  <View style={styles.itemRow}>
    <Text style={styles.itemName}>
      {item.typeName}
      {item.capturedWeight ? ` (${item.capturedWeight} kg)` : ""}
    </Text>
    <Text style={styles.itemPrice}>
      ₹{item.capturedPrice ?? item.totalPrice ?? 0}
    </Text>
  </View>
);


  return (
    <View style={styles.container}>
  <View style={styles.headerRow}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack?.()}
        >
          <Image
            source={require('../../../assets/back.png')}
            style={styles.backIcon}
          />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Invoice</Text>

        <View style={{ width: 36 }} />
      </View>
      {/* ADDRESS */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Pickup Address</Text>
       <Text style={styles.addressText}>
  {details?.residenceDetails || "Address not available"}
</Text>


      </View>
<View style={styles.card}>
  <Text style={styles.sectionTitle}>Order Details</Text>

  <View style={styles.infoRow}>
    <Text style={styles.infoLabel}>Order Type</Text>
    <Text style={styles.infoValue}>
      {details?.type === "scrap" ? "Scrap Collection" : "Bio Waste Collection"}
    </Text>
  </View>

  <View style={styles.infoRow}>
    <Text style={styles.infoLabel}>Order ID</Text>
    <Text style={styles.infoValue}>#{details?.code}</Text>
  </View>

  <View style={styles.infoRow}>
    <Text style={styles.infoLabel}>Status</Text>
    <Text style={styles.infoValue}>{details?.status}</Text>
  </View>
</View>

<View style={styles.card}>
  <Text style={styles.sectionTitle}>Invoice Info</Text>

  <View style={styles.infoRow}>
    <Text style={styles.infoLabel}>Billed On</Text>
    <Text style={styles.infoValue}>
      {invoice?.billedAt
        ? new Date(invoice.billedAt).toDateString()
        : "-"}
    </Text>
  </View>
</View>

      {/* ITEMS */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Pickup Items</Text>

        <FlatList
          data={cartItems}
          keyExtractor={(item) => item.typeId.toString()}
          renderItem={renderItem}
          ItemSeparatorComponent={() => <View style={styles.divider} />}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No items added</Text>
          }
        />
      </View>

      {/* BILL */}
      <View style={styles.card}>
        <View style={styles.billRow}>
          <Text style={styles.totalLabel}>Total Amount</Text>
        <Text style={styles.totalValue}>₹{invoice?.totalBill || 0}</Text>

        </View>
      </View>

      {/* FIXED BOTTOM BAR */}
      <View style={styles.bottomBar}>
        <View>
          <Text style={styles.payLabel}>Payable Amount</Text>
         <Text style={styles.bottomAmount}>₹{invoice?.totalBill || 0}</Text>

        </View>

        {/* <TouchableOpacity
          style={styles.payBtn}
          activeOpacity={0.8}
          onPress={() => alert("Proceed to Pay")}
        >
          <Text style={styles.payText}>Proceed to Pay</Text>
        </TouchableOpacity> */}

         <TouchableOpacity
  style={[
    styles.payBtn,
    payingOrderId === order.id && styles.payButtonDisabled,
  ]}
  activeOpacity={0.8}
  disabled={payingOrderId === order.id}
  onPress={() => handlePay(order)}
>
  {payingOrderId === order.id ? (
    <Text style={styles.payText}>Processing...</Text>
  ) : (
    <Text style={styles.payText}>Proceed to Pay</Text>
  )}
</TouchableOpacity>

          
      </View>
    </View>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fcefef",
    padding: 14,
    paddingBottom: 100,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingTop: '12%',
    paddingBottom: 8,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0, 0, 0, 0.27)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backIcon: {
    width: 18,
    height: 18,
    resizeMode: 'contain',
    tintColor: 'rgb(0, 0, 0)',
  },
  headerTitle: {
    flex: 1,
    textAlign: 'left',
    fontSize: 20,
    color: 'rgb(0, 0, 0)',
    fontFamily: 'Poppins-SemiBold',
    marginLeft:'2%'
  },
  card: {
    backgroundColor: "#F8FAFC",
    borderRadius: 18,
    padding: 16,
    marginBottom: 14,
     shadowColor: '#000',
  shadowOffset: { width: 0, height: 8 },
  shadowOpacity: 0.10,
  shadowRadius: 14,

  // Android shadow
  elevation: 8,
  },
infoRow: {
  flexDirection: "row",
  justifyContent: "space-between",
  marginBottom: 8,
},

infoLabel: {
  fontSize: 14,
  color: "#6B7280",
},

infoValue: {
  fontSize: 14,
  fontWeight: "600",
  color: "#111827",
},

billLabel: {
  fontSize: 14,
  color: "#374151",
},

billValue: {
  fontSize: 14,
  fontWeight: "600",
  color: "#111827",
},

  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 8,
    color: "#0F172A",
  },

  addressText: {
    fontSize: 14,
    color: "#374151",
    lineHeight: 20,
  },

  itemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 10,
  },

  itemName: {
    fontSize: 14,
    color: "#111827",
  },

  itemPrice: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111827",
  },

  divider: {
    height: 1,
    backgroundColor: "#E5E7EB",
  },

  emptyText: {
    textAlign: "center",
    color: "#6B7280",
    marginTop: 12,
  },

  billRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  totalLabel: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0F172A",
  },

  totalValue: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0F172A",
  },

  bottomBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#ffffff",
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 0,
    borderColor: "#1F2937",
  },

  payLabel: {
    fontSize: 12,
    color: "#000000",
  },

  bottomAmount: {
    fontSize: 20,
    fontWeight: "800",
    color: "#000000",
  },

  payBtn: {
    backgroundColor: "#00913c",
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 14,
  },

  payText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#ffffff",
  },
});
