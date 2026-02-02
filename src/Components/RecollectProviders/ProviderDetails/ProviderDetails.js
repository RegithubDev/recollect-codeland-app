import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,ActivityIndicator,
  Image,
  Linking,
  TextInput,
  Alert
} from "react-native";
import { captureOrderWeights, getOrderCartItems, getOrderDetails, getOrderInvoice, getBioWasteCategories , markReachLocation, markStartLocation, selfAssignOrder, getScrapCategories } from "../../../services/Providerauth/auth";
import ItemModal from "../ProviderDetails/ItemModal"; 

export default function ProviderDetailsScreen({ route, navigation }) {
const [cartItems, setCartItems] = useState([]);
const [weights, setWeights] = useState({}); // { typeId: weight }
const [weightsSubmitted, setWeightsSubmitted] = useState(false);
const [isEditing, setIsEditing] = useState(false);
const [itemModalVisible, setItemModalVisible] = useState(false);
const [modalMode, setModalMode] = useState("add"); // 'add' | 'edit'
const [selectedItem, setSelectedItem] = useState(null);
const [categories, setCategories] = useState([]);

const scrollViewRef = useRef(null);
const STATUS_STYLES = {
  open: {
    bg: "#e8f5e9",      // light green
    text: "#2e7d32",
  },
  confirmed: {
    bg: "#e3f2fd",      // light blue
    text: "#1565c0",
  },
  arriving: {
    bg: "#fff8e1",      // light yellow
    text: "#f9a825",
  },
  "reached": {
    bg: "#ede7f6",      // light purple
    text: "#5e35b1",
  },
};


const openAddItemModal = async () => {
  try {
    let list = [];

    if (order.type === "biowaste") {
      list = await getBioWasteCategories();
    } else if (order.type === "scrap") {
      list = await getScrapCategories(null, order.districtId);
    }

    // 🔥 GROUPED FORMAT
    const grouped = list.map(cat => ({
      categoryId: cat.id,
      categoryName: cat.category,
      items: cat.types.map(type => ({
        id: type.id,
        name: type.name,
      })),
    }));

    setCategories(grouped);
    setSelectedItem(null);
    setModalMode("add");
    setItemModalVisible(true);

  } catch (e) {
    console.log("CATEGORY LOAD ERROR", e);
    Alert.alert("Error", "Failed to load categories");
  }
};






const handleStartLocation = async () => {
  try {
    const res = await markStartLocation(orderId);

    // ✅ Log full API response
    console.log("START LOCATION RESPONSE 👉", res.data);

    Alert.alert(
      "Success",
      res?.data?.message || "Departure marked successfully"
    );

    await refreshOrderDetails();
  
 
  } catch (e) {
    console.log(
      "START LOCATION ERROR 👉",
      e?.response?.data || e
    );

    Alert.alert(
      "Error",
      e?.response?.data?.message ||
        "Failed to mark start location"
    );
  }
};

const handleReachLocation = async () => {
  try {
    const res = await markReachLocation(orderId);

    console.log("REACH LOCATION RESPONSE ", res.data);

    Alert.alert(
      "Success",
      res?.data?.message || "Arrival marked successfully"
    );

    await refreshOrderDetails(); 
  } catch (e) {
    console.log(
      "REACH LOCATION ERROR 👉",
      e?.response?.data || e
    );

    Alert.alert(
      "Error",
      e?.response?.data?.message ||
        "Failed to mark reached location"
    );
  }
};





const handleWeightChange = (typeId, value) => {
  setWeights(prev => ({
    ...prev,
    [typeId]: value,
  }));
};

const refreshOrderDetails = async () => {
  try {
    const res = await getOrderDetails(orderId);
    console.log("REFRESH ORDER DETAILS 👉", res);
    setOrder(res);
  } catch (e) {
    console.log(
      "REFRESH ORDER ERROR 👉",
      e?.response?.data || e
    );
  }
};


const handleAcceptOrder = async () => {
  try {
    await selfAssignOrder(orderId);

    Alert.alert("Success", "Order accepted successfully");
await refreshOrderDetails();
//   setOrder(prev => ({
//   ...prev,
//   status: "confirmed",
// }));
  } catch (e) {
    console.log("ACCEPT ORDER ERROR", e?.response?.data || e);
    Alert.alert("Error", "Failed to accept order");
  }
};



const handleInvoice = async () => {
  try {
    console.log("FETCHING INVOICE FOR ORDER 👉", orderId);

    const res = await getOrderInvoice(orderId);
    const data = res?.data?.data;

    if (!data) {
      Alert.alert("Error", "Invoice data not available");
      return;
    }

    console.log("INVOICE RESPONSE 👉", data);

    navigation.navigate("Invoice", {
      order: data.details,     // ✅ from API
      cartItems: data.cart,    // ✅ from API
      invoice: data.invoice,   // ✅ from API
    });
  } catch (e) {
    console.log("INVOICE API ERROR 👉", e?.response?.data || e);
    Alert.alert(
      "Error",
      e?.response?.data?.message || "Failed to generate invoice"
    );
  }
};



const handleEditWeights = () => {
  setWeightsSubmitted(false);
  setIsEditing(true);
};


 const orderId = route?.params?.orderId || route?.params?.order?.id;
const openInMaps = () => {
  if (!order?.latitude || !order?.longitude) {
    alert("Location not available");
    return;
  }

  const lat = Number(order.latitude);
  const lng = Number(order.longitude);

  if (isNaN(lat) || isNaN(lng)) {
    alert("Invalid coordinates");
    return;
  }

  const label = encodeURIComponent(order.fullName || "Pickup Location");

  const url =
    Platform.OS === "android"
      ? `geo:${lat},${lng}?q=${lat},${lng}(${label})`
      : `https://maps.google.com/?q=${lat},${lng}`;

  Linking.openURL(url).catch(err =>
    console.log("Maps open error:", err)
  );
};

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

useEffect(() => {
  const loadDetails = async () => {
    try {
      const res = await getOrderDetails(orderId);
      setOrder(res);
 console.log("orderres",res)
      const cartRes = await getOrderCartItems(orderId);
      console.log("cartres",cartRes)
      setCartItems(cartRes?.data?.data || []);
    } catch (e) {
      console.log("ORDER DETAILS ERROR", e?.response?.data || e);
    } finally {
      setLoading(false);
    }
  };

  loadDetails();
}, [orderId]);


  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#26d07c" />
      </View>
    );
  }

  if (!order) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <Text style={{ color: "#fff" }}>Order not found</Text>
      </View>
    );
  }

  const handleCall = () => {


  const phoneUrl =
    Platform.OS === "android"
      ? `tel:${order.customerPhoneNumber}`
      : `telprompt:${order.customerPhoneNumber}`;

  Linking.openURL(phoneUrl).catch(err =>
    console.log("Call error:", err)
  );
};

  const showAfterAccept =
  order.status === "confirmed" || order.status === "arriving" || order.status === "reached";

