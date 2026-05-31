import { Colors } from '@/constants/colors';
import { useAuthStore } from '@/store/auth.store';
import { router } from 'expo-router';
import React from 'react';
import {
  Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View,
} from 'react-native';
import Svg, { Polygon } from 'react-native-svg';

const BADGES = [
  { id: 1, name: 'Vérifié', icon: '✓', color: Colors.green, unlocked: true },
  { id: 2, name: 'Régulier', icon: '⭐', color: Colors.gold, unlocked: true },
  { id: 3, name: 'Top Vendeur', icon: '🏆', color: Colors.gold, unlocked: false },
];

function HexBadge({ color, icon, name, unlocked }: { color: string; icon: string; name: string; unlocked: boolean }) {
  return (
    <View style={[styles.badgeWrap, !unlocked && { opacity: 0.35 }]}>
      <Svg width={60} height={52} viewBox="0 0 60 52">
        <Polygon
          points="30,2 58,16 58,36 30,50 2,36 2,16"
          fill={color + '20'}
          stroke={color}
          strokeWidth={1.5}
        />
      </Svg>
      <Text style={[styles.badgeIcon, { position: 'absolute', top: 12 }]}>{icon}</Text>
      <Text style={[styles.badgeName, { color }]}>{name}</Text>
    </View>
  );
}

function SettingRow({ label, sub, onPress, danger }: { label: string; sub?: string; onPress?: () => void; danger?: boolean }) {
  return (
    <TouchableOpacity style={styles.settingRow} onPress={onPress}>
      <View style={styles.settingInfo}>
        <Text style={[styles.settingLabel, danger && { color: Colors.red }]}>{label}</Text>
        {sub && <Text style={styles.settingSub}>{sub}</Text>}
      </View>
      <Text style={[styles.chevron, danger && { color: Colors.red }]}>›</Text>
    </TouchableOpacity>
  );
}

