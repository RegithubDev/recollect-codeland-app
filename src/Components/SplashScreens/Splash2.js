// src/screens/Splash2.js
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
  Image,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

const Splash2 = ({ navigation }) => {
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <StatusBar barStyle="light-content" />

      <LinearGradient
        colors={['#ffffff', '#ffffff']}
        style={styles.container}
      >
        {/* ---------- HEADER TEXT ---------- */}
        <View style={styles.header}>
     <Text style={styles.title}>
  <Text style={styles.red}>Re</Text>
  <Text style={styles.black}>think waste.{'\n'}</Text>
  <Text style={styles.red}>Re</Text>
  <Text style={styles.black}>build tomorrow.</Text>
</Text>


          <Text style={styles.subtitle}>
            Start your sustainability journey with 
             <Text style={styles.red}>  Recollect.</Text>
          </Text>
        </View>

        {/* ---------- ILLUSTRATION ---------- */}
        <View style={styles.illustrationWrapper}>
          <Image
            source={require('../../../assets/splash2.png')} // replace with your illustration
            style={styles.illustration}
            resizeMode="contain"
          />
        </View>

        {/* ---------- OPTIONS ---------- */}
        <View style={styles.optionsRow}>
          {/* Individual */}
         <TouchableOpacity
  style={[styles.card, { backgroundColor: '#FFF1EB' }]}
  onPress={() => navigation.navigate('Welcome')}
>
  <Image source={require('../../../assets/customerpic.png')} style={styles.iconSmall} />

  <Text style={styles.cardText}>Customer</Text>

 
  <Image
    source={require('../../../assets/next.png')}
    style={styles.arrowImage}
    resizeMode="contain"
  />


</TouchableOpacity>


          {/* Organization */}
        <TouchableOpacity
  style={[styles.card, { backgroundColor: '#F6F6F6' }]}
  onPress={() => navigation.navigate('ProviderLogin')}
>
  <Image source={require('../../../assets/lorrytruck.png')} style={styles.iconBig} />

  <Text style={styles.cardText}>Provider</Text>

  <Image
    source={require('../../../assets/next.png')}
    style={styles.arrowproImage}
    resizeMode="contain"
  />
</TouchableOpacity>

        </View>
      </LinearGradient>
    </SafeAreaView>
  );
};

export default Splash2;


const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 40,
  },

  /* ---------- TEXT ---------- */
  header: {
    marginTop: 30,
  },
  title: {
    fontSize: 30,
    fontWeight: '700',
    color: '#000000',
    lineHeight: 40,
  },
  subtitle: {
    marginTop: 14,
    fontSize: 16,
    color: '#080808',
    fontWeight:400
  },
red: {
  color: '#E5242C', // same red you're using
  fontWeight: '700',
},

black: {
  color: '#000000',
  fontWeight: '700',
},

  /* ---------- ILLUSTRATION ---------- */
  // illustrationWrapper: {
  //   alignItems: 'center',
  //   marginVertical: 30,
  // },
  // illustration: {
  //   width: '130%',
  //   height: 260,
  // },

  /* ---------- OPTIONS ---------- */
  // optionsRow: {
  //   flexDirection: 'row',
  //   justifyContent: 'space-between',
  //   marginTop: 20,
  // },

  // card: {
  //   width: '47%',
  //   backgroundColor: '#FFF1EB',
  //   borderRadius: 22,
  //   // borderColor:'#2de39e',
  //   // borderWidth:0.5,
  //   padding: 20,
  //   justifyContent: 'space-between',
  //   height: 180,
  //   shadowColor: '#e32d2d',
  // shadowOpacity: 0.25,
  // shadowRadius: 28,
  // elevation: 12,
  // },

  // iconCircle: {
  //   width: 62,
  //   height: 62,
  //   borderRadius: 21,
  //   backgroundColor: '#ffffffff',
  //   justifyContent: 'center',
  //   alignItems: 'center',
  // },

  icon: {
    width: 42,
    height:42,
    // tintColor: '#e32d2d',
  },
    custicon: {
    width: 32,
    height: 32,
    // tintColor: '#e32d2d',
  },

  cardText: {
    fontSize: 18,
    fontWeight: '600',
    color: 'rgb(0, 0, 0)',
    marginTop: 18,
  },

  // arrowCircle: {
  //   width: 34,
  //   height: 34,
  //   borderRadius: 17,
  //   backgroundColor: '#fbfbfb',
  //   justifyContent: 'center',
  //   alignItems: 'center',
  //   alignSelf: 'flex-end',
  // },

  // arrow: {
  //   color: '#e32d2d',
  //   fontSize: 24,
  //   lineHeight: 24,
  // },





illustrationWrapper: {
  alignItems: 'center',
  marginVertical: 10,
},
illustration: {
  width: '140%',
  height: 300,
},
optionsRow: {
  flexDirection: 'row',
  justifyContent: 'space-between',
  marginTop: 10,
},
card: {
  width: '47%',
  borderRadius: 32,
  paddingVertical: 28,
  paddingHorizontal: 20,
  height: 200,
  alignItems: 'center',        // 🔴 center horizontally
  justifyContent: 'center',    // 🔴 center vertically
  shadowColor: '#000',
  shadowOpacity: 0.06,
  shadowRadius: 20,
  elevation: 6,
},



iconSmall: {
  width: 54,
  height: 54,
  marginBottom: 18,
},

iconBig: {
  width: 54,
  height: 54,
  marginBottom: 18,
},



cardText: {
  fontSize: 21,
  fontWeight: '500',
  color: '#000',
  marginBottom: 22,
  fontFamily: "Poppins-SemiBold",
},



arrowCircle: {
  width: 36,
  height: 36,
  borderRadius: 28,
  justifyContent: 'center',
  alignItems: 'center',
},
arrowImage: {
  width: 26,
  height: 26,
  tintColor:'#e32d2d'
},
arrowproImage:{
   width: 26,
  height: 26,
},
arrow: {
  fontSize: 30,
  lineHeight: 30,
},













});
