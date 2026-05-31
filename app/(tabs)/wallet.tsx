import TransactionRow from '@/components/wallet/TransactionRow';
import AfriButton from '@/components/ui/AfriButton';
import CountUp from '@/components/ui/CountUp';
import { Colors } from '@/constants/colors';
import { requestWithdraw } from '@/services/wallet.service';
import { useWalletStore } from '@/store/wallet.store';
import React, { useEffect, useState } from 'react';
import {
  Alert, RefreshControl, ScrollView, StyleSheet,
  Text, TextInput, TouchableOpacity, View, Modal,
} from 'react-native';

type Tab = 'disponible' | 'attente' | 'historique';

export default function WalletScreen() {
  const { wallet, transactions, loading, fetchWallet, fetchTransactions } = useWalletStore();
  const [activeTab, setActiveTab] = useState<Tab>('disponible');
  const [showWithdraw, setShowWithdraw] = useState(false);
  const [amount, setAmount] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchWallet();
    fetchTransactions();
  }, []);

  async function handleWithdraw() {
    const val = parseInt(amount, 10);
    if (!val || val < 500) return Alert.alert('Minimum 500 FCFA');
    setSubmitting(true);
    try {
      await requestWithdraw(val);
      Alert.alert('✓ Demande envoyée', `Votre virement de ${val.toLocaleString('fr-FR')} FCFA sera traité sous 24h.`);
      setShowWithdraw(false);
      setAmount('');
      fetchWallet();
    } catch (e: any) {
      Alert.alert('Erreur', e.message);
    } finally {
      setSubmitting(false);
    }
  }

  const TABS: { key: Tab; label: string }[] = [
    { key: 'disponible', label: 'Disponible' },
    { key: 'attente', label: 'En attente' },
    { key: 'historique', label: 'Historique' },
  ];

  return (
    <View style={styles.root}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Finances</Text>
        <Text style={styles.subtitle}>Votre portefeuille AfriMarket</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={() => { fetchWallet(); fetchTransactions(); }} tintColor={Colors.gold} />}
      >
        {/* Balance hero card */}
        <View style={styles.heroCard}>
          <View style={styles.goldTop} />
          <View style={styles.heroInner}>
            <Text style={styles.heroLabel}>Solde total disponible</Text>
            <CountUp
              value={wallet?.disponible ?? 0}
              duration={1500}
              suffix=" FCFA"
              style={styles.heroBalance}
            />
            <Text style={styles.heroSub}>
              En attente (escrow) :{' '}
              <Text style={{ color: Colors.blue }}>
                {Math.round(wallet?.enAttente ?? 0).toLocaleString('fr-FR')} FCFA
              </Text>
            </Text>
            <AfriButton
              label="Virer maintenant"
              variant="gold"
              size="md"
              onPress={() => setShowWithdraw(true)}
              style={{ marginTop: 16, alignSelf: 'flex-start' }}
            />
            {/* MoMo providers */}
            <View style={styles.providers}>
              <View style={styles.providerChip}>
                <Text style={styles.providerText}>🟡 MTN MoMo</Text>
              </View>
              <View style={styles.providerChip}>
                <Text style={styles.providerText}>🟠 Orange Money</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Tabs */}
        <View style={styles.tabRow}>
          {TABS.map((t) => (
            <TouchableOpacity
              key={t.key}
              style={[styles.tab, activeTab === t.key && styles.tabActive]}
              onPress={() => setActiveTab(t.key)}
            >
              <Text style={[styles.tabText, activeTab === t.key && styles.tabTextActive]}>
                {t.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Tab content */}
        <View style={styles.tabContent}>
          {activeTab === 'disponible' && (
            <View style={styles.balanceInfo}>
              <Text style={styles.balanceLabel}>Solde disponible</Text>
              <Text style={styles.balanceAmount}>
                {Math.round(wallet?.disponible ?? 0).toLocaleString('fr-FR')} FCFA
              </Text>
              <Text style={styles.balanceHint}>
                Reversement automatique à 18h si solde {'>'}  500 FCFA
              </Text>
            </View>
          )}

          {activeTab === 'attente' && (
            <View>
              <Text style={styles.hintText}>
                Ces fonds sont bloqués en escrow jusqu'à confirmation de livraison.
              </Text>
              <View style={styles.escrowCard}>
                <Text style={styles.escrowLabel}>Escrow total</Text>
                <Text style={styles.escrowAmount}>
                  {Math.round(wallet?.enAttente ?? 0).toLocaleString('fr-FR')} FCFA
                </Text>
                <Text style={styles.escrowSub}>Libération après confirmation acheteur (J+1 auto)</Text>
              </View>
            </View>
          )}

          {activeTab === 'historique' && (
            <View>
              {transactions.length > 0
                ? transactions.map((tx) => <TransactionRow key={tx.id} tx={tx} />)
                : (
                  <View style={styles.emptyHistory}>
                    <Text style={styles.emptyHistoryIcon}>◎</Text>
                    <Text style={styles.emptyHistoryText}>Aucune transaction pour le moment</Text>
                  </View>
                )
              }
            </View>
          )}
        </View>

        <View style={{ height: 60 }} />
      </ScrollView>

      {/* Withdraw Modal */}
      <Modal visible={showWithdraw} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <View style={styles.goldTop} />
            <View style={{ padding: 24 }}>
              <Text style={styles.modalTitle}>Demander un virement</Text>
              <Text style={styles.modalSub}>
                Solde disponible : {Math.round(wallet?.disponible ?? 0).toLocaleString('fr-FR')} FCFA
              </Text>
              <Text style={styles.fieldLabel}>Montant (FCFA)</Text>
              <TextInput
                style={styles.amountInput}
                value={amount}
                onChangeText={setAmount}
                keyboardType="numeric"
                placeholder="Ex: 10000"
                placeholderTextColor={Colors.textDim}
              />
              <View style={styles.modalBtns}>
                <AfriButton label="Annuler" variant="outline" onPress={() => setShowWithdraw(false)} style={{ flex: 1 }} />
                <AfriButton label="Confirmer" onPress={handleWithdraw} loading={submitting} style={{ flex: 1 }} />
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.bg },
  header: { paddingHorizontal: 20, paddingTop: 52, paddingBottom: 16 },
  title: { fontFamily: 'InstrumentSerif_400Regular', fontSize: 26, color: Colors.textPrimary },
  subtitle: { fontFamily: 'IBMPlexSans_400Regular', fontSize: 13, color: Colors.textSecondary, marginTop: 2 },
  content: { padding: 20 },
  heroCard: { backgroundColor: Colors.elevated, borderRadius: 16, borderWidth: 1, borderColor: Colors.border, overflow: 'hidden', marginBottom: 20 },
  goldTop: { height: 2, backgroundColor: Colors.gold },
  heroInner: { padding: 22 },
  heroLabel: { fontFamily: 'IBMPlexSans_600SemiBold', fontSize: 10, letterSpacing: 0.1, textTransform: 'uppercase', color: Colors.textSecondary, marginBottom: 8 },
  heroBalance: { fontFamily: 'InstrumentSerif_400Regular_Italic', fontSize: 38, color: Colors.gold },
  heroSub: { fontFamily: 'IBMPlexSans_400Regular', fontSize: 13, color: Colors.textSecondary, marginTop: 6 },
  providers: { flexDirection: 'row', gap: 8, marginTop: 14 },
  providerChip: { backgroundColor: Colors.card, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6, borderWidth: 1, borderColor: Colors.border },
  providerText: { fontFamily: 'IBMPlexSans_400Regular', fontSize: 12, color: Colors.textSecondary },
  tabRow: { flexDirection: 'row', backgroundColor: Colors.card, borderRadius: 12, padding: 4, marginBottom: 20, borderWidth: 1, borderColor: Colors.border },
  tab: { flex: 1, paddingVertical: 10, borderRadius: 9, alignItems: 'center' },
  tabActive: { backgroundColor: Colors.elevated },
  tabText: { fontFamily: 'IBMPlexSans_500Medium', fontSize: 13, color: Colors.textSecondary },
  tabTextActive: { color: Colors.gold },
  tabContent: { backgroundColor: Colors.card, borderRadius: 14, borderWidth: 1, borderColor: Colors.border, padding: 16 },
  balanceInfo: { alignItems: 'center', paddingVertical: 20, gap: 8 },
  balanceLabel: { fontFamily: 'IBMPlexSans_400Regular', fontSize: 12, color: Colors.textSecondary, textTransform: 'uppercase', letterSpacing: 0.06 },
  balanceAmount: { fontFamily: 'InstrumentSerif_400Regular', fontSize: 36, color: Colors.gold },
  balanceHint: { fontFamily: 'IBMPlexSans_400Regular', fontSize: 12, color: Colors.textSecondary, textAlign: 'center' },
  hintText: { fontFamily: 'IBMPlexSans_400Regular', fontSize: 12, color: Colors.textSecondary, marginBottom: 16, lineHeight: 18 },
  escrowCard: { backgroundColor: Colors.elevated, borderRadius: 12, padding: 18, borderWidth: 1, borderColor: Colors.border, gap: 6 },
  escrowLabel: { fontFamily: 'IBMPlexSans_600SemiBold', fontSize: 10, letterSpacing: 0.1, textTransform: 'uppercase', color: Colors.textSecondary },
  escrowAmount: { fontFamily: 'InstrumentSerif_400Regular', fontSize: 28, color: Colors.blue },
  escrowSub: { fontFamily: 'IBMPlexSans_400Regular', fontSize: 12, color: Colors.textSecondary },
  emptyHistory: { alignItems: 'center', paddingVertical: 40, gap: 10 },
  emptyHistoryIcon: { fontSize: 32, color: Colors.textSecondary },
  emptyHistoryText: { fontFamily: 'InstrumentSerif_400Regular', fontSize: 16, color: Colors.textSecondary, fontStyle: 'italic' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  modalBox: { backgroundColor: Colors.card, borderTopLeftRadius: 24, borderTopRightRadius: 24, overflow: 'hidden', borderWidth: 1, borderColor: Colors.border },
  modalTitle: { fontFamily: 'InstrumentSerif_400Regular', fontSize: 22, color: Colors.textPrimary, marginBottom: 6 },
  modalSub: { fontFamily: 'IBMPlexSans_400Regular', fontSize: 13, color: Colors.textSecondary, marginBottom: 20 },
  fieldLabel: { fontFamily: 'IBMPlexSans_600SemiBold', fontSize: 10, letterSpacing: 0.1, textTransform: 'uppercase', color: Colors.textSecondary, marginBottom: 8 },
  amountInput: { backgroundColor: Colors.bg, borderWidth: 1, borderColor: Colors.border, borderRadius: 10, color: Colors.textPrimary, fontFamily: 'InstrumentSerif_400Regular', fontSize: 24, padding: 14, marginBottom: 20, textAlign: 'center' },
  modalBtns: { flexDirection: 'row', gap: 10 },
});
