import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import HomeScreen from '../Components/HomeScreen/home';
import ProfileScreen from '../Components/Profile/Profile';
import WalletScreen from '../Components/Profile/Wallet/wallet';
import MyOrdersScreen from '../Components/OrderHistory/OrderHistory';
import CashfreeTestScreen from '../CashfreeTestScreen';
import CashfreeQrPaymentScreen from "../CashfreeQrPaymentScreen";

const Tab = createBottomTabNavigator();


const BottomTabsNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,

        // Transparent tab bar
        tabBarStyle: {
          position: 'absolute',
          backgroundColor: '#0B0F0C',
          borderTopWidth: 0,
          height: 72,
        
        },

        tabBarBackground: () => (
          <View style={styles.glowContainer} />
        ),

        tabBarActiveTintColor: '#E5242C',
        tabBarInactiveTintColor: '#000000',

        tabBarLabelStyle: {
          fontSize: 11,
          fontFamily: 'Poppins-Medium',
          marginBottom: 2,
        },

        tabBarIcon: ({ focused }) => {
          let iconSource;

          if (route.name === 'Home') {
            iconSource = focused
              ? require('../../assets/homefill.png')
              : require('../../assets/homeout.png');
          } else if (route.name === 'Wallet') {
            iconSource = focused
              ? require('../../assets/walletfill.png')
              : require('../../assets/walletout.png');
          } else if (route.name === 'History') {
            iconSource = focused
              ? require('../../assets/historyfill.png')
              : require('../../assets/historyout.png');
          } else if (route.name === 'Profile') {
            iconSource = focused
              ? require('../../assets/profileuserfil.png')
              : require('../../assets/user.png');
          }

          return (
            <Image
              source={iconSource}
              style={{
                width: 26,
                height: 26,
                resizeMode: 'contain',
              }}
            />
          );
        },
      })}
    >
      <Tab.Screen name="payment" component={CashfreeTestScreen} />
      <Tab.Screen name="QR" component={CashfreeQrPaymentScreen} />
      <Tab.Screen name="History" component={MyOrdersScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
};




export default BottomTabsNavigator;

const styles = StyleSheet.create({
  glowContainer: {
    flex: 1,
    backgroundColor: '#ffffff',

    // 🌿 Green glow
    shadowColor: '#E5242C',
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.35,
    shadowRadius: 18,

    // Android glow
    elevation: 20,
  },
});
