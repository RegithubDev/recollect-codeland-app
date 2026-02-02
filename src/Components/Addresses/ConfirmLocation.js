import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from "react-native";
import MapView, { PROVIDER_GOOGLE } from "react-native-maps";
import Geolocation from "@react-native-community/geolocation";
import { GooglePlacesAutocomplete } from "react-native-google-places-autocomplete";

const GOOGLE_API_KEY = "AIzaSyDlNPkq6tsfSF5qaE8yBn8U2HTvqeO1jLo";

const ConfirmPickupLocationScreen = ({ navigation }) => {
  const [region, setRegion] = useState(null);
  const [coords, setCoords] = useState(null);

  /* -------------------- INITIAL LOCATION -------------------- */
  useEffect(() => {
    Geolocation.getCurrentPosition(
      pos => {
        const r = {
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        };
        setRegion(r);
        fetchAddress(r.latitude, r.longitude);
      },
      () => Alert.alert("Error", "Location permission denied"),
      { enableHighAccuracy: true }
    );
  }, []);

  /* -------------------- REVERSE GEOCODE -------------------- */
  const fetchAddress = async (lat, lng) => {
    try {
      const res = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${GOOGLE_API_KEY}`
      );
      const json = await res.json();
      if (json.results?.length) {
        setCoords({
          latitude: lat,
          longitude: lng,
          address: json.results[0].formatted_address,
        });
      }
    } catch (e) {
      console.log("Geocode error", e);
    }
  };

  if (!region) return null;

  return (
    <View style={styles.container}>
      {/* SEARCH BAR */}
      <View style={styles.searchBox}>
        <GooglePlacesAutocomplete
          placeholder="Search your location"
          placeholdertextcolor='#e3d9d9'
          fetchDetails
          onPress={(data, details) => {
            const loc = details.geometry.location;
            const r = {
              latitude: loc.lat,
              longitude: loc.lng,
              latitudeDelta: 0.01,
              longitudeDelta: 0.01,
            };
            setRegion(r);
            fetchAddress(loc.lat, loc.lng);
          }}
          query={{ key: GOOGLE_API_KEY, language: "en" }}
          styles={{
            textInput: styles.searchInput,
            listView: { backgroundColor: "#000" },
          }}
        />
      </View>

      {/* MAP */}
      <MapView
        provider={PROVIDER_GOOGLE}
        style={StyleSheet.absoluteFillObject}
        region={region}
        onRegionChangeComplete={r => {
          setRegion(r);
          fetchAddress(r.latitude, r.longitude);
        }}
        customMapStyle={darkMapStyle}
      />

      {/* CENTER PIN */}
      <View style={styles.centerPin}>
        <View style={styles.pinDot} />
      </View>

      {/* BOTTOM ADDRESS CARD */}
      {coords && (
        <View style={styles.bottomCard}>
          <Text style={styles.pickupText}>Pickup your order from</Text>

          <Text style={styles.addressMain}>
            {coords.address.split(",")[0]}
          </Text>

          <Text style={styles.addressSub}>{coords.address}</Text>

          <TouchableOpacity
            style={styles.addMoreBtn}
            onPress={() =>
              navigation.navigate("AddAddress", { coords })
            }
          >
            <Text style={styles.addMoreText}>
              Add More Address Details
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

export default ConfirmPickupLocationScreen;

/* -------------------- MAP DARK THEME -------------------- */
const darkMapStyle = [
  { elementType: "geometry", stylers: [{ color: "#ffffff" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#9ca3af" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#ffffff" }] },
];

/* -------------------- STYLES -------------------- */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffff",
  },

  searchBox: {
    position: "absolute",
    top: 50,
    left: 16,
    right: 16,
    zIndex: 10,
  },

  searchInput: {
    backgroundColor: "#7f7f7f",
    color: "#ffffff",
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 50,
    fontSize: 16,
  },

  centerPin: {
    position: "absolute",
    top: "50%",
    left: "50%",
    marginLeft: -10,
    marginTop: -20,
  },

  pinDot: {
    width: 20,
    height: 20,
    backgroundColor: "#E5242C",
    borderRadius: 10,
    borderWidth: 3,
    borderColor: "#717171",
  },

  bottomCard: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#ffffff",
    padding: 16,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
      // iOS shadow
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.12,
  shadowRadius: 8,

  // Android shadow
  elevation: 5,
  },

  pickupText: {
    color: "#000000",
    fontSize: 14,
  },

  addressMain: {
    color: "#000000",
    fontSize: 18,
    fontWeight: "700",
    marginTop: 4,
  },

  addressSub: {
    color: "#000000",
    fontSize: 14,
    marginTop: 2,
  },

  addMoreBtn: {
    backgroundColor: "#E5242C",
    paddingVertical: 14,
    borderRadius: 16,
    marginTop: 16,
  },

  addMoreText: {
    textAlign: "center",
    fontWeight: "700",
    fontSize: 16,
    color: "#ffffffff",
  },
});