const statusStyle =
  STATUS_STYLES[order.status] || {
    bg: "#eeeeee",
    text: "#616161",
  };
const isOrderEditable = order.status === "reached";

const hasInvoiceData =
  cartItems.length > 0 &&
  cartItems.every(
    item => Number(item.capturedWeight) > 0 && Number(item.capturedPrice) > 0
  );

const totalAmount = cartItems.reduce((sum, item) => {
  return sum + Number(item.capturedPrice || 0);
}, 0);




  return (


<View style={styles.container}>
  {/* Header */}


 <ScrollView
  ref={scrollViewRef}
  showsVerticalScrollIndicator={false}
  contentContainerStyle={{ paddingBottom: 120 }} // important for footer
>

    {/* Customer Card */}
    <View style={styles.card}>
      <View style={styles.row}>
      <Image
  source={
    order.profileImage
      ? { uri: order.profileImage }   
      : require("../../../../assets/user_indi.png") 
  }
  style={styles.avatar}
/>

        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{order.fullName}</Text>
          <Text style={styles.orderId}>{order.code}</Text>
          
        </View>
      <View
  style={[
    styles.statusPill,
    { backgroundColor: statusStyle.bg },
  ]}
>
  <Text
    style={[
      styles.statusText,
      { color: statusStyle.text },
    ]}
  >
    {order.status}
  </Text>
</View>

      </View>

      <View style={styles.addressRow}>
        <Text style={styles.address}>{order.residenceDetails}</Text>
      </View>

   <View style={styles.mapRow}>
  {/* MAP BUTTON */}
  <TouchableOpacity style={styles.mapBtn} onPress={openInMaps}>
    <Text style={styles.mapText}>Tap to open in Google Maps</Text>
  </TouchableOpacity>

  {/* CALL BUTTON */}
  <TouchableOpacity style={styles.callBtn} onPress={handleCall}>
    <Image
      source={require("../../../../assets/call.png")} 
      style={styles.callIcon}
    />
  </TouchableOpacity>
</View>

    </View>

    {/* Order Info */}
    <View style={styles.card}>
      <Text style={styles.sectionTitle}>Order Info</Text>

      <View style={styles.infoRow}>
        <View style={styles.infoBox}>
          <Text style={styles.infoLabel}>Type</Text>
          <Text style={styles.infoValue}> {order.type}</Text>
        </View>

        <View style={styles.infoBox}>
          <Text style={styles.infoLabel}>Scheduled</Text>
          <Text style={styles.infoValue}>
            {order.scheduleDate}
          </Text>
        </View>
      </View>
    </View>

    {/* Actions */}
{/* Actions */}
<View style={styles.card}>
  {/* <Text style={styles.sectionTitle}>Actions</Text> */}

  <View style={styles.actionsRow}>
    {/* ACCEPT */}
    {order.status === "open" && (
      <TouchableOpacity
        style={[styles.actionBtn, styles.acceptBtn]}
        onPress={handleAcceptOrder}
      >
        <Text style={styles.actionText}>Accept</Text>
      </TouchableOpacity>
    )}

    {/* START */}
    {order.status === "confirmed" && (
      <TouchableOpacity
        style={[styles.actionBtn, styles.startBtn]}
        onPress={handleStartLocation}
      >
        <Text style={styles.actionText}>Start</Text>
      </TouchableOpacity>
    )}

    {/* REACHED */}
 {(order.status === "arriving" ||
  order.status === "reached") && (
  <TouchableOpacity
    style={[
      styles.actionBtn,
      styles.reachedBtn,
      order.status === "reached" && styles.disabledBtn,
    ]}
    onPress={handleReachLocation}
    disabled={order.status === "reached"}
  >
    <Text
      style={[
        styles.actionText,
        order.status === "reached" && styles.disabledText,
      ]}
    >
      Reached
    </Text>
  </TouchableOpacity>
)}


    {/* DROP — ALWAYS VISIBLE */}
    <TouchableOpacity
      style={[styles.actionBtn, styles.dropBtn]}
      onPress={() =>
        Alert.alert(
          "Drop Order",
          "Are you sure you want to drop this order?"
        )
      }
    >
      <Text style={styles.actionText}>Drop</Text>
    </TouchableOpacity>
  </View>

  {/* CANCEL — ALWAYS VISIBLE */}
  <TouchableOpacity
    style={styles.cancelBtn}
    onPress={() =>
      Alert.alert(
        "Cancel Order",
        "Are you sure you want to cancel this order?"
      )
    }
  >
    <Text style={styles.cancelText}>Cancel Order</Text>
  </TouchableOpacity>
</View>



    {/* Cart Items */}
    <View style={styles.card}>
    <View style={styles.cartHeader}>
  <Text style={styles.sectionTitle}>
    Cart Items ({cartItems.length})
  </Text>

  {order.status === "reached" && (
  <TouchableOpacity
  style={styles.addBtn}
  onPress={openAddItemModal}
>
  <Text style={styles.addText}>+ Add Item</Text>
</TouchableOpacity>

  )}
</View>

{cartItems.map(item => {
  const hasWeight =
  item.capturedWeight !== null &&
  item.capturedWeight !== undefined &&
  Number(item.capturedWeight) > 0;


  return (
    <TouchableOpacity
      // key={item.typeId}
      key={item.cartId}

      style={styles.cartItem}
      activeOpacity={isOrderEditable ? 0.8 : 1}
      disabled={!isOrderEditable}
      onPress={() => {
        if (!isOrderEditable) return;

        setSelectedItem(item);
        setModalMode("edit");
        setItemModalVisible(true);
      }}
    >
      {/* LEFT */}
      <View>
        <Text style={styles.cartName}>{item.typeName}</Text>

        <Text style={styles.cartQty}>
          Qty: {item.quantity || 1}
        </Text>

        {/* ✅ Show weight ONLY if exists */}
        {hasWeight && (
          <Text style={styles.cartQty}>
            Weight: {item.capturedWeight} kg
          </Text>
        )}
      </View>

      {/* RIGHT */}
    <View style={{ alignItems: "flex-end" }}>
  {hasWeight ? (
    <>
      <Text style={styles.cartPrice}>
        ₹{item.capturedPrice || 0}
      </Text>
      {isOrderEditable && (
        <Text style={styles.editHint}>Tap here to edit</Text>
      )}
    </>
  ) : (
    isOrderEditable && (
      <View style={styles.warningBox}>
        <Text style={styles.warningIcon}>⚠️</Text>
        <Text style={styles.warningText}>Add weight</Text>
      </View>
    )
  )}
</View>

    </TouchableOpacity>
  );
})}




    </View>

    {/* Total */}
  
  </ScrollView>

{hasInvoiceData && (
  <View style={styles.footer}>
    <View>
      <Text style={styles.footerLabel}>Total Amount</Text>
      <Text style={styles.footerAmount}>
        ₹{totalAmount.toFixed(2)}
      </Text>
    </View>

    <TouchableOpacity
      style={styles.invoiceBtn}
      onPress={handleInvoice}
    >
      <Text style={styles.invoiceText}>Generate Invoice</Text>
    </TouchableOpacity>
  </View>
)}


   {/* ✅ ITEM MODAL — PLACE IT HERE */}
    <ItemModal
      visible={itemModalVisible}
      mode={modalMode}
      item={selectedItem}
       categories={categories} 
      onClose={() => setItemModalVisible(false)}
      onAdd={(data) => {
        console.log("ADD ITEM", data);
        setItemModalVisible(false);
      }}
onUpdate={async (data) => {
  console.log("UPDATE ITEM 👉", data);

  // 1️⃣ Validate input
  const quantity = Number(data.quantity || 1);
  const weight = Number(data.weight);

  if (!data.cartId || !quantity || !weight) {
    Alert.alert("Error", "Please enter valid quantity and weight");
    return;
  }

  // 2️⃣ Build payload for this ONE item
const payloadItems = cartItems.map(item => {
  // If this is the edited item, use new weight
  const isEditedItem = item.cartId === data.cartId;

  const quantity = Number(item.quantity || 1);

  const weight = isEditedItem
    ? Number(data.weight)
    : Number(item.capturedWeight) || null;

  return {
    id: item.cartId,
    quantity,
    weight,        // can be null — REQUIRED
    typeId: item.typeId ?? null,
  };
});

const finalPayload = payloadItems.filter(
  item => item.id && item.quantity
);
console.log("FULL CAPTURE WEIGHT PAYLOAD 👉", finalPayload);

  console.log("CAPTURE WEIGHT PAYLOAD 👉", payloadItems);

  try {
    // 3️⃣ Capture weight
    await captureOrderWeights(orderId, finalPayload);

    // 4️⃣ Fetch updated cart from backend ✅
    const cartRes = await getOrderCartItems(orderId);
    const updatedCartItems = cartRes?.data?.data || [];
console.log("cartresponse",cartRes,updatedCartItems);
    // 5️⃣ Update UI with backend truth
    // setCartItems(updatedCartItems);
    setCartItems(prevItems => {
  const updatedMap = new Map(
    updatedCartItems.map(item => [item.cartId, item])
  );

  return prevItems.map(item =>
    updatedMap.has(item.cartId)
      ? { ...item, ...updatedMap.get(item.cartId) }
      : item
  );
});


    Alert.alert("Success", "Captured weights updated successfully");
    setItemModalVisible(false);
  } catch (e) {
    console.log("CAPTURE WEIGHT ERROR 👉", e?.response?.data || e);
    Alert.alert(
      "Error",
      e?.response?.data?.error ||
        "Weights cannot be updated without valid input"
    );
  }
}}





      onRemove={(item) => {
        console.log("REMOVE ITEM", item);
        setItemModalVisible(false);
      }}
    />
</View>

  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fcefef",
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    backgroundColor: "#ffffff",
    elevation: 2,
  },
