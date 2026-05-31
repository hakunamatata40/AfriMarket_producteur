import { Colors } from '@/constants/colors';
import { Offer } from '@/services/offer.service';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface Props { offers: Offer[]; }

function timeAgo(date: string) {
  const diff = Date.now() - new Date(date).getTime();
  const h = Math.floor(diff / 3600000);
  if (h < 1) return 'À l\'instant';
  if (h < 24) return `Il y a ${h}h`;
  return `Il y a ${Math.floor(h / 24)}j`;
}

export default function ActivityFeed({ offers }: Props) {
  if (!offers.length) return null;

  const items = offers.slice(0, 5).map((o) => {
    const isThreshold = o.status === 'THRESHOLD_REACHED';
    return {
      icon: isThreshold ? '🎯' : o.status === 'ACTIVE' ? '🌿' : '📦',
      color: isThreshold ? Colors.gold : Colors.green,
      msg: isThreshold
        ? `Seuil atteint sur "${o.title.slice(0, 30)}…"`
        : `Offre "${o.title.slice(0, 28)}…" — ${o.progressPercent}%`,
      time: timeAgo(o.createdAt),
      pulse: isThreshold,
    };
  });

  return (
    <View style={styles.container}>
      <Text style={styles.sectionLabel}>Activité récente</Text>
      {items.map((item, i) => (
        <View key={i} style={[styles.item, item.pulse && styles.itemPulse]}>
          <Text style={styles.icon}>{item.icon}</Text>
          <View style={styles.content}>
            <Text style={styles.msg}>{item.msg}</Text>
            <Text style={styles.time}>{item.time}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 8 },
  sectionLabel: {
    fontFamily: 'IBMPlexSans_500Medium',
    fontSize: 11,
    letterSpacing: 0.06,
    textTransform: 'uppercase',
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: Colors.card,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 12,
  },
  itemPulse: {
    borderColor: Colors.goldBorder,
    backgroundColor: Colors.elevated,
  },
  icon: { fontSize: 18 },
  content: { flex: 1 },
  msg: { fontFamily: 'IBMPlexSans_400Regular', fontSize: 13, color: Colors.textPrimary, lineHeight: 18 },
  time: { fontFamily: 'IBMPlexSans_400Regular', fontSize: 11, color: Colors.textSecondary, marginTop: 3 },
});
