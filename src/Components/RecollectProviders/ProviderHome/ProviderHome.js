import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  TextInput,
  FlatList,
  Image,Alert 
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { getAssignableOrders, selfAssignOrder } from "../../../services/Providerauth/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "@react-navigation/native";



export default function ProviderHome({navigation}) {
  const [orders, setOrders] = useState([]);
const [loading, setLoading] = useState(true);
const [providerName, setProviderName] = useState("");
const [greeting, setGreeting] = useState("");
const [orderCount, setOrderCount] = useState(0);


useFocusEffect(
  useCallback(() => {
    const loadData = async () => {
      const name = await AsyncStorage.getItem("providerName");
      setProviderName(name || "");

      const hour = new Date().getHours();

      if (hour >= 5 && hour < 12) {
        setGreeting("Good Morning");
      } else if (hour >= 12 && hour < 17) {
        setGreeting("Good Afternoon");
      } else if (hour >= 17 && hour <= 23) {
        setGreeting("Good Evening");
      } else {
        setGreeting("Hello");
      }

      fetchOrders();
    };

    loadData();

    // cleanup optional
    return () => {};
  }, [])
);

const handleAcceptOrder = async (id) => {
  try {
    setLoading(true);

    const res = await selfAssignOrder(id);
    console.log("ACCEPT RESPONSE:", res.data);

    Alert.alert(
      "Success",
      "Order accepted successfully.",
      [{ text: "OK" }]
    );

    fetchOrders();   // refresh orders
  } catch (err) {
    console.log("ACCEPT ERROR:", err?.response?.data || err);

    Alert.alert(
      "Failed",
      err?.response?.data?.error || "Something went wrong. Please try again."
    );
  } finally {
    setLoading(false);
  }
};





const fetchOrders = async () => {
  try {
    const res = await getAssignableOrders();
    console.log("orderlistresponse:",res);
     const count = res?.data?.data?.totalElements || 0;
    setOrders(res.data?.data?.content || []);
    setOrderCount(count);
  } catch (err) {
    console.log("ORDER LIST ERROR", err?.response?.data || err);
  } finally {
    setLoading(false);
  }
};

  const renderOrder = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
   <Text style={styles.cardTitle}>{item.fullName}</Text>

        <View style={styles.badge}>
        <Text style={styles.badgeText}>{item.status}</Text>
        </View>
      </View>

     <Text style={styles.orderId}>Order {item.code}</Text>

      <View style={styles.row}>
       <Image
                   source={require('../../../../assets/locate.png')}
                   style={styles.orderIcon}
                 />
        {/* <Text style={styles.detailText}>{item.address}</Text> */}
        <Text style={styles.detailText}>
  {item.residenceDetails} {item.landmark}
</Text>
      </View>

      <View style={styles.row}>
        <Image
                   source={require('../../../../assets/menu.png')}
                   style={styles.orderIcon}
                 />
       <Text style={styles.detailText}>{item.type}</Text>
      </View>

      <View style={styles.row}>
        <Image
                   source={require('../../../../assets/calender.png')}
                   style={styles.orderIcon}
                 />
       <Text style={styles.detailText}>{item.scheduleDate}</Text>
      </View>

    <View style={styles.buttonRowCenter}>
  <TouchableOpacity
    onPress={() =>
      navigation.navigate("ProviderDetails", { orderId: item.id })
    }
    style={styles.outlineBtnCenter}
  >
    <Text style={styles.outlineText}>View Details</Text>
  </TouchableOpacity>
</View>

    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <View>
         <Text style={styles.smallText}>{greeting},</Text>

     <Text style={styles.name}>{providerName}</Text>

        </View>

        <TouchableOpacity style={styles.bell}>
        <Image
                   source={require('../../../../assets/notification.png')}
                   style={styles.orderIcon}
                 />
        </TouchableOpacity>
      </View>

      {/* STATS */}
      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Pending</Text>
          <Text style={styles.statNumber}>2</Text>
        </View>

        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Active</Text>
          <Text style={styles.statNumber}>2</Text>
        </View>
      </View>

      {/* SEARCH BAR */}
      <View style={styles.searchBox}>
        <Image
                   source={require('../../../../assets/search.png')}
                   style={styles.searchicon}
                 />
        <TextInput
          placeholder="Search orders..."
          style={styles.searchInput}
        />
        {/* <TouchableOpacity style={styles.filterBtn}>
          <Ionicons name="filter-outline" size={20} color="#1a1a1a" />
        </TouchableOpacity> */}
      </View>

      {/* ORDER LIST */}
      <View style={styles.listHeader}>
        <Text style={styles.sectionTitle}>Order Requests</Text>
       <Text style={styles.count}>{orderCount} orders</Text>

      </View>

     <FlatList
  data={orders}
  keyExtractor={(item) => item.id}
  renderItem={renderOrder}
  contentContainerStyle={{ paddingBottom: 100, flexGrow: 1 }}
  showsVerticalScrollIndicator={false}

  ListEmptyComponent={
    !loading && (
      <View style={{ alignItems: "center", marginTop: 40 }}>
        <Text style={{ fontSize: 16, color: "#777" }}>
          No orders...
        </Text>
      </View>
    )
  }
/>


    
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fcefef" },

  header: {
    backgroundColor: "#E5242C",
    padding: 40,
    paddingBottom: 70,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
buttonRowCenter: {
  marginTop: 14,
  alignItems: "center",
},
outlineBtnCenter: {
  borderWidth: 1.5,
  borderColor: "#E5242C",
  borderRadius: 14,
  paddingVertical: 12,
  paddingHorizontal: 30,
  alignItems: "center",
  backgroundColor:'#E5242C',
  color:'#fff'
},

  smallText: { color: "#E8FFF1" },
  name: { color: "#fff", fontWeight: "bold", fontSize: 22 },

  bell: {
    backgroundColor: "#fcefef",
    padding: 10,
    borderRadius: 30
  },
  bellIcon: {
    width: 22,
    height: 22,
    tintColor: '#E5242C',
  },
  orderIcon:{
 width: 18,
    height: 18,
    tintColor: '#E5242C',
  },
  searchicon:{
 width: 18,
    height: 18,
    tintColor: '#000000ff',
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: -45,
    paddingHorizontal: 20
  },

statBox: {
  flex: 1,
  backgroundColor: "#ffffff",
  borderColor: "#E5242C",
  marginHorizontal: 6,
  borderRadius: 20,
  padding: 18,
  borderWidth: 1.5,

  // iOS shadow
  shadowColor: "#000",
  shadowOffset: { width: 0, height: 6 },
  shadowOpacity: 0.25,
  shadowRadius: 10,

  // Android shadow
  elevation: 6,
},


  statLabel: { color: "#000000" },
  statNumber: { color: "#000000", fontSize: 22, fontWeight: "bold" },

  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    margin: 20,
    backgroundColor: "#fff",
    borderRadius: 20,
    paddingHorizontal: 14,
    elevation: 4
  },

  searchInput: { flex: 1, marginLeft: 10 },

  filterBtn: {
    backgroundColor: "#F3F6F8",
    padding: 10,
    borderRadius: 12
  },

  listHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 20
  },

  sectionTitle: { fontWeight: "bold", fontSize: 20, color: "rgb(30, 30, 30)"  },
  count: { color: "rgb(34, 34, 34)" },

  card: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 20,
    padding: 16,
    elevation: 4
  },

  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },

  cardTitle: { fontWeight: "bold", fontSize: 16 },

  badge: {
    backgroundColor: "#FFF5D9",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12
  },

  badgeText: { color: "#D8A000", fontWeight: "600" },

  orderId: { color: "#6d7885", marginBottom: 6 },

  row: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 2
  },

  detailText: {
    marginLeft: 8,
    color: "#495566"
  },

  buttonRow: {
    flexDirection: "row",
    marginTop: 14
  },

  acceptBtn: {
    flex: 1,
    backgroundColor: "#E5242C",
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: "center",
    marginRight: 10
  },

  acceptText: { color: "#fff", fontWeight: "bold" },

  outlineBtn: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: "#E5242C",
    borderRadius: 14,
    paddingHorizontal: 14
  },

  outlineText: { color: "#ffffff", marginRight: 4, fontWeight: "600" },

  bottomBar: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingVertical: 10,
    backgroundColor: "#fff",
    elevation: 6
  },

  navItem: { alignItems: "center" },
  navActive: { color: "#E5242C", fontWeight: "bold" },
  navText: { color: "#8b98a8" }
});
