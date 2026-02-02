import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  Image,
  ActivityIndicator,
  FlatList,
  TouchableOpacity,Alert
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { getOrderHistory } from "../../services/auth";
import { useFocusEffect } from "@react-navigation/native";
import RazorpayCheckout from 'react-native-razorpay';
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";

const MyOrdersScreen = ({ navigation }) => {
  const [orders, setOrders] = useState([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const [payingOrderId, setPayingOrderId] = useState(null);

useFocusEffect(
  useCallback(() => {
    // Reset & reload when screen comes into focus
    setOrders([]);
    setPage(0);
    setHasMore(true);

    loadOrders(true);

    return () => {};
  }, [])
);


  const loadOrders = async () => {
    if (loadingMore || !hasMore) return;

    try {
      setLoadingMore(true);

      const data = await getOrderHistory({
        page,
        size: 20,
        sort: "id",
        direction: "DESC",
      });
console.log("orderhistory",data)
      // data should be array (content)
      const list = data || [];

      setOrders(prev => [...prev, ...list]);

      // if API returned less than size → no more pages
      setHasMore(list.length === 20);

      setPage(prev => prev + 1);
    } catch (err) {
      console.log(err);
    } finally {
      setLoadingMore(false);
    }
  };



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
        amount: order.amount,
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

  console.log('Create Payment Response', res.data);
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

      console.log('Init Create Payment', order);
      const paymentRes = await createPayment(order);

      const options = {
        key: 'rzp_test_S0UsA2ZERziOsT',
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
        // theme: { color: '#2ED573' },
      };

      RazorpayCheckout.open(options)
          .then(async (success) => {
            await verifyPaymentAPI({
              razorpayPaymentId: success.razorpay_payment_id,
              razorpayOrderId: success.razorpay_order_id,
              razorpaySignature: success.razorpay_signature,
            });

            Alert.alert('Success', 'Payment completed successfully');
            loadOrders();
          })
          .catch((error) => {
              Alert.alert('Failed', 'Payment cancelled.');
              console.log('Payment cancelled:', error);
          })
          .finally(() => {
            setPayingOrderId(null);
          });
    } catch (err) {
      console.log('Payment init error:', err);
      setPayingOrderId(null);
    }
  };


  const STATUS_CONFIG = {
  open: {
    label: "Open",
    style: styles.open,
  },
  scheduled: {
    label: "Scheduled",
    style: styles.scheduled,
  },
  reached_location: {
    label: "Reached Location",
    style: styles.reachedLocation,
  },
  in_progress: {
    label: "In Progress",
    style: styles.inProgress,
  },
  completed: {
    label: "Completed",
    style: styles.completed,
  },
  cancelled: {
    label: "Cancelled",
    style: styles.cancelled,
  },
};




const renderStatus = status => {
  let pillStyle = styles.scheduled;
  let label = status;

  if (status === "confirmed") {
    pillStyle = styles.confirmed;
    label = "confirmed";
  } else if (status === "cancelled") {
    pillStyle = styles.cancelled;
    label = "Cancelled";
    
  } else if (status === "pending") {
    pillStyle = styles.pending;
    label = "Pending";
    
  }
  else if (status === "completed") {
    pillStyle = styles.completed;
    label = "Completed";
    
  }
    else if (status === "reached location") {
    pillStyle = styles.reachedLocation;
    label = "reachedLocation";
    
  }
    else if (status === "open") {
    pillStyle = styles.open;
    label = "open";
    
  }
  
  else if (status === "reached location") {
    pillStyle = styles.reachedLocation;
    label = "reachedLocation";
  }

  return (
    <View style={[styles.statusPill, pillStyle]}>
      <Text style={styles.statusText}>{label}</Text>
    </View>
  );
};

const renderItem = ({ item }) => {
  const isBio = item.type === "biowaste";

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={() =>
        navigation.navigate("OrderSummary", {
          orderId: item.id,  
          serviceType: item.type, 
        })
      }
    >
      <View style={styles.card}>
        <View style={styles.topRow}>
          <View style={styles.leftRow}>
            <View
              style={[
                styles.iconCircle,
                { backgroundColor: isBio ? "#fcefef" : "#cdcdcd" },
              ]}
            >
              <Image
                source={
                  isBio
                    ? require("../../../assets/hazard.png")
                    : require("../../../assets/waste.png")
                }
                style={styles.icon}
              />
            </View>

           <View>
  <Text style={styles.typeText}>
    {isBio ? "DH Waste" : "Scrap"}
  </Text>
  <Text style={styles.orderIdText}>
   {item.code}
  </Text>
  {/* <Text style={styles.dateText}>
    {new Date(item.scheduleDate).toDateString()}
  </Text> */}
    <View style={styles.row}>
       <Image
                              source={require('../../../assets/calender.png')}
                              style={styles.ordersIcon}
                            />
        <Text style={styles.date}>
          {new Date(item.scheduleDate).toDateString()}
        </Text>
      </View>

</View>

          </View>

          {renderStatus(item.status)}
        </View>

        {item.amount && item.paymentStatus !== "PAID" && (

                          <View style={styles.bottomRow}>
              <Text style={styles.amount}>+₹{item.amount}</Text>
              {/* <Text style={styles.amount}>+₹100</Text> */}

                  {/* <TouchableOpacity
                      style={[
                        styles.payButton,
                        payingOrderId === item.id && styles.payButtonDisabled,
                      ]}
                      activeOpacity={0.8}
                      disabled={payingOrderId === item.id}
                      onPress={() => handlePay(item)}
                  >
                    {payingOrderId === item.id ? (
                        <Text style={styles.payButtonText}>Processing...</Text>
                    ) : (
                        <Text style={styles.payButtonText}>Pay</Text>
                    )}
                  </TouchableOpacity> */}
            </View>
            )}
      </View>
    </TouchableOpacity>
  );
};


  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Pickup History</Text>
        <Text style={styles.subtitle}>Track all your waste pickups</Text>
      </View>

  <FlatList
  data={orders}
  keyExtractor={item => item.id?.toString()}
  renderItem={renderItem}
  showsVerticalScrollIndicator={false}
  onEndReached={loadOrders}
  onEndReachedThreshold={0.4}
 contentContainerStyle={{ paddingBottom: '22%' }}


  ListEmptyComponent={
    !loadingMore && (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          paddingHorizontal: 20,
        }}
      >
        <Text style={{ color: "#FFFFFF", fontSize: 20, fontWeight: "700" }}>
          No pickups yet
        </Text>

        <Text
          style={{
            marginTop: 8,
            color: "#9CA3AF",
            fontSize: 14,
            textAlign: "center",
          }}
        >
          Your pickup history will appear here once you start booking.
        </Text>
      </View>
    )
  }

  ListFooterComponent={
    loadingMore ? (
      <ActivityIndicator
        size="large"
        color="#2ED573"
        style={{ marginVertical: 20 }}
      />
    ) : null
  }
