import React, { useEffect, useState } from 'react';
                
import { Image, StyleSheet, View, Dimensions,TouchableOpacity } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import ProviderHome from '../Components/RecollectProviders/ProviderHome/ProviderHome';
/* Screens */
import Svg, { Path } from 'react-native-svg';
import ProviderHistory from '../Components/RecollectProviders/ProviderHistory/ProviderHistory';
import EarningsScreen from '../Components/RecollectProviders/ProviderEarnings/ProviderEarnings';
import ProviderProfile from '../Components/RecollectProviders/ProviderProfile/ProviderProfile';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';


// const ProviderBottomTabs = () => {
//   return (
//     <Tab.Navigator
//       screenOptions={({ route }) => ({
//         headerShown: false,

//         tabBarStyle: {
//           position: 'absolute',
//           backgroundColor: '#0B0F0C',
//           borderTopWidth: 0,
//           height: 72,
//         },

//         tabBarBackground: () => (
//           <View style={styles.glowContainer} />
//         ),

//         tabBarActiveTintColor: '#19A463',
//         tabBarInactiveTintColor: '#9CA3AF',

//         tabBarLabelStyle: {
//           fontSize: 11,
//           fontFamily: 'Poppins-Medium',
//           marginBottom: 2,
//         },

//         tabBarIcon: ({ focused }) => {
//           let iconSource;

//           if (route.name === 'Pickups') {
//             iconSource = focused
//               ? require('../../assets/house.png')
//               : require('../../assets/houseoutline.png');
//           } else if (route.name === 'History') {
//             iconSource = focused
//             ? require('../../assets/orderhistory.png')
//               : require('../../assets/orderoutline.png');
//           } else if (route.name === 'Earnings') {
//             iconSource = focused
//              ? require('../../assets/orderhistory.png')
//               : require('../../assets/orderoutline.png');
//           } else if (route.name === 'Profile') {
//             iconSource = focused
//              ? require('../../assets/profileuser.png')
//               : require('../../assets/profileuseroutline.png');
//           }

//           return (
//             <Image
//               source={iconSource}
//               style={{ width: 26, height: 26 }}
//               resizeMode="contain"
//             />
//           );
//         },
//       })}
//     >
//       <Tab.Screen name="Pickups" component={ProviderHome} />
//       <Tab.Screen name="History" component={ProviderHistory} />
//       <Tab.Screen name="Earnings" component={EarningsScreen} />
//       <Tab.Screen name="Profile" component={ProviderProfile} />
//     </Tab.Navigator>
//   );
// };

// export default ProviderBottomTabs;

// const styles = StyleSheet.create({
//   glowContainer: {
//     flex: 1,
//     backgroundColor: '#0B0F0C',
//     shadowColor: '#ff9f43',
//     shadowOffset: { width: 0, height: -6 },
//     shadowOpacity: 0.35,
//     shadowRadius: 18,
//     elevation: 20,
//   },
// });


const Tab = createBottomTabNavigator();
const { width, height } = Dimensions.get('window');

// Custom curved tab bar background component
const CurvedTabBackground = ({ width, height }) => {
  const centerX = width / 2;
  const curveRadius = 40;
  const curveDepth = 30;

  const d = `
    M 0,${height}
    L 0,24
    Q 0,0 24,0
    L ${centerX - curveRadius - 15},0
    Q ${centerX - curveRadius - 5},0 ${centerX - curveRadius},8
    Q ${centerX - 25},${curveDepth} ${centerX},${curveDepth}
    Q ${centerX + 25},${curveDepth} ${centerX + curveRadius},8
    Q ${centerX + curveRadius + 5},0 ${centerX + curveRadius + 15},0
    L ${width - 24},0
    Q ${width},0 ${width},24
    L ${width},${height}
    Z
  `;

  return (
    <Svg
      width={width}
      height={height}
      style={StyleSheet.absoluteFillObject}
    >
      <Path
        d={d}
        fill="#ffffff"
      />
    </Svg>
  );
};

