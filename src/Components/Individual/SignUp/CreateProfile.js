import React, { useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

const CreateProfileScreen = ({ navigation,route }) => {
          const { stateId,stateName,stateCode,phone, fcmToken,
    deviceId,
    platform, } = route.params;
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  const isValid = name.trim().length > 2 && email.includes('@');

  const handleContinue = () => {
    if (!isValid) return;

    // save details if needed
    // AsyncStorage.setItem('name', name)
    // AsyncStorage.setItem('email', email)

     navigation.navigate('ConfirmTerms', {
      stateId,
      name,
      email,
      stateName,
      stateCode,
      phone,
       fcmToken,
    deviceId,
    platform,
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.iconCircle}>
          <Text style={styles.icon}>👤</Text>
        </View>
        <Text style={styles.title}>Create Profile</Text>
        <Text style={styles.subtitle}>
          Please enter your name and email to continue
        </Text>
      </View>

      {/* Card */}
      <View style={styles.card}>
        <Text style={styles.label}>User Name</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter your name"
          placeholderTextColor="#6B7280"
          value={name}
          onChangeText={setName}
        />

        <Text style={[styles.label, { marginTop: 16 }]}>Email</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter your email"
          placeholderTextColor="#6B7280"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />
      </View>

      {/* Continue Button */}
      <TouchableOpacity
        style={[
          styles.button,
          { opacity: isValid ? 1 : 0.4 },
        ]}
        disabled={!isValid}
        onPress={handleContinue}
      >
        <Text style={styles.buttonText}>Continue</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

export default CreateProfileScreen;


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0b1410',
    padding: 20,
  },

  header: {
    alignItems: 'center',
    marginBottom: 30,
    marginTop:'16%'
  },

  iconCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#e8e8e8',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
   
  },

  icon: {
    fontSize: 30,
    color: '#fff',
     tintColor:'#fff'
  },

  title: {
    fontSize: 26,
    color: '#fff',
    fontFamily: 'Poppins-SemiBold',
  },

  subtitle: {
    fontSize: 14,
    color: '#9CA3AF',
    textAlign: 'center',
    marginTop: 6,
    fontFamily: 'Poppins-Regular',
  },

  card: {
    backgroundColor: '#111827',
    borderRadius: 18,
    padding: 20,
    marginBottom: 24,
  },

  label: {
    fontSize: 14,
    color: '#A7F3D0',
    marginBottom: 6,
    fontFamily: 'Poppins-Medium',
  },

  input: {
    height: 54,
    borderRadius: 14,
    backgroundColor: '#1F2933',
    paddingHorizontal: 16,
    fontSize: 15,
    color: '#FFFFFF',
    fontFamily: 'Poppins-Regular',
  },

  button: {
    height: 56,
    borderRadius: 18,
    backgroundColor: '#187D57',
    justifyContent: 'center',
    alignItems: 'center',
  },

  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
  },
});
