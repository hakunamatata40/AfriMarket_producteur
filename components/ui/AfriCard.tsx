import { Colors } from '@/constants/colors';
import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';

interface Props {
  children: React.ReactNode;
  style?: ViewStyle;
  goldTop?: boolean;
  elevated?: boolean;
}

export default function AfriCard({ children, style, goldTop = true, elevated = false }: Props) {
  return (
    <View style={[styles.card, elevated && styles.elevated, style]}>
      {goldTop && <View style={styles.topBorder} />}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
  },
  elevated: {
    backgroundColor: Colors.elevated,
  },
  topBorder: {
    height: 2,
    backgroundColor: Colors.gold,
  },
});
