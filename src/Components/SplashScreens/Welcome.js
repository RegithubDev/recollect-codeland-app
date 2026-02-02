
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Image,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import CustomAlert from '../../Components/CustomAlert/CustomAlert';

const GetStartedScreen = ({ navigation }) => {

  const [showAlert, setShowAlert] = useState(false);

const handleIndividualPress = async () => {
  try {
    await AsyncStorage.setItem('userType', 'individual');
  const storedUserType = await AsyncStorage.getItem('userType');
    console.log('Stored userType:', storedUserType);
    navigation.navigate('Login');
  } catch (error) {
    console.log('Error saving userType:', error);
  }
};

const handleOrganizationPress = async () => {
  try {
    await AsyncStorage.setItem('userType', 'organization');
  const storedUserType = await AsyncStorage.getItem('userType');
    console.log('Stored userType:', storedUserType);
      setShowAlert(true);
    // navigation.navigate('OrganizationLogin');
  } catch (error) {
    console.log('Error saving userType:', error);
  }
};




  return (
    <SafeAreaView style={styles.container}>
      {/* Logo */}
      {/* <View style={styles.logoWrapper}>
        <View style={styles.logoBox}>
          <Image
            source={require('../../../assets/Recollect logo.png')} // replace with your icon
            style={styles.logo}
          />
        </View>
      </View> */}
         <View style={styles.logoWrapper}>
        <View style={styles.logoBox}>
          <Image
            source={require('../../../assets/providerole.png')} // replace with your icon
            style={styles.logo}
          />
        </View>
      </View>

      {/* Title */}
      {/* <Text style={styles.title}>Recollect</Text> */}
      {/* <Text style={styles.subtitle}>Sustainable waste management</Text> */}

      {/* Card */}
      <View style={styles.card}>
        {/* <Text style={styles.cardTitle}>Get Started</Text> */}
        <Text style={styles.cardSubtitle}>
          Choose how you want to contribute
        </Text>

        {/* Individual */}
        <TouchableOpacity
          style={[styles.option, styles.greenBorder]}
         onPress={handleIndividualPress}
          activeOpacity={0.8}
        >
          <View style={[styles.iconCircle, { backgroundColor: '#fee5e5' }]}>
           <Image
                    source={require('../../../assets/avatar.png')}
                    style={styles.cardIcon}
                    resizeMode="contain"
                  />
          </View>

          <View style={{ flex: 1 }}>
            <Text style={styles.optionTitle}>Individual</Text>
            <Text style={styles.optionSubtitle}>
              Personal waste recycling
            </Text>
          </View>

            <Image
  source={require('../../../assets/right.png')}
  style={styles.arrowImage}
  resizeMode="contain"
/>
        </TouchableOpacity>

        {/* Organisation */}
        <TouchableOpacity
          style={[styles.option, styles.blueBorder]}
         onPress={handleOrganizationPress}
          activeOpacity={0.8}
        >
          <View style={[styles.iconCircle, { backgroundColor: '#fee5e5' }]}>
           <Image
                    source={require('../../../assets/building.png')}
                    style={styles.cardIcon}
                    resizeMode="contain"
                  />
          </View>

          <View style={{ flex: 1 }}>
            <Text style={styles.optionTitle}>Organisation</Text>
            <Text style={styles.optionSubtitle}>
              Business waste management
            </Text>
          </View>

            <Image
  source={require('../../../assets/right.png')}
  style={styles.arrowImage}
  resizeMode="contain"
/>
        </TouchableOpacity>
      </View>

      {/* Footer */}
      <Text style={styles.footer}>
        By continuing, you agree to our Terms of Service and Privacy Policy
      </Text>
    <CustomAlert
  visible={showAlert}
  title="Coming Soon"
  message="Organisation onboarding is coming soon. Stay tuned 🚀"
  image={require('../../../assets/hourglass.png')}
  onClose={() => setShowAlert(false)}
  buttonText="Got it"
/>


    </SafeAreaView>
  );
};

export default GetStartedScreen;


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
    paddingHorizontal: 20,
  },

  logoWrapper: {
    alignItems: 'center',
    marginTop: '55%',
  },
  logoBox: {
    width: '90%',
    height: 88,
    borderRadius: 22,
    // backgroundColor: '#121f18',
    alignItems: 'center',
    justifyContent: 'center',
    // shadowColor: '#2de39e',
    // shadowOpacity: 0.5,
    // shadowRadius: 20,
    // elevation: 10,
  },
logo: {
  width: '100%',
  height: 200,
  // resizeMode: "contain",
  marginBottom: 10,
  // tintColor:'#fff'
},
  arrowImage: {
  width: 15,
  height: 15,
tintColor:'#E5242C'
},
  title: {
    textAlign: 'center',
    fontSize: 28,
    fontWeight: '700',
    color: '#000000',
    marginTop: 20,
  },
  subtitle: {
    textAlign: 'center',
    color: '#000000',
    marginTop: 6,
    fontSize:20,
    fontWeight:700,
     fontFamily: "Poppins-SemiBold",
  },

  card: {
    marginTop: '20%',
    backgroundColor: '#FFF1EB',
    borderRadius: 26,
    padding: 20,
    // borderWidth: 1,
    borderColor: '#173026',
     fontFamily: "Poppins-SemiBold",
  },

  cardTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1a1919',
    textAlign: 'center',
     fontFamily: "Poppins-SemiBold",
  },
  cardSubtitle: {
    textAlign: 'center',
    color: '#414141',
    marginTop: 6,
    marginBottom: 20,
     fontFamily: "Poppins-SemiBold",
  },

  option: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 18,
    marginBottom: 14,
    backgroundColor: '#ffffff',
     fontFamily: "Poppins-SemiBold",
  },
  greenBorder: {
    borderWidth: 0,
    borderColor: '#E5242C',
  },
  blueBorder: {
    borderWidth: 0,
    borderColor: '#000000',
  },
  cardIcon: {
    width: 22,
    height: 22,
    tintColor:'#E5242C'
  },
   iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 50,
    backgroundColor: "#FFF1EB",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },

  optionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#131313',
     fontFamily: "Poppins-SemiBold",
  },
  optionSubtitle: {
    fontSize: 13,
    color: '#1a1a1a',
    marginTop: 2,
     fontFamily: "Poppins-Regular",
  },

  footer: {
    textAlign: 'center',
    color: '#000000',
    fontSize: 12,
    marginTop: 24,
  },
});
