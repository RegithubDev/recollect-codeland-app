import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import axios from 'axios';

import {
  CFPaymentGatewayService,
} from 'react-native-cashfree-pg-sdk';

import {
  CFEnvironment,
  CFSession,
} from 'cashfree-pg-api-contract';

import AsyncStorage from '@react-native-async-storage/async-storage';

export default function CashfreeTestScreen() {
  const [loading, setLoading] = useState(false);

  /* -------------------- CASHFREE CALLBACK -------------------- */
  useEffect(() => {
    CFPaymentGatewayService.setCallback({
      onVerify: async (orderID) => {
        Alert.alert('Payment Success', `Order ID: ${orderID}`);
        await verifyOrder(orderID);
        setLoading(false);
      },
      onError: (error) => {
        Alert.alert(
            'Payment Failed',
            error?.message || 'Something went wrong'
        );
        setLoading(false);
      },
    });

    return () => CFPaymentGatewayService.removeCallback();
  }, []);

  /* -------------------- START PAYMENT FLOW -------------------- */
  const startPaymentFlow = async () => {
    try {
      setLoading(true);

      const phone = await AsyncStorage.getItem('phone');
      const customerId = await AsyncStorage.getItem('customerId');

      // Create Order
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
          }
      );

      const order = res.data;

      // Start Cashfree Web Checkout
      const session = new CFSession(
          order.payment_session_id,
          order.order_id,
          CFEnvironment.SANDBOX
      );

      CFPaymentGatewayService.doWebPayment(session);

    } catch (error) {
      console.log('Payment Flow Error:', error);
      Alert.alert('Error', 'Unable to start payment');
      setLoading(false);
    }
  };

  /* -------------------- VERIFY ORDER STATUS -------------------- */
  const verifyOrder = async (orderId) => {
    try {
      const res = await axios.get(
          `https://sandbox.cashfree.com/pg/orders/${orderId}`,
          {
            headers: {
              'x-api-version': '2025-01-01',
              'x-client-id': 'TEST10975117b836d39b1b2ecdee275871157901',
              'x-client-secret':
                  'cfsk_ma_test_afbbd9bbdb4f7b1ba9b661de7736ad93_3c298bf8',
            },
          }
      );

      Alert.alert(
          'Order Status',
          `Status: ${res.data.order_status}`
      );
    } catch (error) {
      console.log('Verify Order Error:', error);
      Alert.alert('Error', 'Failed to verify payment');
    }
  };

  /* -------------------- UI -------------------- */
  return (
      <View style={styles.container}>

        <TouchableOpacity
            style={[styles.button, loading && styles.disabledButton]}
            onPress={startPaymentFlow}
            disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? 'Processing...' : 'Proceed to pay'}
          </Text>
        </TouchableOpacity>
      </View>
  );
}

/* -------------------- STYLES -------------------- */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
    backgroundColor: '#fdf9f9',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 24,
  },
  button: {
    backgroundColor: '#E5242C',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  disabledButton: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
});