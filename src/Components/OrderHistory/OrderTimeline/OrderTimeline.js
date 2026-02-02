
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  SafeAreaView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import ScheduleCard from '../OrderTimeline/TimelineCard';
import { getOrderTimeline } from '../../../services/auth';




export default function OrderTimeline({navigation,route}) {
  const { orderId } = route.params;
console.log("orderroute",orderId)

  const [timeline, setTimeline] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTimeline();
  }, []);

const fetchTimeline = async () => {
    try {
      const res = await getOrderTimeline(orderId);
console.log("restimeliness",res);
      if (res.ok) {
        setTimeline(res.data?.data?.content || []);
      } else {
        console.log("Timeline API failed", res);
      }
    } catch (err) {
      console.log("Timeline fetch error", err);
    } finally {
      setLoading(false);
    }
  };

  const formatTimelineData = timeline.map(item => {
  const dateObj = new Date(item.createdAt);

  return {
    date: dateObj.getDate().toString(),
    month: dateObj.toLocaleString('en-US', { month: 'short' }).toUpperCase(),
    time: dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    title: item.description,
    type: item.doneBy,
    clinic: item.doneBy,
    ref: `#${item.id}`,
  };
});

 if (loading) {
  return <ActivityIndicator size="large" color="#4A90E2" />;
}

return (
  <SafeAreaView style={styles.container}>
        <View style={styles.headerRow}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack?.()}
            >
              <Image
                source={require('../../../../assets/back.png')}
                style={styles.backIcon}
              />
            </TouchableOpacity>
    
            <Text style={styles.headerTitle}>Timeline</Text>
    
            <View style={{ width: 36 }} />
          </View>
    <Text style={styles.sectionTitle}>
      ● Finished ({formatTimelineData.length})
    </Text>

    <FlatList
      data={formatTimelineData}
      keyExtractor={(item) => item.ref}
      renderItem={({ item }) => (
        <ScheduleCard item={item} color="#4A90E2" />
      )}
    />
  </SafeAreaView>
);

}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0b1410',
    padding: 16,
  },
  header: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 12,
  },
    headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingTop: '12%',
    paddingBottom: 8,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.27)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backIcon: {
    width: 18,
    height: 18,
    resizeMode: 'contain',
    tintColor: '#ffffffff',
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: 20,
    color: '#ffffffff',
    fontFamily: 'Poppins-SemiBold',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginVertical: 12,
    color: '#555',
  },
  row: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  timeline: {
    alignItems: 'center',
    width: 50,
  },
  date: {
    color: '#fff',
    fontWeight: 'bold',
    borderRadius: 20,
    padding: 8,
    textAlign: 'center',
    width: 40,
  },
  line: {
    width: 3,
    flex: 1,
    marginTop: 4,
    borderRadius: 2,
  },
  card: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 14,
    elevation: 2,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  time: {
    fontWeight: '600',
  },
  ref: {
    color: '#888',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    flex: 1,
  },
  badge: {
    backgroundColor: '#E6E1FF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 12,
    color: '#6A5AE0',
  },
  sub: {
    color: '#777',
    marginTop: 4,
  },
  clinic: {
    color: '#999',
    marginTop: 4,
  },
  paymentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
    alignItems: 'center',
  },
  amount: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  payBtn: {
    backgroundColor: '#4A5CF0',
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 10,
  },
  payText: {
    color: '#fff',
    fontWeight: '600',
  },
  paid: {
    marginTop: 8,
    color: '#2ECC71',
    fontWeight: '600',
  },
});
