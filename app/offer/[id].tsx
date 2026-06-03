import LiveBuyerRow from '@/components/offer/LiveBuyerRow';
import ProgressArc from '@/components/ui/ProgressArc';
import AfriButton from '@/components/ui/AfriButton';
import StatusPill from '@/components/ui/StatusPill';
import { Colors } from '@/constants/colors';
import { BASE_URL } from '@/constants/api';
import { confirmDelivery, getOffer, getOfferOrders, Offer, OrderBuyer } from '@/services/offer.service';
import { useOfferStore } from '@/store/offer.store';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert, Animated, Image, ImageBackground, RefreshControl,
  ScrollView, StyleSheet, Text, TouchableOpacity, View,
} from 'react-native';

function Countdown({ expiresAt }: { expiresAt?: string }) {
  const [text, setText] = useState('—');
  useEffect(() => {
    if (!expiresAt) return;
    const update = () => {
      const diff = new Date(expiresAt).getTime() - Date.now();
      if (diff <= 0) { setText('Expirée'); return; }
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      setText(`${d}j ${h}h ${m}m`);
    };
    update();
    const t = setInterval(update, 60000);
    return () => clearInterval(t);
  }, [expiresAt]);
  return <Text style={styles.countdown}>{text}</Text>;
}

export default function OfferTrackingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [offer, setOffer] = useState<Offer | null>(null);
  const [buyers, setBuyers] = useState<OrderBuyer[]>([]);
  const [loading, setLoading] = useState(true);
  const [confirming, setConfirming] = useState(false);
  const updateOffer = useOfferStore((s) => s.updateOffer);
  const flashAnim = useRef(new Animated.Value(0)).current;

  async function load() {
    if (!id) return;
    try {
      const [o, b] = await Promise.all([getOffer(Number(id)), getOfferOrders(Number(id))]);
      const prevThreshold = offer?.status !== 'THRESHOLD_REACHED' && o.status === 'THRESHOLD_REACHED';
      setOffer(o);
      setBuyers(b);
      if (prevThreshold) triggerCelebration();
    } catch (e: any) {
      Alert.alert('Erreur', e.message);
    } finally {
      setLoading(false);
    }
  }

  function triggerCelebration() {
    Animated.sequence([
      Animated.timing(flashAnim, { toValue: 1, duration: 200, useNativeDriver: true }),
      Animated.timing(flashAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]).start();
  }

  useEffect(() => {
    load();
    const interval = setInterval(load, 15000); // poll every 15s
    return () => clearInterval(interval);
  }, [id]);

  async function handleConfirmDelivery() {
    if (!offer) return;
    setConfirming(true);
    try {
      const updated = await confirmDelivery(offer.id);
      updateOffer(updated);
      setOffer(updated);
      Alert.alert('✓ Envoi confirmé', 'Les acheteurs ont été notifiés. La livraison est en cours.');
    } catch (e: any) {
      Alert.alert('Erreur', e.message);
    } finally {
      setConfirming(false);
    }
  }

  const heroUrl = offer?.photoUrls?.[0]
    ? (offer.photoUrls[0].startsWith('http') ? offer.photoUrls[0] : `${BASE_URL}${offer.photoUrls[0]}`)
    : null;

  if (!offer && loading) {
    return (
      <View style={[styles.root, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: Colors.textSecondary, fontFamily: 'IBMPlexSans_400Regular' }}>Chargement...</Text>
      </View>
    );
  }

  if (!offer) {
    return (
      <View style={[styles.root, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: Colors.red, fontFamily: 'IBMPlexSans_400Regular' }}>Offre introuvable</Text>
        <TouchableOpacity onPress={() => router.back()} style={{ marginTop: 16 }}>
          <Text style={{ color: Colors.gold, fontFamily: 'IBMPlexSans_400Regular' }}>← Retour</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const thresholdReached = offer.status === 'THRESHOLD_REACHED';
  const canConfirm = thresholdReached;

  return (
    <View style={styles.root}>
      {/* Flash overlay for threshold celebration */}
      <Animated.View
        style={[styles.flash, { opacity: flashAnim }]}
        pointerEvents="none"
      />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor={Colors.gold} />}
      >
        {/* Hero image */}
        <View style={styles.heroWrap}>
          {heroUrl ? (
            <ImageBackground source={{ uri: heroUrl }} style={styles.hero} blurRadius={8}>
              <View style={styles.heroOverlay} />
              <HeroContent offer={offer} />
            </ImageBackground>
          ) : (
            <View style={[styles.hero, { backgroundColor: Colors.elevated }]}>
              <HeroContent offer={offer} />
            </View>
          )}
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Text style={styles.backBtnText}>←</Text>
          </TouchableOpacity>
        </View>

        {/* Groupage progress */}
        <View style={styles.arcSection}>
          <ProgressArc
            current={Number(offer.currentQtyOrdered)}
            max={Number(offer.minThreshold)}
            size={240}
            unit={offer.unitLabel}
          />
        </View>

        {/* Countdown */}
        <View style={styles.infoRow}>
          <View style={styles.infoCell}>
            <Text style={styles.infoCellLabel}>EXPIRATION</Text>
            <Countdown expiresAt={offer.expiresAt} />
          </View>
          <View style={styles.infoCell}>
            <Text style={styles.infoCellLabel}>ACHETEURS</Text>
            <Text style={styles.infoValue}>{buyers.length}</Text>
          </View>
          <View style={styles.infoCell}>
            <Text style={styles.infoCellLabel}>PRIX / {offer.unitLabel?.toUpperCase()}</Text>
            <Text style={styles.infoValue}>{Math.round(offer.pricePerUnit).toLocaleString('fr-FR')} F</Text>
          </View>
        </View>

        {/* Buyers list */}
        {buyers.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Acheteurs ({buyers.length})</Text>
            {buyers.map((b, i) => <LiveBuyerRow key={b.id} order={b} index={i} />)}
          </View>
        )}

        {buyers.length === 0 && (
          <View style={styles.noBuyers}>
            <Text style={styles.noBuyersText}>En attente des premiers acheteurs…</Text>
          </View>
        )}

        {/* Custom relay management */}
        <View style={styles.section}>
          <TouchableOpacity
            style={styles.relayMgmtBtn}
            onPress={() => router.push(`/offer/relays/${id}` as any)}
          >
            <Text style={styles.relayMgmtBtnText}>📍 Gérer les points de retrait</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>

      {/* Confirm delivery CTA */}
      {canConfirm && (
        <View style={styles.ctaWrap}>
          <AfriButton
            label="✓ Confirmer l'envoi au relais"
            size="lg"
            onPress={handleConfirmDelivery}
            loading={confirming}
            style={styles.cta}
          />
        </View>
      )}
    </View>
  );
}

