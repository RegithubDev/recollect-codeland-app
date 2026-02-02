import React from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
} from 'react-native';

const CustomAlert = ({
  visible,
  title = 'Alert',
  message,
  image,              // ✅ new prop
  onClose,
  buttonText = 'OK',
}) => {
  return (
    <Modal transparent animationType="fade" visible={visible}>
      <View style={styles.overlay}>
        <View style={styles.card}>

          {/* Image */}
          {image && (
            <View style={styles.imageWrapper}>
              <Image
                source={image}
                style={styles.alertImage}
                resizeMode="contain"
              />
            </View>
          )}

          {/* Title */}
          <Text style={styles.title}>{title}</Text>

          {/* Message */}
          <Text style={styles.message}>{message}</Text>

          {/* Button */}
          <TouchableOpacity
            style={styles.button}
            onPress={onClose}
            activeOpacity={0.85}
          >
            <Text style={styles.buttonText}>{buttonText}</Text>
          </TouchableOpacity>

        </View>
      </View>
    </Modal>
  );
};

export default CustomAlert;


const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  card: {
    width: '85%',
    backgroundColor: '#FFFFFF',
    borderRadius: 26,
    padding: 24,
    alignItems: 'center',
  },

  iconWrapper: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FFF1EB',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },

  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#E5242C',
    marginBottom: 8,
    fontFamily: 'Poppins-SemiBold',
  },

  message: {
    fontSize: 14,
    color: '#333333',
    textAlign: 'center',
    marginBottom: 20,
    fontFamily: 'Poppins-Regular',
  },
imageWrapper: {
  width: 72,
  height: 72,
  borderRadius: 36,
  backgroundColor: '#FFF1EB',
  alignItems: 'center',
  justifyContent: 'center',
  marginBottom: 12,
},

alertImage: {
  width: 36,
  height: 36,
//   tintColor: '#E5242C', // optional, remove if full-color image
},

  button: {
    width: '100%',
    backgroundColor: '#E5242C',
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: 'center',
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Poppins-SemiBold',
  },
});
