import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  Image,
  StyleSheet,
} from "react-native";
import LinearGradient from "react-native-linear-gradient";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { buildBioWasteIcon, getBioWasteCategories } from "../../../services/auth";



const TOKEN_KEY = "tempToken";
const GRADIENTS = {
  yellow: ["#84bda9ff", "#84bda9ff"],
};

export default function SelectDHWasteScreen({ navigation, route }) {
  const [categories, setCategories] = useState([]);
  const [activeCategoryId, setActiveCategoryId] = useState(null);
  const [selectedItems, setSelectedItems] = useState([]);
const { address, localBodyId } = route.params || {};
console.log("DHWASTE localBodyId:", localBodyId);



  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const token = await AsyncStorage.getItem(TOKEN_KEY);
      const data = await getBioWasteCategories(token);

      setCategories(data);
      if (data.length > 0) setActiveCategoryId(data[0].id);
    } catch {
      console.log("Failed to load categories");
    }
  };

  const toggleItem = (id) => {
    setSelectedItems((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const activeCategory = categories.find((c) => c.id === activeCategoryId);

  const selectedItemObjects = categories
    .flatMap((cat) => cat.types || [])
    .filter((item) => selectedItems.includes(item.id));

  return (
    <SafeAreaView style={styles.container}>
      {/* HEADER */}
      <View style={styles.headerRow}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Image
            source={require("../../../../assets/back.png")}
            style={styles.avatarImage}
          />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Select your item</Text>
      </View>

      {/* PRICE BANNER */}
      <LinearGradient colors={["#B777F2", "#8B4FD9"]} style={styles.priceBanner}>
        <Text style={styles.bannerText}>
          Domestic Hazardous Waste{"\n"}(incl Sanitary)
        </Text>

        <Text style={styles.priceText}>
          ₹45 <Text style={styles.gst}>+gst{"\n"}/kg</Text>
        </Text>
      </LinearGradient>

      {/* CONTENT */}
      <View style={styles.content}>
        {/* LEFT CATEGORIES */}
        <View style={styles.categories}>
     {/* CATEGORIES (HORIZONTAL) */}
<ScrollView
  horizontal
  showsHorizontalScrollIndicator={false}
  style={{ marginBottom: 26 }}
>
  {categories.map((cat) => (
    <TouchableOpacity
      key={cat.id}
      onPress={() => setActiveCategoryId(cat.id)}
      style={[
        styles.categoryBox,
        { opacity: activeCategoryId === cat.id ? 1 : 0.35 },
      ]}
    >
      <Image
        source={require("../../../../assets/hazard.png")}
        style={styles.categoryIcon}
      />

      <Text style={styles.catText}>
        {cat.category}
      </Text>
    </TouchableOpacity>
  ))}
</ScrollView>

        </View>

        {/* ITEMS */}
        <ScrollView vertical showsVerticalScrollIndicator={true}

  style={{ marginBottom: '28%' }}>
          {activeCategory?.types?.map((item) => (
            <LinearGradient key={item.id} colors={GRADIENTS.yellow} style={styles.itemCard}>
              <Image
                source={{ uri: buildBioWasteIcon(item.icon) }}
                style={styles.itemImage}
              />

              <View style={styles.itemTextContainer}>
                <Text style={styles.itemLabel}>{item.name}</Text>
              </View>

              <TouchableOpacity onPress={() => toggleItem(item.id)}>
                <View
                  style={[
                    styles.checkCircle,
                    selectedItems.includes(item.id) && styles.checkCircleSelected,
                  ]}
                >
                  {selectedItems.includes(item.id) && (
                    <Image
                      source={require("../../../../assets/check.png")}
                      style={styles.checkIcon}
                    />
                  )}
                </View>
              </TouchableOpacity>
            </LinearGradient>
          ))}
        </ScrollView>
      </View>

      {/* FOOTER */}
      {selectedItems.length > 0 && (
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Total {selectedItems.length} Items
          </Text>

          <TouchableOpacity
            style={styles.nextButton}
            onPress={() =>
              navigation.navigate("ConfirmPickup", {
                selectedItems: selectedItemObjects,
                address: route.params?.address,
                 serviceType: "biowaste",
                  localBodyId,
              })
            }
          >
            <Text style={styles.nextText}>Next</Text>
            <Text style={styles.arrow}>››</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fdf9f9',
  },

headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
   marginTop:'10%',
    paddingBottom: 18,
  },
  backButton: {
    paddingRight: 10,
    paddingVertical: 4,
  },
    avatarImage: {
    width: 30,
    height: 30,
    resizeMode: 'contain',
    tintColor:'#E5242C'
  },
itemTextContainer: {
  flex: 1,
  justifyContent: 'center',
},

itemLabel: {
  fontSize: 18,
  fontWeight: '800',
  color: 'rgb(255, 255, 255)',
},

scrapPrice: {
  fontSize: 14,
  fontWeight: '600',
  color: '#262626ff',
  marginTop: 4,
},


  headerTitle: {
    fontSize: 22,
    color: 'rgb(0, 0, 0)',
    fontFamily: 'Poppins-SemiBold',
  },
categoryBox: {
  borderRadius: 18,
  paddingVertical: 16,
  paddingHorizontal: 14,
  alignItems: 'center',
  justifyContent: 'center',
  marginRight: 12,
  backgroundColor: '#fe8c90',
},


scrapToggle: {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
  marginBottom: 12,
},

scrapTab: {
  paddingHorizontal: 16,
  paddingVertical: 6,
},

scrapTabActive: {
  borderBottomWidth: 2,
  borderBottomColor: '#E5242C',
},

scrapTabText: {
  color: '#9CA3AF',
  fontSize: 16,
  fontWeight: '600',
},

scrapTabTextActive: {
  color: '#FFFFFF',
},

scrapDivider: {
  width: 1,
  height: 18,
  backgroundColor: '#444',
  marginHorizontal: 12,
},

hazardCircle: {
  width: 36,
  height: 36,
  borderRadius: 18,
  backgroundColor: '#fff',
  alignItems: 'center',
  justifyContent: 'center',
  marginBottom: 6,
},
checkCircle: {
  width: 26,
  height: 26,
  borderRadius: 13,
  borderWidth: 2,
  borderColor: '#d4d2d2',
  alignItems: 'center',
  justifyContent: 'center',
},

checkCircleSelected: {
  backgroundColor: '#0f0f0f', // ✅ blue filled circle
  borderColor: '#2d2d2d',
},

checkIcon: {
  width: 14,
  height: 14,
  resizeMode: 'contain',
  tintColor: '#fff',
},


categoryIcon: {
  width: 20,
  height: 20,
  resizeMode: 'contain',
  tintColor: '#000', // 🔥 makes hazard icon black
},

catText: {
  fontSize: 12,
  fontWeight: '700',
  textAlign: 'center',
  color: '#000',
},


  priceBanner: {
    marginHorizontal: 16,
    borderRadius: 14,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  bannerText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },

  priceText: {
    color: '#fff',
    fontSize: 28,
    fontWeight: '700',
    textAlign: 'right',
  },

  gst: {
    fontSize: 14,
  },

 content: {
  flex: 1,            
  flexDirection: 'column', 
  paddingTop: 28,
  paddingHorizontal: 12,
},

  catText: {
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },

  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    // alignSelf: 'center',  
    borderRadius: 22,
    padding: 18,
    marginBottom: 14,
    width: 360,
  },

  itemImage: {
    width: 60,
    height: 60,
    resizeMode: 'contain',
    marginRight: 14,
  },

  // itemLabel: {
  //   flex: 1,
  //   fontSize: 18,
  //   fontWeight: '600',
  //   color: '#000',
  // },

  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#000',
  },

  radioSelected: {
    backgroundColor: '#000',
  },
  footer: {
  position: 'absolute',
  bottom: 0,
  left: 0,
  right: 0,
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
  paddingHorizontal: 20,
  paddingVertical: 26,
  backgroundColor: '#909090',
  borderTopLeftRadius: 24,
  borderTopRightRadius: 24,
},

footerText: {
  color: '#ffffffff',
  fontSize: 18,
  fontWeight: '700',
},

nextButton: {
  flexDirection: 'row',
  alignItems: 'center',
  backgroundColor: '#E5242C',
  paddingHorizontal: 24,
  paddingVertical: 12,
  borderRadius: 28,
},

nextText: {
  fontSize: 18,
  fontWeight: '700',
  color: '#ffffff',
  marginRight: 6,
},

arrow: {
  fontSize: 22,
  fontWeight: '900',
  color: '#ffffff',
},

});