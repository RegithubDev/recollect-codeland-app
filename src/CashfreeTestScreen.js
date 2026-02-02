import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import axios from 'axios';

import {
  CFPaymentGatewayService,
} from 'react-native-cashfree-pg-sdk';

import {
  CFDropCheckoutPayment,
  CFEnvironment,
  CFPaymentComponentBuilder,
  CFPaymentModes,
  CFSession,
  CFThemeBuilder
} from 'cashfree-pg-api-contract';

import AsyncStorage from '@react-native-async-storage/async-storage';

export default function CashfreeTestScreen() {
  const [orderData, setOrderData] = useState(null);
  const [loading, setLoading] = useState(false);

  /* -------------------- CASHFREE CALLBACK -------------------- */
  useEffect(() => {
    CFPaymentGatewayService.setCallback({
      onVerify: orderID => {
        Alert.alert('Payment Success', `Order ID: ${orderID}`);
      },
      onError: (error, orderID) => {
        Alert.alert('Payment Failed', error?.message || 'Something went wrong');
      },
    });

    return () => CFPaymentGatewayService.removeCallback();
  }, []);

  /* -------------------- CREATE ORDER -------------------- */
  const createOrder = async () => {
    const phone = await AsyncStorage.getItem('phone');
    const customerId = await AsyncStorage.getItem('customerId');
    try {
      const res = await axios.post(
        'https://sandbox.cashfree.com/pg/orders',
        {
          order_currency: 'INR',
          order_amount: 13.98,
          customer_details: {
            customer_id: customerId,
            customer_phone: phone,
          },
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'x-api-version': '2025-01-01',
            'x-client-id': 'TEST10975117b836d39b1b2ecdee275871157901',
            'x-client-secret':
              'cfsk_ma_test_afbbd9bbdb4f7b1ba9b661de7736ad93_3c298bf8',
          },
        },
      );

      setOrderData(res.data);
      console.log("Create Order Response: ",res.data);
    } catch (err) {
      console.log("Create Order Error: ", err);
      Alert.alert('Error', 'Failed to create order');
    } finally {
      setLoading(false);
    }
  };

  /* -------------------- PROCEED TO PAY -------------------- */
  const proceedToPay = () => {
    if (!orderData?.order_id || !orderData?.payment_session_id) {
      Alert.alert('Error', 'Order data missing');
      return;
    }

    try {

      // const session = new CFSession(
      //     orderData.payment_session_id,
      //     orderData.order_id,
      //     CFEnvironment.SANDBOX
      // );
      // const paymentModes = new CFPaymentComponentBuilder()
      //     .add(CFPaymentModes.CARD)
      //     .add(CFPaymentModes.UPI)
      //     .add(CFPaymentModes.NB)
      //     .add(CFPaymentModes.WALLET)
      //     .build();
      // const theme = new CFThemeBuilder()
      //     .setNavigationBarBackgroundColor('#E5242C')
      //     .setNavigationBarTextColor('#FFFFFF')
      //     .setButtonBackgroundColor('#E5242C')
      //     .setButtonTextColor('#FFFFFF')
      //     .setPrimaryTextColor('#212121')
      //     .setSecondaryTextColor('#757575')
      //     .build();
      //
      // const dropPayment = new CFDropCheckoutPayment(
      //     session,
      //     paymentModes,
      //     theme,
      // );
      // console.log(JSON.stringify(dropPayment));
      // CFPaymentGatewayService.doPayment(dropPayment);
      const session = new CFSession(
        orderData.payment_session_id,
        orderData.order_id,
        CFEnvironment.SANDBOX
      );

      CFPaymentGatewayService.doWebPayment(session);
    } catch (e) {
      console.log('Cashfree SDK Error:', e);
      Alert.alert('Error', 'Unable to start payment');
    }
  };

  /* -------------------- CHECK STATUS -------------------- */
  const checkStatus = async () => {
    if (!orderData) {
      Alert.alert('Error', 'Create order first');
      return;
    }

    try {
      setLoading(true);

      const res = await axios.get(
        `https://sandbox.cashfree.com/pg/orders/${orderData.order_id}`,
        {
          headers: {
            'x-api-version': '2025-01-01',
            'x-client-id': 'TEST10975117b836d39b1b2ecdee275871157901',
            'x-client-secret':
              'cfsk_ma_test_afbbd9bbdb4f7b1ba9b661de7736ad93_3c298bf8',
          },
        },
      );

      console.log("Check Order Status Response: ",res.data);
      Alert.alert('Order Status', `Status: ${res.data.order_status}`);
    } catch (err) {
      console.log("Check Order Status Error: ",res.data);
      Alert.alert('Error', 'Failed to fetch status');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Cashfree Test Page</Text>

      <TouchableOpacity
        style={styles.button}
        onPress={createOrder}
        disabled={loading}
      >
        <Text style={styles.buttonText}>Create Order</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.button, !orderData && styles.disabledButton]}
        onPress={proceedToPay}
        disabled={!orderData}
      >
        <Text style={styles.buttonText}>Proceed to Pay</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.button, !orderData && styles.disabledButton]}
        onPress={checkStatus}
        disabled={!orderData}
      >
        <Text style={styles.buttonText}>Check Status</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
    backgroundColor: "#fdf9f9"
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 24,
  },
  button: {
    tintColor:'#E5242C',
    backgroundColor: "#E5242C",
    borderColor: "#E5242C",
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 16,
    alignItems: 'center',
  },
  disabledButton: {
    opacity: 0.5,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '700',
  },
  orderId: {
    marginTop: 16,
    textAlign: 'center',
    fontWeight: '600',
  },
});