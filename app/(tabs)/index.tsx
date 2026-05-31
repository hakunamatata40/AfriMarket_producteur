import ActivityFeed from '@/components/dashboard/ActivityFeed';
import OfferMiniCard from '@/components/dashboard/OfferMiniCard';
import StatsRow from '@/components/dashboard/StatsRow';
import WalletHeroCard from '@/components/dashboard/WalletHeroCard';
import OfflineBar from '@/components/ui/OfflineBar';
import { Colors } from '@/constants/colors';
import { getDashboardStats, DashboardStats } from '@/services/dashboard.service';
import { getWallet } from '@/services/wallet.service';
import { useAuthStore } from '@/store/auth.store';
import { useOfferStore } from '@/store/offer.store';
import { router } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
  RefreshControl, ScrollView, StyleSheet,
  Text, TouchableOpacity, View,
} from 'react-native';

export default function DashboardScreen() {
  const user = useAuthStore((s) => s.user);
  const { offers, fetchOffers } = useOfferStore();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [wallet, setWallet] = useState({ disponible: 0, enAttente: 0 });
  const [refreshing, setRefreshing] = useState(false);
  const firstName = user?.fullName?.split(' ')[0] ?? 'Producteur';

  async function load() {
    try {
      const [s, w] = await Promise.all([getDashboardStats(), getWallet()]);
      setStats(s);
      setWallet({ disponible: Number(w.disponible), enAttente: Number(w.enAttente) });
    } catch (e: any) {
      if (String(e.message).includes('401')) useAuthStore.getState().logout();
    }
    await fetchOffers();
  }

  useEffect(() => { load(); }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }, []);

  const activeOffers = offers.filter((o) =>
    ['ACTIVE', 'THRESHOLD_REACHED', 'DELIVERING'].includes(o.status)
  );

  return (
    <View style={styles.root}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.gold} />}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.appName}>AfriMarket Pro</Text>
            <Text style={styles.greeting}>Bonjour, {firstName}</Text>
            <View style={styles.zonePill}>
              <Text style={styles.zonePillText}>📍 {user?.zoneName ?? 'Yaoundé'}</Text>
            </View>
          </View>
          <TouchableOpacity onPress={() => router.push('/(tabs)/profile')} style={styles.avatarBtn}>
            <Text style={styles.avatarText}>{firstName.charAt(0).toUpperCase()}</Text>
          </TouchableOpacity>
        </View>

        <WalletHeroCard
          disponible={wallet.disponible}
          enAttente={wallet.enAttente}
          onWithdraw={() => router.push('/(tabs)/wallet')}
          onRefresh={load}
        />

        {activeOffers.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionLabel}>Offres en cours</Text>
              <TouchableOpacity onPress={() => router.push('/(tabs)/offers')}>
                <Text style={styles.seeAll}>Tout voir →</Text>
              </TouchableOpacity>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {activeOffers.map((o) => <OfferMiniCard key={o.id} offer={o} />)}
            </ScrollView>
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Ce mois</Text>
          <StatsRow stats={stats} />
        </View>

        {offers.length > 0 && (
          <View style={styles.section}>
            <ActivityFeed offers={offers} />
          </View>
        )}

        {offers.length === 0 && (
          <TouchableOpacity style={styles.emptyCard} onPress={() => router.push('/offer/create' as any)}>
            <Text style={styles.emptyIcon}>🌿</Text>
            <Text style={styles.emptyTitle}>Publiez votre première offre</Text>
            <Text style={styles.emptyDesc}>Connectez-vous directement aux acheteurs de Yaoundé</Text>
            <View style={styles.emptyBtn}>
              <Text style={styles.emptyBtnText}>+ Créer une offre →</Text>
            </View>
          </TouchableOpacity>
        )}

        <View style={{ height: 90 }} />
      </ScrollView>

      <TouchableOpacity style={styles.fab} onPress={() => router.push('/offer/create' as any)} activeOpacity={0.85}>
        <Text style={styles.fabText}>+ Nouvelle offre</Text>
      </TouchableOpacity>

      <OfflineBar />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.bg },
  scroll: { flex: 1 },
  content: { padding: 20, paddingTop: 52 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 },
  appName: { fontFamily: 'IBMPlexSans_400Regular', fontSize: 11, color: Colors.textSecondary, letterSpacing: 0.06, textTransform: 'uppercase' },
  greeting: { fontFamily: 'InstrumentSerif_400Regular_Italic', fontSize: 24, color: Colors.textPrimary, marginTop: 4 },
  zonePill: { marginTop: 6, alignSelf: 'flex-start', backgroundColor: Colors.greenDim, borderRadius: 20, borderWidth: 1, borderColor: Colors.green + '30', paddingHorizontal: 10, paddingVertical: 3 },
  zonePillText: { fontFamily: 'IBMPlexSans_400Regular', fontSize: 11, color: Colors.green },
  avatarBtn: { width: 42, height: 42, borderRadius: 21, backgroundColor: Colors.goldDim, borderWidth: 2, borderColor: Colors.goldBorder, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontFamily: 'IBMPlexSans_600SemiBold', fontSize: 16, color: Colors.gold },
  section: { marginBottom: 20 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  sectionLabel: { fontFamily: 'IBMPlexSans_500Medium', fontSize: 11, letterSpacing: 0.06, textTransform: 'uppercase', color: Colors.textSecondary },
  seeAll: { fontFamily: 'IBMPlexSans_400Regular', fontSize: 12, color: Colors.gold },
  emptyCard: { backgroundColor: Colors.card, borderRadius: 16, borderWidth: 1, borderColor: Colors.border, padding: 28, alignItems: 'center', gap: 8 },
  emptyIcon: { fontSize: 40, marginBottom: 4 },
  emptyTitle: { fontFamily: 'InstrumentSerif_400Regular', fontSize: 20, color: Colors.textPrimary, textAlign: 'center' },
  emptyDesc: { fontFamily: 'IBMPlexSans_400Regular', fontSize: 13, color: Colors.textSecondary, textAlign: 'center', lineHeight: 18 },
  emptyBtn: { marginTop: 8, backgroundColor: Colors.goldDim, borderRadius: 10, paddingHorizontal: 20, paddingVertical: 10, borderWidth: 1, borderColor: Colors.goldBorder },
  emptyBtnText: { fontFamily: 'IBMPlexSans_600SemiBold', fontSize: 13, color: Colors.gold },
  fab: { position: 'absolute', bottom: 80, right: 20, backgroundColor: Colors.gold, borderRadius: 28, paddingHorizontal: 20, paddingVertical: 14, shadowColor: Colors.gold, shadowOpacity: 0.4, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 8 },
  fabText: { fontFamily: 'IBMPlexSans_600SemiBold', fontSize: 14, color: '#0F1F0F' },
});
