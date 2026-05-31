import AfriButton from '@/components/ui/AfriButton';
import CountUp from '@/components/ui/CountUp';
import { Colors } from '@/constants/colors';
import React, { useRef } from 'react';
import { Animated, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface Props {
  disponible: number;
  enAttente: number;
  onWithdraw: () => void;
  onRefresh: () => void;
}

export default function WalletHeroCard({ disponible, enAttente, onWithdraw, onRefresh }: Props) {
  const flipAnim = useRef(new Animated.Value(0)).current;
  const isFlipped = useRef(false);

  const handleRefresh = () => {
    const toValue = isFlipped.current ? 0 : 1;
    isFlipped.current = !isFlipped.current;
    Animated.sequence([
      Animated.timing(flipAnim, { toValue: 0.5, duration: 200, useNativeDriver: true }),
      Animated.timing(flipAnim, { toValue: toValue, duration: 200, useNativeDriver: true }),
    ]).start();
    onRefresh();
  };

  const rotateY = flipAnim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  return (
    <Animated.View style={[styles.card, { transform: [{ rotateY }] }]}>
      <View style={styles.topBorder} />
      <View style={styles.inner}>
        <View style={styles.row}>
          <Text style={styles.label}>Solde disponible</Text>
          <TouchableOpacity onPress={handleRefresh} style={styles.refreshBtn}>
            <Text style={styles.refreshIcon}>↺</Text>
          </TouchableOpacity>
        </View>

        <CountUp
          value={disponible}
          duration={1500}
          suffix=" FCFA"
          style={styles.balance}
        />

        <Text style={styles.pending}>
          Solde en attente :{' '}
          <Text style={styles.pendingAmount}>
            {Math.round(enAttente).toLocaleString('fr-FR')} FCFA
          </Text>
        </Text>

        <AfriButton
          label="Demander un virement"
          variant="outline"
          size="sm"
          onPress={onWithdraw}
          style={styles.withdrawBtn}
        />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.elevated,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
    marginBottom: 16,
  },
  topBorder: { height: 2, backgroundColor: Colors.gold },
  inner: { padding: 20 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  label: {
    fontFamily: 'IBMPlexSans_600SemiBold',
    fontSize: 10,
    letterSpacing: 0.1,
    textTransform: 'uppercase',
    color: Colors.textSecondary,
  },
  refreshBtn: { padding: 4 },
  refreshIcon: { fontSize: 18, color: Colors.textSecondary },
  balance: {
    fontFamily: 'InstrumentSerif_400Regular_Italic',
    fontSize: 40,
    color: Colors.gold,
    marginBottom: 8,
  },
  pending: {
    fontFamily: 'IBMPlexSans_400Regular',
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 14,
  },
  pendingAmount: {
    fontFamily: 'IBMPlexSans_500Medium',
    color: Colors.blue,
  },
  withdrawBtn: { alignSelf: 'flex-end' },
});
