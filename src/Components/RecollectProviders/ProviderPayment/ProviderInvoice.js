import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
} from "react-native";

export default function InvoiceScreen({ route,navigation }) {
 const { cartItems, weights, invoice, order } = route.params;
 

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* BILL INFO */}
        {/* <View style={styles.savingBanner}>
          <Text style={styles.savingText}>
            {/* Invoice generated on {new Date(invoice.billedAt).toLocaleString()} */}
          {/* </Text> */}
        {/* </View> */} 
{/* CUSTOMER DETAILS */}
  <View style={styles.headerRow}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack?.()}
        >
          <Image
            source={require('../../../../assets/back.png')}
            style={styles.backIcon}
          />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Invoice</Text>

        <View style={{ width: 36 }} />
      </View>

<View style={styles.card}>
  <Text style={styles.title}>Customer Details</Text>

  <Text style={styles.customerName}>{order.fullName}</Text>

  <Text style={styles.addressText}>
    {order.residenceDetails}
    {order.landmark ? `, ${order.landmark}` : ""}
  </Text>

  <View style={styles.typeBadge}>
    <Text style={styles.typeText}>
      {order.type?.toUpperCase()}
    </Text>
  </View>
</View>

        {/* CART ITEMS */}
        <View style={styles.card}>
          <Text style={styles.title}>Order Items</Text>

       {cartItems.map(item => (
  <View key={item.cartId} style={styles.itemRow}>
    <Text style={styles.itemName}>
      {item.typeName} ({item.capturedWeight} kg)
    </Text>
    <Text style={styles.itemPrice}>
      ₹{item.capturedPrice}
    </Text>
  </View>
))}

        </View>

        {/* BILL SUMMARY */}
        <View style={styles.card}>
          <Text style={styles.billTitle}>Bill Summary</Text>

          <View style={styles.billRow}>
            <Text>Subtotal</Text>
            <Text>₹{invoice.subTotal}</Text>
          </View>

          <View style={styles.billRow}>
            <Text>Service Charge</Text>
            <Text>
              {invoice.serviceCharge === 0 ? "FREE" : `₹${invoice.serviceCharge}`}
            </Text>
          </View>

          {invoice.cgstAmount !== null && (
            <View style={styles.billRow}>
              <Text>CGST</Text>
              <Text>₹{invoice.cgstAmount}</Text>
            </View>
          )}

          {invoice.sgstAmount !== null && (
            <View style={styles.billRow}>
              <Text>SGST</Text>
              <Text>₹{invoice.sgstAmount}</Text>
            </View>
          )}

          <View style={styles.divider} />

          <View style={styles.billRow}>
            <Text style={styles.payText}>Total To Pay</Text>
            <Text style={styles.payAmount}>₹{invoice.totalBill}</Text>
          </View>
        </View>

      </ScrollView>

      {/* PAYMENT ACTIONS */}
      <View style={styles.bottomBar}>
        <TouchableOpacity style={[styles.actionBtn, styles.qrBtn]}>
          <Text style={styles.actionText}>Scan QR Code</Text>
        </TouchableOpacity>

        {/* <TouchableOpacity style={[styles.actionBtn, styles.cashBtn]}>
          <Text style={styles.actionText}>Collect Cash</Text>
        </TouchableOpacity> */}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fcefef",
  },
  savingBanner: {
    backgroundColor: "#ffffff",
    padding: 14,
    alignItems: "center",
  },
  savingText: {
    color: "#ffffff",
    fontWeight: "600",
  },
  customerName: {
  fontSize: 16,
  fontWeight: "700",
  marginBottom: 6,
},

addressText: {
  fontSize: 13,
  color: "#2f4f4f",
  lineHeight: 18,
},

typeBadge: {
  alignSelf: "flex-start",
  marginTop: 10,
  backgroundColor: "#E5242C",
  paddingHorizontal: 10,
  paddingVertical: 4,
  borderRadius: 12,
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

typeText: {
  color: "#fff",
  fontSize: 12,
  fontWeight: "700",
},

  card: {
    backgroundColor: "#ffffff",
    margin: 12,
    padding: 16,
    borderRadius: 12,
      // iOS shadow (soft & wide)
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 8 },
  shadowOpacity: 0.10,
  shadowRadius: 14,

  // Android shadow
  elevation: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 10,
  },
  itemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 8,
  },
  itemName: {
    fontSize: 14,
  },
  itemPrice: {
    fontWeight: "700",
  },
  billTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 12,
  },
  billRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 6,
  },
  free: {
    color: "#26a65b",
    fontWeight: "700",
  },
  divider: {
    height: 1,
    backgroundColor: "#eee",
    marginVertical: 10,
  },
  payText: {
    fontSize: 16,
    fontWeight: "700",
  },
  payAmount: {
    fontSize: 18,
    fontWeight: "800",
  },
  greenCard: {
    backgroundColor: "#aaffd9",
  },
  savingTitle: {
    fontWeight: "700",
    marginBottom: 10,
  },
  payBtn: {
    backgroundColor: "#19A463",
    padding: 18,
    borderRadius: 14,
    margin: 12,
    alignItems: "center",
  },
  payBtnText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
  },
  bottomBar: {
  flexDirection: "row",
  padding: 12,
  backgroundColor: "#ffffff",
  marginTop:'2%'
},

actionBtn: {
  flex: 1,
  paddingVertical: 16,
  borderRadius: 14,
  alignItems: "center",
  marginHorizontal: 6,
},

qrBtn: {
  backgroundColor: "#1fa797",
},

cashBtn: {
  backgroundColor: "#128c57",
},

actionText: {
  color: "#fff",
  fontSize: 16,
  fontWeight: "700",
},

});
