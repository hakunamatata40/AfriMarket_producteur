import { Colors } from '@/constants/colors';
import {
  addCustomRelay,
  CustomRelay,
  deleteCustomRelay,
  fetchCustomRelays,
} from '@/services/customRelay.service';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface NominatimResult {
  display_name: string;
  lat: string;
  lon: string;
}

export default function CustomRelaysScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();

  const [relays, setRelays] = useState<CustomRelay[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  // Form fields
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<NominatimResult[]>([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    load();
  }, [id]);

  async function load() {
    if (!id) return;
    setLoading(true);
    try {
      const data = await fetchCustomRelays(id);
      setRelays(data);
    } catch (e: any) {
      Alert.alert('Erreur', e.message ?? 'Impossible de charger les relais.');
    } finally {
      setLoading(false);
    }
  }

  async function handleSearch() {
    if (!searchQuery.trim()) return;
    setSearching(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(searchQuery)}&format=json&limit=5`,
        { headers: { 'Accept-Language': 'fr', 'User-Agent': 'AfriMarket/1.0' } }
      );
      const data: NominatimResult[] = await res.json();
      setSearchResults(data);
    } catch {
      Alert.alert('Erreur', 'Impossible de rechercher ce lieu.');
    } finally {
      setSearching(false);
    }
  }

  function selectPlace(place: NominatimResult) {
    setAddress(place.display_name);
    setLat(place.lat);
    setLng(place.lon);
    setSearchResults([]);
    setSearchQuery('');
  }

  async function handleAdd() {
    if (!name.trim()) {
      Alert.alert('Champ requis', 'Le nom du point de retrait est obligatoire.');
      return;
    }
    setSaving(true);
    try {
      const relay = await addCustomRelay(id, {
        name: name.trim(),
        address: address.trim() || undefined,
        lat: lat ? parseFloat(lat) : undefined,
        lng: lng ? parseFloat(lng) : undefined,
      });
      setRelays(prev => [...prev, relay]);
      closeModal();
    } catch (e: any) {
      Alert.alert('Erreur', e.message ?? 'Impossible d\'ajouter ce relais.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(relayId: number) {
    Alert.alert('Supprimer', 'Voulez-vous supprimer ce point de retrait ?', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer', style: 'destructive',
        onPress: async () => {
          setDeleting(relayId);
          try {
            await deleteCustomRelay(id, relayId);
            setRelays(prev => prev.filter(r => r.id !== relayId));
          } catch (e: any) {
            Alert.alert('Erreur', e.message ?? 'Impossible de supprimer ce relais.');
          } finally {
            setDeleting(null);
          }
        },
      },
    ]);
  }

  function closeModal() {
    setModalVisible(false);
    setName('');
    setAddress('');
    setLat('');
    setLng('');
    setSearchQuery('');
    setSearchResults([]);
  }

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Points de retrait</Text>
        <TouchableOpacity onPress={() => setModalVisible(true)} style={styles.addBtn}>
          <Text style={styles.addBtnText}>+</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={Colors.gold} />
        </View>
      ) : relays.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.emptyText}>Aucun point de retrait personnalisé.</Text>
          <Text style={styles.emptySubText}>
            Appuyez sur + pour en ajouter un.
          </Text>
        </View>
      ) : (
        <FlatList
          data={relays}
          keyExtractor={r => String(r.id)}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.cardInfo}>
                <Text style={styles.cardName}>{item.name}</Text>
                {!!item.address && (
                  <Text style={styles.cardAddress} numberOfLines={2}>
                    {item.address}
                  </Text>
                )}
                {(item.lat !== 0 || item.lng !== 0) && (
                  <Text style={styles.cardCoords}>
                    {item.lat.toFixed(5)}, {item.lng.toFixed(5)}
                  </Text>
                )}
              </View>
              <TouchableOpacity
                onPress={() => handleDelete(item.id)}
                style={styles.deleteBtn}
                disabled={deleting === item.id}
              >
                {deleting === item.id ? (
                  <ActivityIndicator size="small" color={Colors.red} />
                ) : (
                  <Text style={styles.deleteBtnText}>✕</Text>
                )}
              </TouchableOpacity>
            </View>
          )}
        />
      )}

      {/* Add modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={closeModal}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={[styles.modalSheet, { paddingBottom: insets.bottom + 16 }]}>
            <Text style={styles.modalTitle}>Nouveau point de retrait</Text>

            {/* Nominatim search */}
            <Text style={styles.fieldLabel}>Rechercher un lieu</Text>
            <View style={styles.searchRow}>
              <TextInput
                style={[styles.input, { flex: 1 }]}
                placeholder="Nom du quartier, rue..."
                placeholderTextColor={Colors.textDim}
                value={searchQuery}
                onChangeText={setSearchQuery}
                onSubmitEditing={handleSearch}
                returnKeyType="search"
              />
              <TouchableOpacity onPress={handleSearch} style={styles.searchBtn} disabled={searching}>
                {searching ? (
                  <ActivityIndicator size="small" color={Colors.bg} />
                ) : (
                  <Text style={styles.searchBtnText}>🔍</Text>
                )}
              </TouchableOpacity>
            </View>

            {searchResults.length > 0 && (
              <ScrollView style={styles.resultsList} keyboardShouldPersistTaps="handled">
                {searchResults.map((r, i) => (
                  <TouchableOpacity
                    key={i}
                    onPress={() => selectPlace(r)}
                    style={styles.resultItem}
                  >
                    <Text style={styles.resultText} numberOfLines={2}>
                      {r.display_name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}

            <Text style={styles.fieldLabel}>
              Nom <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={styles.input}
              placeholder="Ex: Boutique Mama Rose"
              placeholderTextColor={Colors.textDim}
              value={name}
              onChangeText={setName}
            />

            <Text style={styles.fieldLabel}>Adresse</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex: Rue de Nlongkak, Yaoundé"
              placeholderTextColor={Colors.textDim}
              value={address}
              onChangeText={setAddress}
            />

            <View style={styles.coordsRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.fieldLabel}>Latitude</Text>
                <TextInput
                  style={styles.input}
                  placeholder="3.848"
                  placeholderTextColor={Colors.textDim}
                  keyboardType="numeric"
                  value={lat}
                  onChangeText={setLat}
                />
              </View>
              <View style={{ width: 12 }} />
              <View style={{ flex: 1 }}>
                <Text style={styles.fieldLabel}>Longitude</Text>
                <TextInput
                  style={styles.input}
                  placeholder="11.502"
                  placeholderTextColor={Colors.textDim}
                  keyboardType="numeric"
                  value={lng}
                  onChangeText={setLng}
                />
              </View>
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity onPress={closeModal} style={styles.cancelBtn}>
                <Text style={styles.cancelBtnText}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleAdd}
                style={[styles.saveBtn, saving && { opacity: 0.6 }]}
                disabled={saving}
              >
                {saving ? (
                  <ActivityIndicator size="small" color={Colors.bg} />
                ) : (
                  <Text style={styles.saveBtnText}>Ajouter</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backBtn: {
    width: 36, height: 36, borderRadius: 18,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: Colors.elevated,
  },
  backBtnText: { fontSize: 18, color: Colors.textPrimary },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontFamily: 'InstrumentSerif_400Regular',
    fontSize: 20,
    color: Colors.textPrimary,
  },
  addBtn: {
    width: 36, height: 36, borderRadius: 18,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: Colors.gold,
  },
  addBtnText: { fontSize: 24, color: Colors.bg, lineHeight: 30 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  emptyText: {
    fontFamily: 'IBMPlexSans_600SemiBold',
    fontSize: 15,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: 8,
  },
  emptySubText: {
    fontFamily: 'IBMPlexSans_400Regular',
    fontSize: 13,
    color: Colors.textDim,
    textAlign: 'center',
  },
  list: { padding: 16, gap: 12 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 14,
    gap: 12,
  },
  cardInfo: { flex: 1 },
  cardName: {
    fontFamily: 'IBMPlexSans_600SemiBold',
    fontSize: 14,
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  cardAddress: {
    fontFamily: 'IBMPlexSans_400Regular',
    fontSize: 12,
    color: Colors.textSecondary,
  },
  cardCoords: {
    fontFamily: 'IBMPlexSans_400Regular',
    fontSize: 11,
    color: Colors.textDim,
    marginTop: 2,
  },
  deleteBtn: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: Colors.redDim,
    alignItems: 'center', justifyContent: 'center',
  },
  deleteBtnText: { color: Colors.red, fontSize: 14 },
  // Modal
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  modalSheet: {
    backgroundColor: Colors.card,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: '92%',
  },
  modalTitle: {
    fontFamily: 'InstrumentSerif_400Regular',
    fontSize: 20,
    color: Colors.gold,
    marginBottom: 16,
    textAlign: 'center',
  },
  fieldLabel: {
    fontFamily: 'IBMPlexSans_600SemiBold',
    fontSize: 11,
    textTransform: 'uppercase',
    color: Colors.textSecondary,
    marginBottom: 6,
    marginTop: 12,
    letterSpacing: 0.5,
  },
  required: { color: Colors.red },
  input: {
    backgroundColor: Colors.elevated,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontFamily: 'IBMPlexSans_400Regular',
    fontSize: 14,
    color: Colors.textPrimary,
  },
  searchRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  searchBtn: {
    backgroundColor: Colors.gold,
    borderRadius: 10,
    padding: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchBtnText: { fontSize: 16 },
  resultsList: {
    maxHeight: 140,
    backgroundColor: Colors.elevated,
    borderRadius: 10,
    marginTop: 4,
    borderWidth: 1,
    borderColor: Colors.goldBorder,
  },
  resultItem: {
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  resultText: {
    fontFamily: 'IBMPlexSans_400Regular',
    fontSize: 12,
    color: Colors.textPrimary,
  },
  coordsRow: { flexDirection: 'row' },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  cancelBtn: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
  },
  cancelBtnText: {
    fontFamily: 'IBMPlexSans_600SemiBold',
    fontSize: 14,
    color: Colors.textSecondary,
  },
  saveBtn: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    backgroundColor: Colors.gold,
    alignItems: 'center',
  },
  saveBtnText: {
    fontFamily: 'IBMPlexSans_600SemiBold',
    fontSize: 14,
    color: Colors.bg,
  },
});
