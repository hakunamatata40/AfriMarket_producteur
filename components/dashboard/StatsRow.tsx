import GoldDivider from '@/components/ui/GoldDivider';
import { Colors } from '@/constants/colors';
import { DashboardStats } from '@/services/dashboard.service';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface Props { stats: DashboardStats | null; }

export default function StatsRow({ stats }: Props) {
  const items = [
    { label: 'Offres actives', value: String(stats?.activeOffers ?? 0), color: Colors.green },
    { label: 'Ce mois FCFA', value: Math.round(stats?.monthRevenue ?? 0).toLocaleString('fr-FR'), color: Colors.gold },
    { label: 'Note moy.', value: stats?.ratingAvg ? `${stats.ratingAvg.toFixed(1)}★` : '—', color: Colors.gold },
  ];

  return (
    <View style={styles.row}>
      {items.map((item, i) => (
        <React.Fragment key={item.label}>
          {i > 0 && <GoldDivider style={styles.vDivider} />}
          <View style={styles.cell}>
            <Text style={styles.label}>{item.label}</Text>
            <Text style={[styles.value, { color: item.color }]}>{item.value}</Text>
          </View>
        </React.Fragment>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    backgroundColor: Colors.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 16,
    overflow: 'hidden',
  },
  cell: {
    flex: 1,
    padding: 14,
    alignItems: 'center',
    gap: 6,
  },
  label: {
    fontFamily: 'IBMPlexSans_400Regular',
    fontSize: 10,
    letterSpacing: 0.06,
    textTransform: 'uppercase',
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  value: {
    fontFamily: 'InstrumentSerif_400Regular',
    fontSize: 22,
    color: Colors.gold,
  },
  vDivider: {
    width: 1,
    height: '60%',
    alignSelf: 'center',
    marginVertical: 0,
  },
});