warningBox: {
  flexDirection: "row",
  alignItems: "center",
  backgroundColor: "#fff3cd",
  paddingHorizontal: 8,
  paddingVertical: 4,
  borderRadius: 8,
},

warningIcon: {
  marginRight: 4,
  fontSize: 14,
},

warningText: {
  fontSize: 12,
  color: "#856404",
  fontWeight: "500",
},

  backIcon: {
    width: 20,
    height: 20,
  },

  headerTitle: {
    flex: 1,
    textAlign: "center",
    fontSize: 18,
    fontWeight: "600",
  },
mapRow: {
  flexDirection: "row",
  alignItems: "center",
  marginTop: 12,
},

mapBtn: {
  flex: 1,
  borderWidth: 1,
  borderColor: "#e3e3e3",
  borderRadius: 10,
  paddingVertical: 10,
  alignItems: "center",
},

callBtn: {
  width: 48,
  marginLeft: 10,
  borderWidth: 1,
  borderColor: "#e3e3e3",
  borderRadius: 10,
  paddingVertical: 10,
  alignItems: "center",
  justifyContent: "center",
},

callIcon: {
  width: 20,
  height: 20,
  tintColor: "#1a73e8",
},

statusPill: {
  // paddingHorizontal: 12,
  // paddingVertical: 4,
  // borderRadius: 20,
  minWidth: 60,  
  paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,        // ✅ ADD THIS
  alignItems: "center", // ✅ CENTER TEXT
},


