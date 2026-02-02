import React, { useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Image,
    Alert,
    Modal,
} from 'react-native';
import axios from 'axios';

export default function CashfreeQrPaymentScreen() {
    const [loading, setLoading] = useState(false);
    const [qrBase64, setQrBase64] = useState(null);
    const [orderId, setOrderId] = useState(null);
    const [cfPaymentId, setCfPaymentId] = useState(null);
    const [showQrModal, setShowQrModal] = useState(false);

    /* -------------------- START QR PAYMENT FLOW -------------------- */
    const startQrPaymentFlow = async () => {
        try {
            setLoading(true);

            // Create Order
            const orderRes = await axios.post(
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
                        'x-client-id': 'TEST10975117b836d39b1b2ecdee275871157901',
                        'x-client-secret':
                            'cfsk_ma_test_afbbd9bbdb4f7b1ba9b661de7736ad93_3c298bf8',
                    },
                }
            );

            const order = orderRes.data;
            setOrderId(order.order_id);

            // Generate QR Code
            const qrRes = await axios.post(
                'https://sandbox.cashfree.com/pg/orders/sessions',
                {
                    payment_session_id: order.payment_session_id,
                    payment_method: {
                        upi: { channel: 'qrcode' },
                    },
                },
                {
                    headers: {
                        'Content-Type': 'application/json',
                        'x-api-version': '2025-01-01',
                    },
                }
            );

            setQrBase64(qrRes.data.data.payload.qrcode);
            setCfPaymentId(qrRes.data.cf_payment_id);
            setShowQrModal(true);
            setLoading(false);

        } catch (error) {
            console.log('QR Payment Flow Error:', error);
            Alert.alert('Error', 'Unable to start QR payment');
            setLoading(false);
        }
    };

    /* -------------------- CHECK PAYMENT STATUS -------------------- */
    const checkQrPaymentStatus = async () => {
        if (!orderId || !cfPaymentId) {
            Alert.alert('Error', 'Payment not initiated');
            return;
        }

        try {
            const res = await axios.get(
                `https://sandbox.cashfree.com/pg/orders/${orderId}/payments/${cfPaymentId}`,
                {
                    headers: {
                        'x-api-version': '2025-01-01',
                        'x-client-id': 'TEST10975117b836d39b1b2ecdee275871157901',
                        'x-client-secret':
                            'cfsk_ma_test_afbbd9bbdb4f7b1ba9b661de7736ad93_3c298bf8',
                    },
                }
            );

            const status = res.data.payment_status;

            if (status === 'SUCCESS') {
                Alert.alert('Payment Successful');
                setShowQrModal(false);
            } else if (status === 'FAILED') {
                Alert.alert('Payment Failed');
            } else {
                Alert.alert('Payment Pending', status);
            }
        } catch (error) {
            console.log('Status Check Error:', error);
            Alert.alert('Error', 'Unable to fetch payment status');
        }
    };

    /* -------------------- UI -------------------- */
    return (
        <View style={styles.container}>

            <TouchableOpacity
                style={[styles.button, loading && styles.disabled]}
                onPress={startQrPaymentFlow}
                disabled={loading}
            >
                <Text style={styles.buttonText}>
                    {loading ? 'Generating QR...' : 'Pay via UPI QR'}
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
                            Scan using any UPI app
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

/* -------------------- STYLES -------------------- */
const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        padding: 24,
        backgroundColor: '#fdf9f9',
    },
    title: {
        fontSize: 20,
        fontWeight: '700',
        textAlign: 'center',
        marginBottom: 20,
    },
    button: {
        backgroundColor: '#E5242C',
        paddingVertical: 14,
        paddingHorizontal: 14,
        borderRadius: 12,
        marginBottom: 16,
        alignItems: 'center',
    },
    disabled: {
        opacity: 0.6,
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