export default function ProfileScreen() {
  const { user, logout } = useAuthStore();
  const firstName = user?.fullName?.split(' ')[0] ?? 'P';

  function handleLogout() {
    Alert.alert('Déconnexion', 'Voulez-vous vous déconnecter ?', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Déconnecter', style: 'destructive',
        onPress: async () => { await logout(); router.replace('/(auth)/login'); },
      },
    ]);
  }

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <Text style={styles.headerTitle}>Profil</Text>

      {/* Avatar hero */}
      <View style={styles.avatarSection}>
        <View style={styles.avatarRing}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{firstName.charAt(0).toUpperCase()}</Text>
          </View>
        </View>
        <Text style={styles.name}>{user?.fullName ?? '—'}</Text>
        <Text style={styles.verifiedBadge}>✓ Producteur Vérifié</Text>

        <View style={styles.ratingRow}>
          <Text style={styles.stars}>{'★'.repeat(Math.round(user?.ratingAvg ?? 0))}</Text>
          <Text style={styles.ratingText}>
            {user?.ratingAvg?.toFixed(1) ?? '—'} / 5 ({user?.ratingCount ?? 0} avis)
          </Text>
        </View>

        <View style={styles.zonePill}>
          <Text style={styles.zonePillText}>📍 {user?.zoneName ?? 'Zone non définie'}</Text>
        </View>
      </View>

      {/* Badges */}
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Badges obtenus</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.badgeScroll}>
          {BADGES.map((b) => (
            <HexBadge key={b.id} color={b.color} icon={b.icon} name={b.name} unlocked={b.unlocked} />
          ))}
        </ScrollView>
      </View>

      {/* Stats grid */}
      <View style={styles.statsGrid}>
        {[
          { label: 'Offres publiées', value: '6', color: Colors.green },
          { label: 'FCFA générés', value: '0', color: Colors.gold },
          { label: 'Offres complètes', value: '1', color: Colors.green },
          { label: 'Taux de succès', value: '100%', color: Colors.gold },
        ].map((s) => (
          <View key={s.label} style={styles.statCell}>
            <Text style={[styles.statValue, { color: s.color }]}>{s.value}</Text>
            <Text style={styles.statLabel}>{s.label}</Text>
          </View>
        ))}
      </View>

      {/* Account info */}
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Compte</Text>
        <View style={styles.settingsCard}>
          <SettingRow label="Numéro de téléphone" sub={user?.phone ?? '—'} />
          <View style={styles.settingDivider} />
          <SettingRow label="Mobile Money" sub={`${user?.momoProvider ?? 'MTN'} · ${user?.momoNumber ?? '—'}`} />
          <View style={styles.settingDivider} />
          <SettingRow label="Statut du compte" sub={user?.status ?? '—'} />
        </View>
      </View>

      {/* Support / Logout */}
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Support</Text>
        <View style={styles.settingsCard}>
          <SettingRow label="Contacter le support" sub="Disponible 8h–18h" onPress={() => Alert.alert('Support', 'WhatsApp: +237 6XX XXX XXX')} />
          <View style={styles.settingDivider} />
          <SettingRow label="À propos d'AfriMarket" onPress={() => Alert.alert('AfriMarket v1.0', 'Plateforme P2P agricole\nYaoundé, Cameroun')} />
          <View style={styles.settingDivider} />
          <SettingRow label="Se déconnecter" onPress={handleLogout} danger />
        </View>
      </View>

      <Text style={styles.footer}>AfriMarket Producteur v1.0 • Yaoundé</Text>
      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.bg },
  content: { padding: 20, paddingTop: 52 },
  headerTitle: { fontFamily: 'InstrumentSerif_400Regular', fontSize: 26, color: Colors.textPrimary, marginBottom: 24 },
  avatarSection: { alignItems: 'center', marginBottom: 28, gap: 6 },
  avatarRing: {
    width: 104, height: 104, borderRadius: 52,
    borderWidth: 3, borderColor: Colors.gold,
    shadowColor: Colors.gold, shadowOpacity: 0.35, shadowRadius: 12, elevation: 8,
    alignItems: 'center', justifyContent: 'center',
  },
  avatar: {
    width: 92, height: 92, borderRadius: 46,
    backgroundColor: Colors.goldDim, alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { fontFamily: 'InstrumentSerif_400Regular', fontSize: 36, color: Colors.gold },
  name: { fontFamily: 'InstrumentSerif_400Regular', fontSize: 22, color: Colors.textPrimary, marginTop: 6 },
  verifiedBadge: {
    fontFamily: 'InstrumentSerif_400Regular_Italic', fontSize: 14, color: Colors.green,
    backgroundColor: Colors.greenDim, paddingHorizontal: 14, paddingVertical: 4, borderRadius: 20,
  },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  stars: { color: Colors.gold, fontSize: 14 },
  ratingText: { fontFamily: 'IBMPlexSans_400Regular', fontSize: 13, color: Colors.textSecondary },
  zonePill: {
    backgroundColor: Colors.greenDim, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 4,
    borderWidth: 1, borderColor: Colors.green + '30',
  },
  zonePillText: { fontFamily: 'IBMPlexSans_400Regular', fontSize: 12, color: Colors.green },
  section: { marginBottom: 24 },
  sectionLabel: {
    fontFamily: 'IBMPlexSans_600SemiBold', fontSize: 10, letterSpacing: 0.1,
    textTransform: 'uppercase', color: Colors.textSecondary, marginBottom: 12,
  },
  badgeScroll: { paddingBottom: 4 },
  badgeWrap: { alignItems: 'center', marginRight: 16, width: 70 },
  badgeIcon: { fontSize: 20 },
  badgeName: { fontFamily: 'IBMPlexSans_500Medium', fontSize: 10, marginTop: 4, textAlign: 'center' },
  statsGrid: {
    flexDirection: 'row', flexWrap: 'wrap', gap: 1,
    backgroundColor: Colors.border, borderRadius: 14, overflow: 'hidden', marginBottom: 24,
  },
  statCell: {
    width: '50%', backgroundColor: Colors.card,
    padding: 18, alignItems: 'center', gap: 4,
  },
  statValue: { fontFamily: 'InstrumentSerif_400Regular', fontSize: 26 },
  statLabel: { fontFamily: 'IBMPlexSans_400Regular', fontSize: 11, color: Colors.textSecondary, textAlign: 'center' },
  settingsCard: { backgroundColor: Colors.card, borderRadius: 14, borderWidth: 1, borderColor: Colors.border, overflow: 'hidden' },
  settingRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 16 },
  settingInfo: { flex: 1 },
  settingLabel: { fontFamily: 'IBMPlexSans_500Medium', fontSize: 15, color: Colors.textPrimary },
  settingSub: { fontFamily: 'IBMPlexSans_400Regular', fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  chevron: { fontSize: 22, color: Colors.textSecondary },
  settingDivider: { height: 1, backgroundColor: Colors.border, marginLeft: 16 },
  footer: { fontFamily: 'IBMPlexSans_400Regular', fontSize: 11, color: Colors.textDim, textAlign: 'center', marginBottom: 8 },
});
