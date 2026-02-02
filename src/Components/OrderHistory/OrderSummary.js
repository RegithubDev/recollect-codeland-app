import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image, ActivityIndicator,Modal,FlatList,Pressable} from "react-native";
import { cancelOrder, getCancellationReasons, getOrderCartItems, getOrderDetails, getOrderInvoice } from "../../services/auth";
import CancelOrderModal from '../OrderHistory/CancelOrderModal';

export default function OrderSummary({ navigation , route}) {

  const { orderId,serviceType } = route.params;
const [showCancelModal, setShowCancelModal] = useState(false);
const [cancelLoading, setCancelLoading] = useState(false);
const [cartItems, setCartItems] = useState([]);
const [cartLoading, setCartLoading] = useState(true);

const [reasons, setReasons] = useState([]);
const [selectedReason, setSelectedReason] = useState(null);
const [loadingReasons, setLoadingReasons] = useState(false);

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDetails();
    loadCartItems();
  }, []);

const loadCartItems = async () => {
  try {
    setCartLoading(true);

    const res = await getOrderCartItems(orderId);
console.log("cartresponseee",res)
    if (res.ok && Array.isArray(res.data?.data)) {
      setCartItems(res.data.data);
    } else {
      setCartItems([]);
    }
  } catch (e) {
    console.log("Cart error", e);
    setCartItems([]);
  } finally {
    setCartLoading(false);
  }
};
const getQtyLabel = (item) => {
  // scrap → weight-based OR default 1
  if (item.orderType === "scrap") {
    return item.weight && item.weight > 0 ? item.weight : 1;
  }
  return 1;
};

const getCapturedWeightText = (item) => {
  if (item.capturedWeight !== null && item.capturedWeight !== undefined) {
    return `Captured weight: ${item.capturedWeight} kg`;
  }

  if (item.weight && item.weight > 0) {
    return `Captured weight: ${item.weight} kg`;
  }

  return null;
};

const getPriceText = (item) => {
  if (item.capturedPrice) return `₹${item.capturedPrice}`;
  if (item.price) return `₹${item.price}`;
  return null;
};




const isCancelled = order?.status?.toLowerCase() === "cancelled";

const handleConfirmCancel = async () => {
  if (!selectedReason) return;

  try {
    setCancelLoading(true);

    await cancelOrder({
      orderId: orderId,              // from route params
      reasonId: selectedReason.id,   // selected reason
    });

    // Close sheet
    setShowCancelModal(false);
    setSelectedReason(null);

    // Refresh order details (status becomes cancelled)
    loadDetails();

    // Optional: success feedback
    alert("Order cancelled successfully");

  } catch (e) {
    alert("Failed to cancel order. Please try again.");
  } finally {
    setCancelLoading(false);
  }
};

  const loadDetails = async () => {
    try {
      const data = await getOrderDetails(orderId);
      setOrder(data);
    } catch (e) {
      console.log(e);
    } finally {
      setLoading(false);
    }
  };

  // 👉 IMPORTANT GUARD
  // if (loading) {
  //   return (
  //     <View style={styles.loaderWrapper}>
  //       <ActivityIndicator size="large" color="#2ED573" />
  //     </View>
  //   );
  // }

  // if (!order) {
  //   return (
  //     <View style={styles.loaderWrapper}>
  //       <Text style={{ color: "#fff" }}>No details found</Text>
  //     </View>
  //   );
  // }

const openCancelModal = async () => {
  setShowCancelModal(true);
  setLoadingReasons(true);

  try {
    const res = await getCancellationReasons();
console.log("cancellation", res.data.data)
    if (res.ok && Array.isArray(res.data?.data)) {
      setReasons(res.data.data.filter(r => r.isActive));
    } else {
      setReasons([]);
      console.log("Unexpected response", res);
    }
  } catch (e) {
    console.log(e);
    setReasons([]);
  } finally {
    setLoadingReasons(false);
  }
};





const status = order?.status?.toLowerCase();

const canReschedule =
  status === "open" || status === "scheduled";

const handleViewInvoice = async () => {
  try {
    const res = await getOrderInvoice(orderId);
    console.log("invoiceres", res);

    const invoiceData = res?.data?.data;

    if (invoiceData) {
      navigation.navigate("BillSummary", {
        details: invoiceData.details,
        cartItems: invoiceData.cart,
        invoice: invoiceData.invoice,
      });
    } else {
      Alert.alert("Error", "Invoice data not found");
    }
  } catch (err) {
    console.log("Invoice error", err);
    Alert.alert("Error", "Failed to fetch invoice");
  }
};




