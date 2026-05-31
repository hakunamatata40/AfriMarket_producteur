import StatusPill from '@/components/ui/StatusPill';
import { Colors } from '@/constants/colors';
import { OrderBuyer } from '@/services/offer.service';
import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';

interface Props { order: OrderBuyer; index: number; }

export default function LiveBuyerRow({ order, index }: Props) {
  const slideAnim = useRef(new Animated.Value(60)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(slideAnim, { toValue: 0, useNativeDriver: true, delay: index * 80 }),
      Animated.timing(opacityAnim, { toValue: 1, duration: 300, delay: index * 80, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <Animated.View style={[styles.row, { transform: [{ translateY: slideAnim }], opacity: opacityAnim }]}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{order.buyerName.charAt(0).toUpperCase()}</Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.name}>{order.buyerName} <Text style={styles.phone}>{order.buyerPhone}</Text></Text>
        <Text style={styles.qty}>{order.qtyOrdered} kg • {Math.round(order.totalAmount).toLocaleString('fr-FR')} FCFA</Text>
      </View>
      <StatusPill status={order.status} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  avatar: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: Colors.greenDim,
    alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { fontFamily: 'IBMPlexSans_600SemiBold', fontSize: 15, color: Colors.green },
  info: { flex: 1 },
  name: { fontFamily: 'IBMPlexSans_500Medium', fontSize: 13, color: Colors.textPrimary },
  phone: { fontFamily: 'IBMPlexSans_400Regular', fontSize: 11, color: Colors.textSecondary },
  qty: { fontFamily: 'IBMPlexSans_400Regular', fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
});
