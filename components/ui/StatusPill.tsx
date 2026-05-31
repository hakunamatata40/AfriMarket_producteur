import { STATUS_COLORS, STATUS_LABELS } from '@/constants/colors';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface Props {
  status: string;
  size?: 'sm' | 'md';
}

export default function StatusPill({ status, size = 'sm' }: Props) {
  const color = STATUS_COLORS[status] ?? '#6B7280';
  const label = STATUS_LABELS[status] ?? status;
  const fontSize = size === 'sm' ? 9 : 11;

  return (
    <View style={[styles.pill, { backgroundColor: color + '20', borderColor: color + '40' }]}>
      <View style={[styles.dot, { backgroundColor: color }]} />
      <Text style={[styles.label, { color, fontSize }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 99,
    borderWidth: 1,
    gap: 4,
    alignSelf: 'flex-start',
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 99,
  },
  label: {
    fontFamily: 'IBMPlexSans_600SemiBold',
    letterSpacing: 0.08,
    textTransform: 'uppercase',
  },
});
