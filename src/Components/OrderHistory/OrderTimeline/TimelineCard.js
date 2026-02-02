import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

export default function TimelineCard({ item, color }) {
  return (
    <View style={styles.row}>
      {/* Timeline */}
      <View style={styles.timeline}>
      <View style={[styles.date, { backgroundColor: color }]}>
  <Text style={styles.monthText}>{item.month}</Text>
  <Text style={styles.dateText}>{item.date}</Text>
</View>

        <View style={[styles.line, { backgroundColor: color }]} />
      </View>

      {/* Card */}
      <View style={styles.card}>
        <View style={styles.topRow}>
          <Text style={styles.time}>{item.time}</Text>
          <Text style={styles.ref}>{item.ref}</Text>
        </View>

        <View style={styles.titleRow}>
          <Text style={styles.title}>{item.title}</Text>
          {/* <View style={styles.badge}>
            <Text style={styles.badgeText}>{item.type}</Text>
          </View> */}
        </View>

        {item.visit && <Text style={styles.sub}>{item.visit}</Text>}
        <Text style={styles.clinic}>{item.clinic}</Text>

        {item.payment && (
          <View style={styles.paymentRow}>
            <Text style={styles.amount}>{item.payment}</Text>
            <TouchableOpacity style={styles.payBtn}>
              <Text style={styles.payText}>Pay</Text>
            </TouchableOpacity>
          </View>
        )}

        {item.paid && <Text style={styles.paid}>• PAID</Text>}
      </View>
    </View>
  );
}


const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    marginBottom: 18,
  },

  /* Timeline */
  timeline: {
    width: 52,
    alignItems: 'center',
  },
date: {
  width: 44,
  height: 44,
  borderRadius: 22,
  alignItems: 'center',
  justifyContent: 'center',
},
monthText: {
  fontSize: 10,
  fontWeight: '600',
  color: '#FFFFFF',
  lineHeight: 12,
},
dateText: {
  fontSize: 14,
  fontWeight: '700',
  color: '#FFFFFF',
  lineHeight: 16,
},

  line: {
    width: 3,
    flex: 1,
    marginTop: 6,
    borderRadius: 2,
  },

  /* Card */
  card: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    elevation: 2, // Android shadow
    shadowColor: '#000', // iOS shadow
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },

  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  time: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
  },
  ref: {
    fontSize: 12,
    color: '#9A9A9A',
  },

  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  title: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    color: '#222',
  },

  badge: {
    backgroundColor: '#EEE9FF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 14,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#6A5AE0',
  },

  sub: {
    fontSize: 13,
    color: '#7B7B7B',
    marginTop: 6,
  },
  clinic: {
    fontSize: 12,
    color: '#A0A0A0',
    marginTop: 4,
  },

  paymentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  amount: {
    fontSize: 16,
    fontWeight: '700',
    color: '#222',
  },
  payBtn: {
    backgroundColor: '#4A5CF0',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 12,
  },
  payText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },

  paid: {
    marginTop: 10,
    fontSize: 12,
    fontWeight: '700',
    color: '#2ECC71',
  },
});
