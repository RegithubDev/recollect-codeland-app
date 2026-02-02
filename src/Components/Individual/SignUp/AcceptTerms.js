import React, { useEffect, useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { getLocationTerms } from '../../../services/auth';

const AcceptTerms = ({ navigation,route }) => {
      const { stateId,stateName,stateCode,phone, fcmToken,
    deviceId,
    platform, } = route.params;
console.log("routeparams",stateId,stateName,stateCode,phone, fcmToken,
    deviceId,
    platform,);

  const [terms, setTerms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [accepted, setAccepted] = useState(false);

  const handleContinue = () => {
    if (!accepted) return;
   navigation.navigate('CreateProfile', {
    stateId,      // ← this is districtId
    stateName,
    stateCode,
    phone,
     fcmToken,
    deviceId,
    platform,
  });
  };

  useEffect(() => {
  fetchTerms();
}, []);

const fetchTerms = async () => {
  try {
    const res = await getLocationTerms();
    console.log("terms",res)
    setTerms(res?.data || []);
  } catch (err) {
    console.log('Terms fetch error', err);
  } finally {
    setLoading(false);
  }
};


  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.iconCircle}>
          <Text style={styles.icon}>✓</Text>
        </View>
        <Text style={styles.title}>Confirmation</Text>
        <Text style={styles.subtitle}>
          Please review service availability based on your location
        </Text>
      </View>

      {/* Kerala Card */}
     {terms.map((item, index) => (
  <View key={index} style={styles.card}>
    <Text style={styles.cardTitle}>{item.label}</Text>

    {item.values.map((point, i) => (
      <Text key={i} style={styles.point}>
        • {point}
      </Text>
    ))}
  </View>
))}


      {/* Accept */}
      <TouchableOpacity
        style={styles.acceptRow}
        onPress={() => setAccepted(!accepted)}
        activeOpacity={0.8}
      >
        <View style={[styles.checkbox, accepted && styles.checkedBox]}>
          {accepted && <Text style={styles.check}>✓</Text>}
        </View>
        <Text style={styles.acceptText}>
          I accept the terms & conditions
        </Text>
      </TouchableOpacity>

      {/* Continue */}
      <TouchableOpacity
        style={[
          styles.button,
          { opacity: accepted ? 1 : 0.4 },
        ]}
        disabled={!accepted}
        onPress={handleContinue}
      >
        <Text style={styles.buttonText}>Continue</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

export default AcceptTerms;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0b1410',
    padding: 20,
  
  },

  header: {
    alignItems: 'center',
    marginBottom: 50,
    justifyContent:'center',
      marginTop:'13%',
      alignSelf:'center',
      alignItems:'center'
  },

  iconCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#187D57',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },

  icon: {
    fontSize: 32,
    color: '#fff',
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
    padding: 18,
    marginBottom: 16,
  },

  cardTitle: {
    fontSize: 16,
    color: '#A7F3D0',
    marginBottom: 10,
    fontFamily: 'Poppins-SemiBold',
  },

  point: {
    fontSize: 14,
    color: '#E5E7EB',
    lineHeight: 22,
    marginBottom: 6,
    fontFamily: 'Poppins-Regular',
  },

  acceptRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 30,
  },

  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: '#6EE7B7',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },

  checkedBox: {
    backgroundColor: '#187D57',
  },

  check: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },

  acceptText: {
    fontSize: 14,
    color: '#D1FAE5',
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
