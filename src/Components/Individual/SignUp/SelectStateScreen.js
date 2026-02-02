import React, { useEffect, useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { getStates } from '../../../services/auth';

const SelectStateScreen = ({ navigation,route }) => {
   const { phone, fcmToken,
    deviceId,
    platform, } = route.params;
   console.log("mobileparams",phone, fcmToken,deviceId, platform,);
 const [states, setStates] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStates();
  }, []);

  const fetchStates = async () => {
    try {
      const response = await getStates({ page: 0, size: 20 });
console.log("statelistresponse",response);
      if (response.ok) {
        const stateList = response.data?.data?.content || [];
console.log("statelist",stateList);
        // only active & not deleted
        const activeStates = stateList.filter(
          (item) => item.isActive && !item.isDeleted
        );
console.log("activestates",activeStates);
        setStates(activeStates);
      }
    } catch (error) {
      console.log('Error fetching states:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleContinue = () => {
    if (!selected) return;

    navigation.replace('AcceptTerms', {
      stateId: selected.id,
      stateName: selected.name,
      stateCode: selected.code,
      phone,
       fcmToken,
    deviceId,
    platform,
    });
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color="#187D57" />
      </SafeAreaView>
    );
  }


  return (
   <SafeAreaView style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Select State</Text>

        {states.map((state) => (
          <TouchableOpacity
            key={state.id}
            style={[
              styles.stateBox,
              selected?.id === state.id && styles.activeState,
            ]}
            onPress={() => setSelected(state)}
          >
            <Text
              style={[
                styles.stateText,
                selected?.id === state.id && styles.activeText,
              ]}
            >
              {state.name}
            </Text>
          </TouchableOpacity>
        ))}

        <TouchableOpacity
          style={[
            styles.button,
            { opacity: selected ? 1 : 0.5 },
          ]}
          disabled={!selected}
          onPress={handleContinue}
        >
          <Text style={styles.buttonText}>Continue</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default SelectStateScreen;
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0b1410',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    padding: 24,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 10,
  },

  title: {
    fontSize: 28,
    color: '#111827',
    fontFamily: 'Poppins-SemiBold',
    marginBottom: 24,
    textAlign: 'center',
  },

  stateBox: {
    height: 56,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },

  activeState: {
    backgroundColor: '#187D57',
  },

  stateText: {
    fontSize: 16,
    color: '#111827',
    fontFamily: 'Poppins-Medium',
  },

  activeText: {
    color: '#FFFFFF',
    fontFamily: 'Poppins-SemiBold',
  },

  button: {
    height: 56,
    borderRadius: 18,
    backgroundColor: '#187D57',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
  },

  buttonText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontFamily: 'Poppins-SemiBold',
  },
});