statusText: {
  fontWeight: "600",
  textTransform: "capitalize",
  flexShrink: 1,
},




  // statusPill: {
  //   backgroundColor: "#fff4d6",
  //   paddingHorizontal: 12,
  //   paddingVertical: 4,
  //   borderRadius: 20,
  // },

  // statusText: {
  //   color: "#f5a623",
  //   fontWeight: "600",
  // },

  card: {
    backgroundColor: "#ffffff",
    margin: 16,
    padding: 16,
    borderRadius: 14,
    elevation: 2,
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
  },
disabledBtn: {
  opacity: 0.5,
},

disabledText: {
  color: "#a8a8a8",
},

avatar: {
  width: 44,
  height: 44,
  borderRadius: 22,
  backgroundColor: "#e8eef3",
  marginRight: 12,
  tintColor:'#fff'
},


  name: {
    fontSize: 16,
    fontWeight: "600",
  },

  orderId: {
    color: "#888",
    marginTop: 2,
  },

  addressRow: {
    marginTop: 12,
  },

  address: {
    color: "#444",
    lineHeight: 20,
  },

  // mapBtn: {
  //   marginTop: 12,
  //   borderWidth: 1,
  //   borderColor: "#e3e3e3",
  //   borderRadius: 10,
  //   paddingVertical: 10,
  //   alignItems: "center",
  // },

  mapText: {
    color: "#1a73e8",
    fontWeight: "500",
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 12,
  },

  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  infoBox: {
    width: "48%",
    backgroundColor: "#f6f7f9",
    padding: 12,
    borderRadius: 12,
  },

  infoLabel: {
    color: "#777",
    fontSize: 13,
  },

  infoValue: {
    fontWeight: "600",
    marginTop: 4,
  },

  cartHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  addBtn: {
    borderWidth: 1,
    borderColor: "#ddd",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },

  addText: {
    fontWeight: "500",
  },

  cartItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },

  cartName: {
    fontWeight: "600",
  },
  editHint: {
  fontSize: 11,
  color: "#9e9e9e",
  marginTop: 4,
},


  cartQty: {
    color: "#777",
    marginTop: 4,
  },

  cartPrice: {
    fontWeight: "600",
    color: "#1a73e8",
  },

  totalCard: {
    margin: 16,
    padding: 16,
    backgroundColor: "#ffffff",
    borderRadius: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    elevation: 2,
  },

  totalLabel: {
    fontSize: 16,
    fontWeight: "600",
  },

  totalAmount: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1a73e8",
  },
  actionsRow: {
  flexDirection: "row",
  flexWrap: "wrap",
  justifyContent: "space-between",
},