const getStatusColor = (status) => {
  switch (status?.toLowerCase()) {
    case "completed":
      return { backgroundColor: "#2F9E44" };
    case "open":
    case "scheduled":
      return { backgroundColor: "#3B82F6" };
    case "in progress":
      return { backgroundColor: "#6C9A3B" };
    case "cancelled":
      return { backgroundColor: "#EF4444" };
    default:
      return { backgroundColor: "#6B7280" };
  }
};

return (
  <View style={styles.container}>
    
    {/* Header */}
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

        <Text style={styles.headerTitle}>Order Summary</Text>

        <View style={{ width: 36 }} />
      </View>

    <Text style={styles.subText}>
      Track your waste collection orders and their status
    </Text>

    {/* CARD */}
    <View style={styles.card}>
      
      {/* top row */}
      <View style={styles.cardHeader}>
        <View style={{ gap: 4 }}>
          <Text style={styles.smallLabel}>ORDER ID</Text>
        <Text style={styles.orderCode}>#{order?.code ?? "-"}</Text>

        </View>

        <View style={[styles.statusPill, getStatusColor(order?.status)]}>
          <Text style={styles.statusText}>{order?.status}</Text>
        </View>
      </View>

      {/* Waste Type */}
      <View style={styles.row}>
             <Image
    source={require('../../../assets/cat.png')}
    style={styles.icon}
  />
        <View>
          <Text style={styles.label}>Waste Type</Text>
          <Text style={styles.value}>
            {order?.type === "biowaste" ? "Bio Waste" : "Scrap"}
          </Text>
        </View>
      </View>

      {/* Created & Scheduled */}
      <View style={styles.rowSplit}>
        <View style={styles.row}>
               <Image
    source={require('../../../assets/clock.png')}
    style={styles.icon}
  />
          <View>
            <Text style={styles.label}>Created</Text>
            <Text style={styles.value}>
              {new Date(order?.orderDate).toDateString()}
            </Text>
          </View>
        </View>

        <View style={styles.row}>
             <Image
    source={require('../../../assets/schedule.png')}
    style={styles.icon}
  />
          <View>
            <Text style={styles.label}>Scheduled</Text>
            <Text style={styles.value}>
              {new Date(order?.scheduleDate).toDateString()}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.divider} />

      {/* Address */}
      <View style={styles.row}>
       <Image
    source={require('../../../assets/locate.png')}
    style={styles.icon}
  />
        <View style={{ flex: 1 }}>
          <Text style={styles.label}>Pickup Address</Text>
          <Text style={styles.value}>{order?.residenceDetails || "-"}</Text>
        </View>
        {/* ACTION BUTTONS */}


      </View>
      <View style={styles.actionRow}>
<TouchableOpacity
  onPress={openCancelModal}
  disabled={isCancelled}
  style={[
    styles.actionButton,
    styles.cancelBtn,
    isCancelled && { opacity: 0.5 },
  ]}
>
  <Text style={styles.actionText}>
    {isCancelled ? "Cancelled" : "Cancel"}
  </Text>
</TouchableOpacity>


<TouchableOpacity
  style={[
    styles.actionButton,
    styles.rescheduleBtn,
    !canReschedule && { opacity: 0.5 },
  ]}
  disabled={!canReschedule}
  onPress={() =>
    navigation.navigate("Schedule", {
      selectedDate: order?.scheduleDate,
      scrapRegionId: order?.scrapRegionId,
       serviceType: order?.type, // ✅ always correct

    ...(order?.type === "scrap"
      ? { scrapRegionId: order?.scrapRegionId }
      : { localBodyId: order?.localBodyId }),
      isReschedule: true,
      orderId: orderId,
    })
  }
>
  <Text style={styles.actionText}>Reschedule</Text>
</TouchableOpacity>


</View>
<TouchableOpacity
  style={styles.timelineBtn}
  onPress={() =>
  navigation.navigate("OrderTimeline", {
  orderId: orderId,
})

  }
>
  <Text style={styles.timelineText}>View Timeline</Text>
</TouchableOpacity>




