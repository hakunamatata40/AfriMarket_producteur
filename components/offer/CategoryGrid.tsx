import { Colors } from '@/constants/colors';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const CATEGORIES = [
  { key: 'VEGETABLES', label: 'Légumes',   icon: '🥬' },
  { key: 'FRUITS',     label: 'Fruits',     icon: '🍌' },
  { key: 'TUBERS',     label: 'Tubercules', icon: '🍠' },
  { key: 'CEREALS',    label: 'Céréales',   icon: '🌽' },
  { key: 'LIVESTOCK',  label: 'Élevage',    icon: '🐓' },
  { key: 'OTHER',      label: 'Autre',      icon: '📦' },
];

interface Props {
  selected: string;
  onSelect: (key: string) => void;
}

export default function CategoryGrid({ selected, onSelect }: Props) {
  return (
    <View style={styles.grid}>
      {CATEGORIES.map((cat) => {
        const isSelected = selected === cat.key;
        return (
          <TouchableOpacity
            key={cat.key}
            style={[styles.cell, isSelected && styles.cellSelected]}
            onPress={() => onSelect(cat.key)}
            activeOpacity={0.75}
          >
            <Text style={styles.icon}>{cat.icon}</Text>
            <Text style={[styles.label, isSelected && styles.labelSelected]}>{cat.label}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  cell: {
    width: '30%',
    aspectRatio: 1,
    backgroundColor: Colors.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  cellSelected: {
    backgroundColor: Colors.goldDim,
    borderColor: Colors.gold,
    borderWidth: 2,
  },
  icon: { fontSize: 28 },
  label: { fontFamily: 'IBMPlexSans_500Medium', fontSize: 11, color: Colors.textSecondary, textAlign: 'center' },
  labelSelected: { color: Colors.gold },
});