actionBtn: {
  width: "48%",
  paddingVertical: 14,
  borderRadius: 12,
  alignItems: "center",
  marginBottom: 12,
},

actionText: {
  color: "#ffffff",
  fontWeight: "600",
  fontSize: 15,
},

acceptBtn: {
  backgroundColor: "#2ecc71",
},

startBtn: {
  backgroundColor: "#8fd3f4",
},

reachedBtn: {
  backgroundColor: "#9bbcf5",
},

dropBtn: {
  backgroundColor: "#f6c667",
},

cancelBtn: {
  marginTop: 6,
  paddingVertical: 14,
  borderRadius: 12,
  backgroundColor: "#e74c3c",
  alignItems: "center",
},

cancelText: {
  color: "#ffffff",
  fontWeight: "600",
  fontSize: 15,
},

footer: {
  position: "absolute",
  bottom: 0,
  left: 0,
  right: 0,
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "space-between",
  paddingHorizontal: 16,
  paddingVertical: 14,
  backgroundColor: "#ffffff",
  borderTopWidth: 1,
  borderTopColor: "#eee",
  elevation: 10,
},

footerLabel: {
  color: "#777",
  fontSize: 13,
},

footerAmount: {
  fontSize: 18,
  fontWeight: "700",
  color: "#1a73e8",
  marginTop: 2,
},

invoiceBtn: {
  backgroundColor: "#1a73e8",
  paddingHorizontal: 28,
  paddingVertical: 14,
  borderRadius: 14,
},

invoiceText: {
  color: "#ffffff",
  fontWeight: "600",
  fontSize: 15,
},


});