{showCancelModal && (
  <View style={styles.sheetOverlay}>
    <Pressable
      style={{ flex: 1 }}
      onPress={() => setShowCancelModal(false)}
    />

    <View style={styles.sheet}>
      {/* Drag Indicator */}
      <View style={styles.dragHandle} />

      <Text style={styles.sheetTitle}>Cancel Order</Text>
      <Text style={styles.sheetSub}>Select a reason</Text>

      {/* SCROLLABLE CONTENT */}
      <View style={{ flex: 1 }}>
        {loadingReasons ? (
          <ActivityIndicator color="#187D57" />
        ) : (
          <FlatList
            data={reasons}
            keyExtractor={(item) => item.id.toString()}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 20 }}
            renderItem={({ item }) => (
              <Pressable
                onPress={() => setSelectedReason(item)}
                style={[
                  styles.reasonRow,
                  selectedReason?.id === item.id && styles.reasonActive,
                ]}
              >
                <Text style={styles.reasonText}>{item.reason}</Text>
              </Pressable>
            )}
          />
        )}
      </View>

      {/* FIXED ACTION BUTTONS */}
      <View style={styles.modalActions}>
        <TouchableOpacity
          style={styles.modalCancel}
          onPress={() => setShowCancelModal(false)}
        >
          <Text style={styles.modalCancelText}>Close</Text>
        </TouchableOpacity>

       <TouchableOpacity
  style={[
    styles.modalConfirm,
    (!selectedReason || cancelLoading) && { opacity: 0.5 },
  ]}
  disabled={!selectedReason || cancelLoading}
  onPress={handleConfirmCancel}
>
  {cancelLoading ? (
    <ActivityIndicator color="#fff" />
  ) : (
    <Text style={styles.modalConfirmText}>Confirm</Text>
  )}
</TouchableOpacity>

      </View>
    </View>
  </View>
)}


    </View>

<Text style={styles.sectionTitle}>Ordered Items</Text>

{cartLoading ? (
  <ActivityIndicator color="#187D57" />
) : (
  <View style={styles.cartCard}>   
    <FlatList
      data={cartItems}
      keyExtractor={(item) => item.typeId.toString()}
      showsVerticalScrollIndicator={false}
      ItemSeparatorComponent={() => <View style={styles.itemDivider} />}
   renderItem={({ item }) => (
  <View style={styles.cartItemRow}>
    <Image
      source={{ uri: `https://dev.recollect.in/${item.typeIcon}` }}
      style={styles.itemIcon}
    />

    <View style={{ flex: 1 }}>
      {/* TOP ROW */}
      <View style={styles.itemTopRow}>
        <Text style={styles.itemTitle}>
          {getQtyLabel(item)} × {item.typeName}
        </Text>

        {getPriceText(item) && (
          <Text style={styles.itemPrice}>
            {getPriceText(item)}
          </Text>
        )}
      </View>

      {/* CAPTURED WEIGHT */}
      {getCapturedWeightText(item) && (
        <Text style={styles.itemWeight}>
          {getCapturedWeightText(item)}
        </Text>
      )}
    </View>
  </View>
)}

    />
  </View>
)}

{/* FIXED INVOICE BUTTON */}
{!!order?.amount && (
  <View style={styles.invoiceBar}>
 <TouchableOpacity
  style={styles.invoiceButton}
  activeOpacity={0.9}
  onPress={handleViewInvoice}
>
  <Text style={styles.invoiceAmount}>₹{order.amount}</Text>
  <Text style={styles.invoiceText}>View Invoice</Text>
</TouchableOpacity>

  </View>
)}


  </View>

  
);

}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fcefef",
    padding: 8,
    paddingBottom: 90,
  },
  itemMeta: {
  fontSize: 13,
  color: "#9CA3AF",
  marginTop: 2,
},







itemTopRow: {
  flexDirection: "row",
  justifyContent: "space-between",
  alignItems: "center",
},

itemTitle: {
  fontSize: 15,
  fontWeight: "600",
  color: "#000000",
},

itemPrice: {
  fontSize: 15,
  fontWeight: "700",
  color: "#000000",
},

itemWeight: {
  marginTop: 4,
  fontSize: 13,
  color: "#1c1c1c",
},


icon: {
  width: 26,
  height: 26,
  resizeMode: "contain",
  tintColor:'#E5242C'
},
sectionTitle: {
  marginTop: 18,
  marginBottom: 8,
  fontSize: 16,
  fontFamily: "Poppins-SemiBold",
  color: "#000000",
},



cartCard: {
  backgroundColor: "#F8FAFC",
  borderRadius: 18,
  padding: 14,
},

cartItemRow: {
  flexDirection: "row",
  alignItems: "center",
  gap: 12,
  paddingVertical: 10,
},

itemDivider: {
  height: 1,
  backgroundColor: "#E5E7EB",
  marginVertical: 6,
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
    textAlign: 'center',
    fontSize: 20,
    color: 'rgb(0, 0, 0)',
    fontFamily: 'Poppins-SemiBold',
  },


