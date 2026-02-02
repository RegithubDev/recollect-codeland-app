import React, { useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Image,
    Alert,
    Modal
} from 'react-native';
import axios from 'axios';

export default function CashfreeQrPaymentScreen() {
    const [orderData, setOrderData] = useState(null);
    const [qrBase64, setQrBase64] = useState(null);
    const [loading, setLoading] = useState(false);
    const [cfPaymentId, setCfPaymentId] = useState(null);
    const [showQrModal, setShowQrModal] = useState(false);

    /* -------------------- CREATE ORDER -------------------- */
    const createOrder = async () => {
        try {
            setLoading(true);

            const res = await axios.post(
                'https://sandbox.cashfree.com/pg/orders',
                {
                    order_currency: 'INR',
                    order_amount: 13.98,
                    customer_details: {
                        customer_id: 'QR_TEST_USER',
                        customer_phone: '9999999999',
                    },
                },
                {
                    headers: {
                        'Content-Type': 'application/json',
                        'x-api-version': '2025-01-01',
                        'x-client-id': 'TEST1097390178e9cab57902ad7d3caa10937901',
                        'x-client-secret':
                            'cfsk_ma_test_e7ebd7fb5f70bae8b3b1704e6e64c160_0d17c2db',
                    },
                },
            );

            setOrderData(res.data);
            Alert.alert('Order Created', res.data.order_id);
        } catch (e) {
            console.log('Create Order Error', e);
            Alert.alert('Error', 'Unable to create order');
        } finally {
            setLoading(false);
        }
    };

    /* -------------------- CREATE QR PAYMENT SESSION -------------------- */
    const generateQrCode = async () => {
        try {
            const res = await axios.post(
                'https://sandbox.cashfree.com/pg/orders/sessions',
                {
                    payment_session_id: orderData.payment_session_id,
                    payment_method: {
                        upi: { channel: 'qrcode' },
                    },
                },
                {
                    headers: {
                        'Content-Type': 'application/json',
                        'x-api-version': '2025-01-01',
                    },
                },
            );

            console.log('Generated QR', res.data.data.payload["qrcode"]);
            setQrBase64(res.data.data.payload["qrcode"]);
            setCfPaymentId(res.data["cf_payment_id"]);
            setShowQrModal(true);
            console.log("CF Payment id", res.data["cf_payment_id"]);
            console.log('Generated QR Response', res.data.data);
        } catch (e) {
            console.log('Generated QR Status Error', e);
            Alert.alert('Error', 'QR generation failed'+e);
        }
    };

    /* -------------------- CHECK STATUS -------------------- */
    const checkQrPaymentStatus = async () => {
        if (!orderData?.order_id || !cfPaymentId) {
            Alert.alert('Error', 'Payment not initiated');
            return;
        }

        try {
            const res = await axios.get(
                `https://sandbox.cashfree.com/pg/orders/${orderData.order_id}/payments/${cfPaymentId}`,
                {
                    headers: {
                        'x-api-version': '2025-01-01',
                        'x-client-id': 'TEST1097390178e9cab57902ad7d3caa10937901',
                        'x-client-secret':
                            'cfsk_ma_test_e7ebd7fb5f70bae8b3b1704e6e64c160_0d17c2db',
                    },
                },
            );

            console.log('Payment Status Response:', res.data);

            const status = res.data.payment_status;

            if (status === 'SUCCESS') {
                Alert.alert('Payment Successful');
            } else if (status === 'FAILED') {
                Alert.alert('Payment Failed');
            } else {
                Alert.alert('Payment Pending', status);
            }
        } catch (e) {
            console.log('Status Check Error', e);
            Alert.alert('Error', 'Unable to fetch payment status');
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>UPI QR Payment</Text>

            <TouchableOpacity
                style={styles.button}
                onPress={createOrder}
                disabled={loading}
            >
                <Text style={styles.buttonText}>Create Order</Text>
            </TouchableOpacity>

            <TouchableOpacity
                style={[
                    styles.button,
                    !orderData && styles.disabled,
                ]}
                onPress={generateQrCode}
                disabled={!orderData}
            >
                <Text style={styles.buttonText}>
                    Generate QR Code
                </Text>
            </TouchableOpacity>

            <Modal
                visible={showQrModal}
                transparent
                animationType="slide"
                onRequestClose={() => setShowQrModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Scan & Pay</Text>

                        {qrBase64 && (
                            <Image
                                style={styles.qr}
                                source={{ uri: qrBase64 }}
                            />
                        )}

                        <Text style={styles.scanText}>
                            Use any UPI app to complete payment
                        </Text>

                        <TouchableOpacity
                            style={styles.button}
                            onPress={checkQrPaymentStatus}
                        >
                            <Text style={styles.buttonText}>
                                Check Payment Status
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.closeBtn}
                            onPress={() => setShowQrModal(false)}
                        >
                            <Text style={styles.closeText}>Close</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        padding: 24,
        backgroundColor: "#fdf9f9"
    },
    title: {
        fontSize: 20,
        fontWeight: '700',
        textAlign: 'center',
        marginBottom: 20,
    },
    button: {
        tintColor:'#E5242C',
        backgroundColor: "#E5242C",
        borderColor: "#E5242C",
        paddingVertical: 14,
        paddingHorizontal:14,
        borderRadius: 12,
        marginBottom: 16,
        alignItems: 'center',
    },
    disabled: {
        opacity: 0.5,
    },
    buttonText: {
        color: '#fff',
        fontWeight: '700',
    },
    scanText: {
        textAlign: 'center',
        marginVertical: 12,
        fontWeight: '600',
    },
    qr: {
        width: 240,
        height: 240,
        alignSelf: 'center',
        marginVertical: 12,
    },
    statusBtn: {
        marginTop: 12,
        alignSelf: 'center',
    },
    statusText: {
        color: '#2563EB',
        fontWeight: '700',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContent: {
        width: '85%',
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 20,
        alignItems: 'center',
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: '700',
        marginBottom: 12,
    },
    closeBtn: {
        marginTop: 16,
    },
    closeText: {
        color: '#E5242C',
        fontWeight: '700',
    },
});