function CustomTabBar({ state, descriptors, navigation }) {
  const insets = useSafeAreaInsets();
  const tabHeight = 70 + Math.max(insets.bottom, 10);
  const [currentQuizId, setCurrentQuizId] = useState(null);
  const [userToken, setUserToken] = useState(null);

  // Get current quizId and token from AsyncStorage
  useEffect(() => {
    const getStoredData = async () => {
      try {
        const storedQuizId = await AsyncStorage.getItem('currentQuizId');
        const storedToken = await AsyncStorage.getItem('token');
        setCurrentQuizId(storedQuizId);
        setUserToken(storedToken);
      } catch (error) {
        console.error('Error getting stored data:', error);
      }
    };
    
    getStoredData();
  }, []);

  return (
    <View style={[styles.tabContainer, { height: tabHeight }]}>
      <CurvedTabBackground width={width} height={tabHeight} />

      <View style={[styles.tabWrapper, { paddingBottom: Math.max(insets.bottom, 10) }]}>
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const isFocused = state.index === index;

          const onPress = () => {
            if (!isFocused) {
              // Pass quizId to LeaderboardScreen when navigating
              if (route.name === 'Profile') {
                navigation.navigate(route.name, { 
                  quizId: currentQuizId, 
                  token: userToken 
                });
              } else {
                navigation.navigate(route.name);
              }
            }
          };

          const getIcon = () => {
            switch (route.name) {
              case 'Pickups':
                return require('../../assets/house.png');
              case 'History':
                return require('../../assets/orderhistory.png');
              case 'Orders':
                return require('../../assets/checkout.png');
              case 'Earnings':
                return require('../../assets/money.png');
              case 'Profile':
                return require('../../assets/profileuser.png');
              default:
                return require('../../assets/house.png');
            }
          };

        if (route.name === 'Orders') {
            return (
              <View key={route.key} style={styles.centerButtonContainer}>
                <TouchableOpacity
                  onPress={onPress}
                  style={styles.centerButton}
                  activeOpacity={0.8}
                >
                  <Image
                    source={require('../../assets/checkout.png')}
                    style={styles.centerButtonIcon}
                    resizeMode="contain"
                  />
                </TouchableOpacity>
              </View>
            );
          }
          return (
            <TouchableOpacity
              key={route.key}
              onPress={onPress}
              style={styles.tabButton}
              activeOpacity={0.7}
            >
              <View
                style={[
                  styles.iconWrapper,
                  isFocused && styles.activeTabBackground,
                ]}
              >
                <Image
                  source={getIcon()}
                  style={[
                    styles.tabIcon,
                    { tintColor: isFocused ? '#E5242C' : '#bbb' }
                  ]}
                />
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.shadowOverlay} />
    </View>
  );
}

export default function ProviderBottomTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
      }}
      tabBar={(props) => <CustomTabBar {...props} />}
    >
     <Tab.Screen name="Pickups" component={ProviderHome} />
       <Tab.Screen name="History" component={ProviderHistory} />
       <Tab.Screen name="Orders" component={ProviderHistory} />
       <Tab.Screen name="Earnings" component={EarningsScreen} />
       <Tab.Screen name="Profile" component={ProviderProfile} />
    </Tab.Navigator>
  );
}


const styles = StyleSheet.create({
  tabContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    elevation: 15,
    shadowColor: '#9da098ff',
    shadowOffset: { width: 0, height: -2 },
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },
  tabWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 25,
    paddingTop: 15,
    height: '100%',
    position: 'relative',
    zIndex: 1,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  iconWrapper: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  activeTabBackground: {
    backgroundColor: '#DF782D2B',
    borderRadius: 20,
    padding: 8,
  },
  tabIcon: {
    width: 20,
    height: 20,
    tintColor: '#fff',
  },
  centerButtonContainer: {
    position: 'absolute',
    top: -35, // raised more
    left: width / 2 - 32,
    width: 64,
    height: 64,
    zIndex: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerButton: {
    width: 45,
    height: 45,
    borderRadius: 28,
    backgroundColor: '#E5242C',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 12,
    shadowColor: '#E5242C',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
  },
  centerButtonIcon: {
    width: 26,
    height: 26,
    tintColor: 'white',
  },

  shadowOverlay: {
    position: 'absolute',
    top: -8,
    left: 0,
    right: 0,
    height: 10,
    backgroundColor: 'transparent',
    // shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.15,
    shadowRadius: 5,
    elevation: 8,
  },

});