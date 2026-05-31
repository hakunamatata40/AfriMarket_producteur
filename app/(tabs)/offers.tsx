import AfriCard from '@/components/ui/AfriCard';
import StatusPill from '@/components/ui/StatusPill';
import { Colors } from '@/constants/colors';
import { BASE_URL } from '@/constants/api';
import { cancelOffer } from '@/services/offer.service';
import { useOfferStore } from '@/store/offer.store';
import { router } from 'expo-router';
import React, { useEffect } from 'react';
import {
  Alert, Image, RefreshControl, ScrollView,
  StyleSheet, Text, TouchableOpacity, View,
} from 'react-native';

export default function OffersScreen() {
  const { offers, loading, fetchOffers } = useOfferStore();

  useEffect(() => { fetchOffers(); }, []);

  function handleCancel(id: number, title: string) {
    Alert.alert('Annuler l\'offre', `Annuler "${title}" ?`, [
      { text: 'Non', style: 'cancel' },
      {
        text: 'Oui, annuler', style: 'destructive',
        onPress: async () => {
          try { await cancelOffer(id); await fetchOffers(); }
          catch (e: any) { Alert.alert('Erreur', e.message); }
        },
      },
    ]);
  }

  const grouped = {
    active: offers.filter((o) => ['ACTIVE', 'THRESHOLD_REACHED', 'DELIVERING'].includes(o.status)),
    pending: offers.filter((o) => ['DRAFT', 'PENDING_REVIEW'].includes(o.status)),
    done: offers.filter((o) => ['COMPLETED', 'EXPIRED', 'CANCELLED'].includes(o.status)),
  };

  function OfferCard({ offer }: { offer: (typeof offers)[0] }) {
    const thumb = offer.photoUrls?.[0]
      ? (offer.photoUrls[0].startsWith('http') ? offer.photoUrls[0] : `${BASE_URL}${offer.photoUrls[0]}`)
      : null;

    return (
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => router.push(`/offer/${offer.id}` as any)}
      >
        <AfriCard style={styles.card}>
          <View style={styles.cardInner}>
            <View style={styles.thumb}>
              {thumb
                ? <Image source={{ uri: thumb }} style={styles.thumbImg} />
                : <Text style={styles.thumbEmoji}>🌿</Text>}
            </View>

            <View style={styles.cardBody}>
              <View style={styles.cardRow}>
                <Text style={styles.cardTitle} numberOfLines={1}>{offer.title}</Text>
                <StatusPill status={offer.status} />
              </View>

              <Text style={styles.price}>
                {Math.round(offer.pricePerUnit).toLocaleString('fr-FR')} FCFA / {offer.unitLabel}
              </Text>

              <View style={styles.progressRow}>
                <View style={styles.progressBg}>
                  <View style={[styles.progressFill, { width: `${offer.progressPercent}%` }]} />
                </View>
                <Text style={styles.progressLabel}>
                  {offer.currentQtyOrdered}/{offer.minThreshold} {offer.unitLabel}
                </Text>
              </View>
            </View>

            <View style={styles.cardActions}>
              {['DRAFT', 'PENDING_REVIEW'].includes(offer.status) && (
                <TouchableOpacity
                  onPress={() => handleCancel(offer.id, offer.title)}
                  style={styles.cancelBtn}
                >
                  <Text style={styles.cancelText}>✕</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </AfriCard>
      </TouchableOpacity>
    );
  }

  function Section({ title, items }: { title: string; items: typeof offers }) {
    if (!items.length) return null;
    return (
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>{title}</Text>
        {items.map((o) => <OfferCard key={o.id} offer={o} />)}
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Mes offres</Text>
          <Text style={styles.subtitle}>{offers.length} offre(s) au total</Text>
        </View>
        <TouchableOpacity
          style={styles.createBtn}
          onPress={() => router.push('/offer/create' as any)}
        >
          <Text style={styles.createBtnText}>+ Créer</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchOffers} tintColor={Colors.gold} />}
        showsVerticalScrollIndicator={false}
      >
        <Section title="● En cours" items={grouped.active} />
        <Section title="◉ En attente / Brouillon" items={grouped.pending} />
        <Section title="◎ Archivées" items={grouped.done} />

        {!offers.length && !loading && (
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>🌱</Text>
            <Text style={styles.emptyText}>Aucune offre pour le moment</Text>
            <TouchableOpacity
              style={styles.emptyBtn}
              onPress={() => router.push('/offer/create' as any)}
            >
              <Text style={styles.emptyBtnText}>Créer ma première offre →</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.bg },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingTop: 52, paddingBottom: 16,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  title: { fontFamily: 'InstrumentSerif_400Regular', fontSize: 24, color: Colors.textPrimary },
  subtitle: { fontFamily: 'IBMPlexSans_400Regular', fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  createBtn: {
    backgroundColor: Colors.gold, borderRadius: 10, paddingHorizontal: 16, paddingVertical: 9,
  },
  createBtnText: { fontFamily: 'IBMPlexSans_600SemiBold', fontSize: 13, color: '#0F1F0F' },
  scroll: { flex: 1 },
  content: { padding: 20 },
  section: { marginBottom: 24 },
  sectionLabel: {
    fontFamily: 'IBMPlexSans_600SemiBold', fontSize: 10, letterSpacing: 0.1, textTransform: 'uppercase',
    color: Colors.textSecondary, marginBottom: 10,
  },
  card: { marginBottom: 10 },
  cardInner: { flexDirection: 'row', padding: 14, gap: 12, alignItems: 'center' },
  thumb: {
    width: 52, height: 52, borderRadius: 10, backgroundColor: Colors.elevated,
    alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0,
  },
  thumbImg: { width: 52, height: 52 },
  thumbEmoji: { fontSize: 24 },
  cardBody: { flex: 1, gap: 4 },
  cardRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 },
  cardTitle: { fontFamily: 'IBMPlexSans_500Medium', fontSize: 14, color: Colors.textPrimary, flex: 1 },
  price: { fontFamily: 'InstrumentSerif_400Regular', fontSize: 14, color: Colors.gold },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  progressBg: { flex: 1, height: 4, backgroundColor: Colors.border, borderRadius: 99 },
  progressFill: { height: 4, backgroundColor: Colors.gold, borderRadius: 99 },
  progressLabel: { fontFamily: 'IBMPlexSans_400Regular', fontSize: 10, color: Colors.textSecondary, minWidth: 60 },
  cardActions: { alignItems: 'center' },
  cancelBtn: { padding: 6, backgroundColor: Colors.redDim, borderRadius: 6 },
  cancelText: { fontSize: 12, color: Colors.red },
  empty: { alignItems: 'center', paddingVertical: 60, gap: 12 },
  emptyIcon: { fontSize: 48 },
  emptyText: { fontFamily: 'InstrumentSerif_400Regular', fontSize: 18, color: Colors.textSecondary },
  emptyBtn: { backgroundColor: Colors.goldDim, borderRadius: 10, paddingHorizontal: 20, paddingVertical: 12, borderWidth: 1, borderColor: Colors.goldBorder },
  emptyBtnText: { fontFamily: 'IBMPlexSans_600SemiBold', fontSize: 13, color: Colors.gold },
});
