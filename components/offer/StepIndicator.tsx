import { Colors } from '@/constants/colors';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface Props { current: number; total?: number; }

export default function StepIndicator({ current, total = 4 }: Props) {
  return (
    <View style={styles.row}>
      {Array.from({ length: total }).map((_, i) => {
        const step = i + 1;
        const done = step < current;
        const active = step === current;
        return (
          <React.Fragment key={step}>
            <View style={[styles.circle, done && styles.done, active && styles.active]}>
              <Text style={[styles.num, (done || active) && styles.numActive]}>
                {done ? '✓' : step}
              </Text>
            </View>
            {i < total - 1 && (
              <View style={[styles.line, done && styles.lineDone]} />
            )}
          </React.Fragment>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 0, marginBottom: 24 },
  circle: {
    width: 32, height: 32, borderRadius: 16,
    borderWidth: 2, borderColor: Colors.border,
    alignItems: 'center', justifyContent: 'center',
  },
  done: { backgroundColor: Colors.green, borderColor: Colors.green },
  active: { backgroundColor: Colors.gold, borderColor: Colors.gold },
  num: { fontFamily: 'IBMPlexSans_600SemiBold', fontSize: 13, color: Colors.textSecondary },
  numActive: { color: '#0F1F0F' },
  line: { flex: 1, height: 2, backgroundColor: Colors.border, marginHorizontal: 4 },
  lineDone: { backgroundColor: Colors.green },
});
