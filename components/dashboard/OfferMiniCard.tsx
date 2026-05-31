import StatusPill from '@/components/ui/StatusPill';
import { Colors } from '@/constants/colors';
import { BASE_URL } from '@/constants/api';
import { Offer } from '@/services/offer.service';
import { router } from 'expo-router';
import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface Props { offer: Offer; }

export default function OfferMiniCard({ offer }: Props) {
  const thumbUrl = offer.photoUrls?.[0]
    ? (offer.photoUrls[0].startsWith('http') ? offer.photoUrls[0] : `${BASE_URL}${offer.photoUrls[0]}`)
    : null;

  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.8}
      onPress={() => router.push(`/offer/${offer.id}` as any)}
    >
      <View style={styles.thumb}>
        {thumbUrl
          ? <Image source={{ uri: thumbUrl }} style={styles.thumbImg} />
          : <Text style={styles.thumbPlaceholder}>🌿</Text>
        }
      </View>

      <Text style={styles.title} numberOfLines={2}>{offer.title}</Text>

      <StatusPill status={offer.status} />

      {/* Progress bar */}
      <View style={styles.progressBg}>
        <View style={[styles.progressFill, { width: `${offer.progressPercent}%` }]} />
      </View>
      <Text style={styles.progressText}>{offer.progressPercent}%</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 140,
    backgroundColor: Colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 12,
    marginRight: 10,
    gap: 6,
  },
  thumb: {
    width: 40, height: 40,
    borderRadius: 8,
    backgroundColor: Colors.elevated,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  thumbImg: { width: 40, height: 40 },
  thumbPlaceholder: { fontSize: 20 },
  title: {
    fontFamily: 'IBMPlexSans_500Medium',
    fontSize: 12,
    color: Colors.textPrimary,
    lineHeight: 16,
  },
  progressBg: { height: 4, backgroundColor: Colors.border, borderRadius: 99, marginTop: 2 },
  progressFill: { height: 4, backgroundColor: Colors.gold, borderRadius: 99 },
  progressText: { fontFamily: 'IBMPlexSans_400Regular', fontSize: 9, color: Colors.textSecondary },
});