function HeroContent({ offer }: { offer: Offer }) {
  return (
    <View style={styles.heroContent}>
      <Text style={styles.heroTitle}>{offer.title}</Text>
      <StatusPill status={offer.status} size="md" />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.bg },
  flash: { ...StyleSheet.absoluteFillObject, backgroundColor: Colors.green, zIndex: 999, pointerEvents: 'none' },
  content: { paddingBottom: 40 },
  heroWrap: { position: 'relative', height: 220 },
  hero: { width: '100%', height: 220, justifyContent: 'flex-end' },
  heroOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(15,31,15,0.6)' },
  heroContent: { padding: 20, gap: 8 },
  heroTitle: { fontFamily: 'InstrumentSerif_400Regular_Italic', fontSize: 22, color: Colors.textPrimary },
  backBtn: {
    position: 'absolute', top: 52, left: 16,
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: 'rgba(15,31,15,0.7)', alignItems: 'center', justifyContent: 'center',
  },
  backBtnText: { fontSize: 18, color: Colors.textPrimary },
  arcSection: { alignItems: 'center', paddingVertical: 24, backgroundColor: Colors.card, borderBottomWidth: 1, borderBottomColor: Colors.border },
  infoRow: { flexDirection: 'row', padding: 20, gap: 0 },
  infoCell: { flex: 1, alignItems: 'center', gap: 4 },
  infoCellLabel: { fontFamily: 'IBMPlexSans_600SemiBold', fontSize: 9, letterSpacing: 0.1, textTransform: 'uppercase', color: Colors.textSecondary },
  countdown: { fontFamily: 'InstrumentSerif_400Regular', fontSize: 18, color: Colors.red },
  infoValue: { fontFamily: 'InstrumentSerif_400Regular', fontSize: 18, color: Colors.textPrimary },
  section: { paddingHorizontal: 20 },
  sectionLabel: { fontFamily: 'IBMPlexSans_600SemiBold', fontSize: 10, letterSpacing: 0.1, textTransform: 'uppercase', color: Colors.textSecondary, marginBottom: 8, marginTop: 16 },
  noBuyers: { alignItems: 'center', paddingVertical: 32 },
  noBuyersText: { fontFamily: 'InstrumentSerif_400Regular_Italic', fontSize: 15, color: Colors.textSecondary },
  ctaWrap: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 20, backgroundColor: Colors.bg, borderTopWidth: 1, borderTopColor: Colors.border },
  cta: { width: '100%' },
  relayMgmtBtn: {
    marginTop: 16,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.goldBorder,
    backgroundColor: Colors.goldDim,
    alignItems: 'center',
  },
  relayMgmtBtnText: {
    fontFamily: 'IBMPlexSans_600SemiBold',
    fontSize: 14,
    color: Colors.gold,
  },
});
