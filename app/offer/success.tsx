import { Colors } from '@/constants/colors';
import { router } from 'expo-router';
import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function SuccessScreen() {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const ringAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true }),
      Animated.timing(opacityAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
    ]).start();

    Animated.loop(
      Animated.timing(ringAnim, { toValue: 1, duration: 2000, useNativeDriver: true })
    ).start();

    const timer = setTimeout(() => router.replace('/(tabs)'), 4000);
    return () => clearTimeout(timer);
  }, []);

  const ringRotate = ringAnim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  return (
    <View style={styles.root}>
      {/* Rotating gold ring */}
      <Animated.View style={[styles.ring, { transform: [{ rotate: ringRotate }] }]} />

      <Animated.View style={[styles.content, { transform: [{ scale: scaleAnim }] }]}>
        <Text style={styles.icon}>🌿</Text>
        <Text style={styles.title}>Offre publiée !</Text>
        <Text style={styles.sub}>En attente de validation admin</Text>
        <Text style={styles.hint}>Notre équipe validera votre offre sous 24h.</Text>
        <Text style={styles.hint}>Les acheteurs pourront rejoindre votre groupage dès approbation.</Text>
      </Animated.View>

      <Animated.View style={[styles.btnWrap, { opacity: opacityAnim }]}>
        <TouchableOpacity style={styles.btn} onPress={() => router.replace('/(tabs)')}>
          <Text style={styles.btnText}>Retour au tableau de bord →</Text>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1, backgroundColor: Colors.bg,
    alignItems: 'center', justifyContent: 'center', padding: 32,
  },
  ring: {
    position: 'absolute',
    width: 280, height: 280, borderRadius: 140,
    borderWidth: 2, borderColor: Colors.gold, borderStyle: 'dashed',
    opacity: 0.3,
  },
  content: { alignItems: 'center', gap: 12, marginBottom: 40 },
  icon: { fontSize: 56, marginBottom: 8 },
  title: {
    fontFamily: 'InstrumentSerif_400Regular',
    fontSize: 32, color: Colors.textPrimary, textAlign: 'center',
  },
  sub: {
    fontFamily: 'InstrumentSerif_400Regular_Italic',
    fontSize: 18, color: Colors.gold, textAlign: 'center',
  },
  hint: {
    fontFamily: 'IBMPlexSans_400Regular',
    fontSize: 14, color: Colors.textSecondary, textAlign: 'center', lineHeight: 20,
  },
  btnWrap: { position: 'absolute', bottom: 60, left: 32, right: 32 },
  btn: {
    backgroundColor: Colors.goldDim,
    borderRadius: 14, borderWidth: 1, borderColor: Colors.goldBorder,
    padding: 16, alignItems: 'center',
  },
  btnText: { fontFamily: 'IBMPlexSans_600SemiBold', fontSize: 15, color: Colors.gold },
});
