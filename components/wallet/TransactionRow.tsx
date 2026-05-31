import { Colors } from '@/constants/colors';
import { Transaction } from '@/services/wallet.service';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

const TYPE_ICONS: Record<string, string> = {
  CAPTURE: '↓',
  RELEASE: '↑',
  REFUND: '↩',
  COMMISSION: '−',
};

const TYPE_LABELS: Record<string, string> = {
  CAPTURE: 'Capture escrow',
  RELEASE: 'Versement reçu',
  REFUND: 'Remboursement',
  COMMISSION: 'Commission',
};

function fmt(d: string) {
  return new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: '2-digit' });
}

interface Props { tx: Transaction; }

export default function TransactionRow({ tx }: Props) {
  const isPositive = tx.type === 'RELEASE';
  const color = isPositive ? Colors.green : tx.type === 'REFUND' ? Colors.blue : Colors.textSecondary;
  const amount = tx.netAmount ?? tx.amount;

  return (
    <View style={styles.row}>
      <View style={[styles.iconBg, { backgroundColor: color + '18' }]}>
        <Text style={[styles.icon, { color }]}>{TYPE_ICONS[tx.type] ?? '·'}</Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.label}>{TYPE_LABELS[tx.type] ?? tx.type}</Text>
        <Text style={styles.sub}>{tx.orderRef ?? ''} • {fmt(tx.createdAt)}</Text>
      </View>
      <Text style={[styles.amount, { color }]}>
        {isPositive ? '+' : '−'}{Math.abs(Math.round(amount)).toLocaleString('fr-FR')} FCFA
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  iconBg: {
    width: 36, height: 36, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
  },
  icon: { fontSize: 18, fontFamily: 'IBMPlexSans_600SemiBold' },
  info: { flex: 1 },
  label: { fontFamily: 'IBMPlexSans_500Medium', fontSize: 13, color: Colors.textPrimary },
  sub: { fontFamily: 'IBMPlexSans_400Regular', fontSize: 11, color: Colors.textSecondary, marginTop: 2 },
  amount: { fontFamily: 'InstrumentSerif_400Regular', fontSize: 15 },
});