timelineBtn: {
  marginTop: 14,
  paddingVertical: 12,
  borderRadius: 12,
  backgroundColor: "#0F766E",
  alignItems: "center",
},

timelineText: {
  color: "#fff",
  fontSize: 14,
  fontFamily: "Poppins-SemiBold",
},


  subText: {
    color: "rgb(21, 21, 21)",
    marginTop: 8,
    marginBottom: 14,
  },

  card: {
    backgroundColor: "rgb(255, 255, 255)",
    borderRadius: 18,
    padding: 16,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },

  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },

  smallLabel: {
    fontSize: 10,
    color: "#353535ff",
  },

  orderCode: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0F172A",
  },

  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },

  statusText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#fff",
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginVertical: 10,
  },

  rowSplit: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 6,
  },

  label: {
    fontSize: 12,
    color: "#6B7280",
  },

  value: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111827",
  },

  divider: {
    height: 1,
    backgroundColor: "#E5E7EB",
    marginVertical: 10,
  },
  



  actionRow: {
  flexDirection: "row",
  justifyContent: "space-between",
  marginTop: 16,
  gap: 12,
},

actionButton: {
  flex: 1,
  paddingVertical: 12,
  borderRadius: 12,
  alignItems: "center",
},

cancelBtn: {
  backgroundColor: "#EF4444",
},

rescheduleBtn: {
  backgroundColor: "#187D57",
},

actionText: {
  color: "#fff",
  fontSize: 14,
  fontFamily: "Poppins-SemiBold",
},
modalOverlay: {
  flex: 1,
  backgroundColor: "rgba(0,0,0,0.6)",
  justifyContent: "flex-end",
},

modalCard: {
  backgroundColor: "#fff",
  borderTopLeftRadius: 20,
  borderTopRightRadius: 20,
  padding: 20,
  maxHeight: "70%",
},

modalTitle: {
  fontSize: 18,
  fontFamily: "Poppins-SemiBold",
  color: "#111",
},

modalSub: {
  fontSize: 12,
  color: "#6B7280",
  marginBottom: 10,
},

reasonRow: {
  padding: 14,
  borderRadius: 12,
  borderWidth: 1,
  borderColor: "#E5E7EB",
  marginVertical: 6,
},

reasonActive: {
  borderColor: "#187D57",
  backgroundColor: "#E9F7F1",
},

reasonText: {
  fontSize: 14,
  color: "#111",
},

modalActions: {
  flexDirection: "row",
  marginTop: 16,
  gap: 12,
},

modalCancel: {
  flex: 1,
  padding: 12,
  borderRadius: 12,
  borderWidth: 1,
  borderColor: "#EF4444",
  alignItems: "center",
},

modalCancelText: {
  color: "#EF4444",
  fontFamily: "Poppins-SemiBold",
},

modalConfirm: {
  flex: 1,
  padding: 12,
  borderRadius: 12,
  backgroundColor: "#187D57",
  alignItems: "center",
},

modalConfirmText: {
  color: "#fff",
  fontFamily: "Poppins-SemiBold",
},

sheetOverlay: {
  position: "absolute",
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: "rgba(0,0,0,0.6)",
  justifyContent: "flex-end",
},

dragHandle: {
  width: 40,
  height: 4,
  backgroundColor: "#D1D5DB",
  borderRadius: 10,
  alignSelf: "center",
  marginBottom: 10,
},

sheet: {
  backgroundColor: "#fff",
  borderTopLeftRadius: 22,
  borderTopRightRadius: 22,
  padding: 20,
  height: "80%",          // 🔥 FIX: use height instead of maxHeight
  paddingBottom: 30,      // 🔥 FIX: prevents cutting
},


sheetTitle: {
  fontSize: 18,
  fontFamily: "Poppins-SemiBold",
},

sheetSub: {
  fontSize: 12,
  color: "#6B7280",
  marginBottom: 10,
},
invoiceBar: {
  position: "absolute",
  bottom: 0,
  left: 0,
  right: 0,
  backgroundColor: "#ffffff",
  padding: 14,
  borderTopWidth: 0.1,
  borderColor: "#fcefef",
},

invoiceButton: {
  backgroundColor: "#00c251",
  borderRadius: 14,
  paddingVertical: 14,
  paddingHorizontal: 16,
  flexDirection: "row",
  justifyContent: "space-between",
  alignItems: "center",
},

invoiceText: {
  color: "#0B1512",
  fontSize: 16,
  fontFamily: "Poppins-SemiBold",
},

invoiceAmount: {
  color: "#0B1512",
  fontSize: 18,
  fontFamily: "Poppins-Bold",
},


});