/>


    </SafeAreaView>
  );
};

export default MyOrdersScreen;



const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fdf9f9',
    paddingHorizontal: 16,
  },

  header: {
    marginTop: '13%',
    // marginBottom: 20,
  },
orderIdText: {
  color: "#000000",
  fontSize: 12,
  marginTop: 4,
},
   ordersIcon:{
 width: 18,
    height: 18,
    tintColor: '#E5242C',
  },
   row: { flexDirection: "row", alignItems: "center", marginTop: 4 },
     date: { marginLeft: 6, color: "rgb(0, 0, 0)" },
  title: {
    fontSize: 26,
    fontFamily: 'Poppins-SemiBold',
    color: '#000000',
  },
cancelled: {
  backgroundColor: "#FF4D4D",
},

  subtitle: {
    marginTop: 4,
    fontSize: 14,
    color: '#515151',
  },

  card: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 16,
    marginTop: '5%',
    // borderWidth: 1.5,
    // borderColor: '#1E3D2B',
    shadowColor: '#ffdfdf',
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },

  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  leftRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  iconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    
  },

  icon: {
    width: 26,
    height: 26,
    tintColor: '#000000',
  },

  typeText: {
    color: '#000000',
    fontSize: 18,
    fontFamily: 'Poppins-SemiBold',
  },

  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },

  dateText: {
    marginLeft: 6,
    color: '#3a3a3a',
    fontSize: 13,
  },

  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },

open: {
  backgroundColor: "#3D2F0F",
},

completed: {
  backgroundColor: "#2ED573",
},

cancelled: {
  backgroundColor: "#FF4D4D",
},

confirmed: {
  backgroundColor: "#F59E0B",
},
reachedLocation: {
  backgroundColor: "#7C3AED", // Purple – clearly different
},
inProgress: {
  backgroundColor: "#2563EB",
},

pending: {
  backgroundColor: "#6B7280",
},




  completed: {
    backgroundColor: '#22c68c',
  },

  scheduled: {
    backgroundColor: '#ffb404',
  },

  statusText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#FFFFFF',
  },

  bottomRow: {
    marginTop: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  weightText: {
    color: '#343434',
    fontSize: 14,
  },

  bold: {
    color: '#000000',
    fontWeight: '600',
  },

  amount: {
    fontSize: 20,
    fontWeight: '700',
    color: '#E5242C',
  },
  payButton: {
    backgroundColor: '#2ED573',
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 20,
  },
  payButtonText: {
    color: '#0B1512',
    fontSize: 14,
    fontWeight: '700',
  },
  payButtonDisabled: {
    opacity: 0.6,
  },
});
