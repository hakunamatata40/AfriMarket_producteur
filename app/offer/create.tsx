import CategoryGrid from '@/components/offer/CategoryGrid';
import StepIndicator from '@/components/offer/StepIndicator';
import AfriButton from '@/components/ui/AfriButton';
import { Colors } from '@/constants/colors';
import { createOffer, submitOffer, uploadPhoto } from '@/services/offer.service';
import { getRelays, getZones, Relay, Zone } from '@/services/zone.service';
import { useOfferStore } from '@/store/offer.store';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  Alert, Image, KeyboardAvoidingView, Platform,
  ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View,
} from 'react-native';

const UNITS = [
  { key: 'KG', label: 'kg' },
  { key: 'LITER', label: 'litre' },
  { key: 'BUNCH', label: 'botte' },
  { key: 'BOX', label: 'carton' },
  { key: 'PIECE', label: 'pièce' },
];

export default function CreateOfferScreen() {
  const [step, setStep] = useState(1);
  const addOffer = useOfferStore((s) => s.addOffer);

  // Step 1
  const [category, setCategory] = useState('');
  const [title, setTitle] = useState('');

  // Step 2
  const [price, setPrice] = useState('');
  const [qty, setQty] = useState(100);
  const [threshold, setThreshold] = useState(50);
  const [minPerBuyer, setMinPerBuyer] = useState(2);
  const [unit, setUnit] = useState('KG');

  // Step 3
  const [photos, setPhotos] = useState<string[]>([]);

  // Step 4
  const [selectedZones, setSelectedZones] = useState<number[]>([]);
  const [zones, setZones] = useState<Zone[]>([]);
  const [relays, setRelays] = useState<Relay[]>([]);
  const [selectedRelays, setSelectedRelays] = useState<number[]>([]);

  const [loading, setLoading] = useState(false);
  const [offerId, setOfferId] = useState<number | null>(null);

  useEffect(() => {
    getZones().then(setZones).catch(() => {});
  }, []);

  useEffect(() => {
    if (selectedZones.length > 0) {
      getRelays(selectedZones[0]).then(setRelays).catch(() => {});
    }
  }, [selectedZones]);

  async function pickPhoto() {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) { Alert.alert('Permission refusée'); return; }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
      allowsEditing: true,
      aspect: [4, 3],
    });
    if (!result.canceled && result.assets[0]) {
      setPhotos((p) => [...p, result.assets[0].uri]);
    }
  }

  async function handlePublish() {
    if (!category || !title || !price) {
      Alert.alert('Données manquantes');
      return;
    }
    setLoading(true);
    try {
      // Create offer as DRAFT
      const offer = await createOffer({
        title, description: '', category, unit,
        pricePerUnit: parseFloat(price),
        availableQty: qty,
        minThreshold: threshold,
        minQtyPerBuyer: minPerBuyer,
        validDays: 7,
        zoneIds: selectedZones,
        relayIds: selectedRelays,
      });

      // Upload photos if any
      for (const uri of photos) {
        try {
          const filename = `offer_${offer.id}_${Date.now()}.jpg`;
          await uploadPhoto(offer.id, uri, filename);
        } catch { /* silently skip photo errors */ }
      }

      // Submit for review
      const submitted = await submitOffer(offer.id);
      addOffer(submitted);

      router.replace('/offer/success' as any);
    } catch (e: any) {
      Alert.alert('Erreur', e.message ?? 'Publication échouée');
    } finally {
      setLoading(false);
    }
  }

  function toggleZone(id: number) {
    setSelectedZones((prev) =>
      prev.includes(id) ? prev.filter((z) => z !== id) : [...prev, id]
    );
  }

  function toggleRelay(id: number) {
    setSelectedRelays((prev) =>
      prev.includes(id) ? prev.filter((r) => r !== id) : [...prev, id]
    );
  }

  const unitLabel = UNITS.find((u) => u.key === unit)?.label ?? 'kg';
  const estimatedBuyers = threshold > 0 && minPerBuyer > 0 ? Math.ceil(threshold / minPerBuyer) : 0;

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => step > 1 ? setStep(s => s - 1) : router.back()}>
            <Text style={styles.back}>← {step > 1 ? 'Retour' : 'Annuler'}</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Nouvelle offre</Text>
          <View style={{ width: 60 }} />
        </View>

        <StepIndicator current={step} total={4} />

        {/* ── STEP 1 ── */}
        {step === 1 && (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Catégorie & Titre</Text>
            <Text style={styles.stepHint}>Sélectionnez une catégorie, puis donnez un titre accrocheur à votre offre.</Text>

            <CategoryGrid selected={category} onSelect={setCategory} />

            <Text style={styles.fieldLabel}>Titre de l'offre *</Text>
            <View style={styles.inputWrap}>
              <TextInput
                style={styles.input}
                value={title}
                onChangeText={setTitle}
                placeholder="Ex: Tomates cerises Mbalmayo – Récolte fraîche"
                placeholderTextColor={Colors.textDim}
                maxLength={80}
              />
              <Text style={styles.charCount}>{title.length}/80</Text>
            </View>

            <AfriButton
              label="Suivant — Prix & Quantité →"
              size="lg"
              onPress={() => {
                if (!category) return Alert.alert('Choisissez une catégorie');
                if (!title.trim()) return Alert.alert('Entrez un titre');
                setStep(2);
              }}
              style={{ marginTop: 20 }}
            />
          </View>
        )}

        {/* ── STEP 2 ── */}
        {step === 2 && (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Prix, Quantité, Seuil</Text>

            {/* Price */}
            <Text style={styles.fieldLabel}>Prix unitaire (FCFA)</Text>
            <View style={[styles.input, styles.priceRow]}>
              <TextInput
                style={styles.priceInput}
                value={price}
                onChangeText={setPrice}
                keyboardType="numeric"
                placeholder="Ex: 850"
                placeholderTextColor={Colors.textDim}
              />
              <Text style={styles.priceSuffix}>FCFA / {unitLabel}</Text>
            </View>

            {/* Unit */}
            <Text style={styles.fieldLabel}>Unité de vente</Text>
            <View style={styles.unitRow}>
              {UNITS.map((u) => (
                <TouchableOpacity
                  key={u.key}
                  style={[styles.unitBtn, unit === u.key && styles.unitBtnSelected]}
                  onPress={() => setUnit(u.key)}
                >
                  <Text style={[styles.unitText, unit === u.key && { color: Colors.gold }]}>{u.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Qty stepper */}
            <Text style={styles.fieldLabel}>Quantité disponible ({unitLabel})</Text>
            <View style={styles.stepper}>
              <TouchableOpacity style={styles.stepperBtn} onPress={() => setQty((q) => Math.max(1, q - 10))}>
                <Text style={styles.stepperBtnText}>−</Text>
              </TouchableOpacity>
              <Text style={styles.stepperValue}>{qty}</Text>
              <TouchableOpacity style={styles.stepperBtn} onPress={() => setQty((q) => q + 10)}>
                <Text style={styles.stepperBtnText}>+</Text>
              </TouchableOpacity>
            </View>

            {/* Threshold stepper */}
            <Text style={styles.fieldLabel}>Seuil minimum de groupage ({unitLabel})</Text>
            <View style={styles.stepper}>
              <TouchableOpacity style={styles.stepperBtn} onPress={() => setThreshold((t) => Math.max(1, t - 5))}>
                <Text style={styles.stepperBtnText}>−</Text>
              </TouchableOpacity>
              <Text style={styles.stepperValue}>{threshold}</Text>
              <TouchableOpacity style={styles.stepperBtn} onPress={() => setThreshold((t) => t + 5)}>
                <Text style={styles.stepperBtnText}>+</Text>
              </TouchableOpacity>
            </View>

            {/* Min per buyer */}
            <Text style={styles.fieldLabel}>Minimum par acheteur ({unitLabel})</Text>
            <View style={styles.stepper}>
              <TouchableOpacity style={styles.stepperBtn} onPress={() => setMinPerBuyer((m) => Math.max(1, m - 1))}>
                <Text style={styles.stepperBtnText}>−</Text>
              </TouchableOpacity>
              <Text style={styles.stepperValue}>{minPerBuyer}</Text>
              <TouchableOpacity style={styles.stepperBtn} onPress={() => setMinPerBuyer((m) => m + 1)}>
                <Text style={styles.stepperBtnText}>+</Text>
              </TouchableOpacity>
            </View>

            {/* Live preview */}
            <View style={styles.previewCard}>
              <Text style={styles.previewTitle}>Aperçu live</Text>
              <Text style={styles.previewText}>
                Déclenchement à <Text style={{ color: Colors.gold }}>{threshold} {unitLabel}</Text>
                {' '}— soit <Text style={{ color: Colors.gold }}>~{estimatedBuyers} acheteurs</Text> estimés.
              </Text>
              <Text style={styles.previewText}>
                Revenu potentiel :{' '}
                <Text style={{ color: Colors.green }}>
                  {price ? (parseFloat(price) * threshold).toLocaleString('fr-FR') : '—'} FCFA
                </Text>
              </Text>
            </View>

            <View style={styles.navBtns}>
              <AfriButton label="← Retour" variant="outline" onPress={() => setStep(1)} style={{ flex: 1 }} />
              <AfriButton label="Photos →" onPress={() => {
                if (!price || parseFloat(price) <= 0) return Alert.alert('Entrez un prix valide');
                setStep(3);
              }} style={{ flex: 1 }} />
            </View>
          </View>
        )}

        {/* ── STEP 3 ── */}
        {step === 3 && (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Photos du produit</Text>
            <Text style={styles.stepHint}>Ajoutez au moins 1 photo (max 5). La première sera la photo principale.</Text>

            {/* Drop zone */}
            {photos.length < 5 && (
              <TouchableOpacity style={styles.dropZone} onPress={pickPhoto} activeOpacity={0.7}>
                <Text style={styles.dropZoneIcon}>📷</Text>
                <Text style={styles.dropZoneText}>Appuyez pour ajouter des photos</Text>
                <Text style={styles.dropZoneHint}>{photos.length}/5 photos</Text>
              </TouchableOpacity>
            )}

            {/* Photos grid */}
            {photos.length > 0 && (
              <View style={styles.photosGrid}>
                {photos.map((uri, i) => (
                  <View key={i} style={styles.photoWrap}>
                    <Image source={{ uri }} style={styles.photoImg} />
                    {i === 0 && (
                      <View style={styles.primaryBadge}>
                        <Text style={styles.primaryBadgeText}>Principale</Text>
                      </View>
                    )}
                    <TouchableOpacity
                      style={styles.removePhoto}
                      onPress={() => setPhotos((p) => p.filter((_, j) => j !== i))}
                    >
                      <Text style={styles.removePhotoText}>✕</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}

            <View style={styles.navBtns}>
              <AfriButton label="← Retour" variant="outline" onPress={() => setStep(2)} style={{ flex: 1 }} />
              <AfriButton label="Zones →" onPress={() => setStep(4)} style={{ flex: 1 }} />
            </View>
          </View>
        )}

        {/* ── STEP 4 ── */}
        {step === 4 && (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Zones & Relais</Text>

            <Text style={styles.fieldLabel}>Zones de livraison</Text>
            <View style={styles.chipsRow}>
              {zones.map((z) => (
                <TouchableOpacity
                  key={z.id}
                  style={[styles.chip, selectedZones.includes(z.id) && styles.chipSelected]}
                  onPress={() => toggleZone(z.id)}
                >
                  <Text style={[styles.chipText, selectedZones.includes(z.id) && { color: Colors.green }]}>
                    {z.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {relays.length > 0 && (
              <>
                <Text style={styles.fieldLabel}>Points relais disponibles</Text>
                {relays.map((r) => (
                  <TouchableOpacity
                    key={r.id}
                    style={[styles.relayItem, selectedRelays.includes(r.id) && styles.relayItemSelected]}
                    onPress={() => toggleRelay(r.id)}
                  >
                    <Text style={styles.relayIcon}>{selectedRelays.includes(r.id) ? '✓' : '○'}</Text>
                    <View>
                      <Text style={[styles.relayName, selectedRelays.includes(r.id) && { color: Colors.gold }]}>{r.name}</Text>
                      <Text style={styles.relaySub}>{r.address}</Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </>
            )}

            {/* Summary */}
            <View style={styles.summaryCard}>
              <Text style={styles.summaryTitle}>Récapitulatif</Text>
              <View style={styles.summaryRow}><Text style={styles.summaryKey}>Titre</Text><Text style={styles.summaryVal} numberOfLines={1}>{title}</Text></View>
              <View style={styles.summaryRow}><Text style={styles.summaryKey}>Prix</Text><Text style={[styles.summaryVal, { color: Colors.gold }]}>{price} FCFA / {unitLabel}</Text></View>
              <View style={styles.summaryRow}><Text style={styles.summaryKey}>Quantité</Text><Text style={styles.summaryVal}>{qty} {unitLabel}</Text></View>
              <View style={styles.summaryRow}><Text style={styles.summaryKey}>Seuil</Text><Text style={styles.summaryVal}>{threshold} {unitLabel}</Text></View>
              <View style={styles.summaryRow}><Text style={styles.summaryKey}>Photos</Text><Text style={styles.summaryVal}>{photos.length} photo(s)</Text></View>
            </View>

            <View style={styles.navBtns}>
              <AfriButton label="← Retour" variant="outline" onPress={() => setStep(3)} style={{ flex: 1 }} />
              <AfriButton
                label="🌿 Publier l'offre"
                onPress={handlePublish}
                loading={loading}
                style={[styles.publishBtn, { flex: 2 }]}
              />
            </View>
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.bg },
  scroll: { padding: 20, paddingTop: 52 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  back: { fontFamily: 'IBMPlexSans_400Regular', fontSize: 14, color: Colors.textSecondary },
  headerTitle: { fontFamily: 'IBMPlexSans_600SemiBold', fontSize: 16, color: Colors.textPrimary },
  stepContent: { gap: 16 },
  stepTitle: { fontFamily: 'InstrumentSerif_400Regular', fontSize: 22, color: Colors.textPrimary },
  stepHint: { fontFamily: 'IBMPlexSans_400Regular', fontSize: 13, color: Colors.textSecondary, lineHeight: 18 },
  fieldLabel: { fontFamily: 'IBMPlexSans_600SemiBold', fontSize: 10, letterSpacing: 0.1, textTransform: 'uppercase', color: Colors.textSecondary, marginTop: 4 },
  inputWrap: { position: 'relative' },
  input: { backgroundColor: Colors.card, borderWidth: 1, borderColor: Colors.border, borderRadius: 10, color: Colors.textPrimary, fontFamily: 'IBMPlexSans_400Regular', fontSize: 15, padding: 14 },
  charCount: { position: 'absolute', right: 12, bottom: 12, fontFamily: 'IBMPlexSans_400Regular', fontSize: 11, color: Colors.textDim },
  priceRow: { flexDirection: 'row', alignItems: 'center', paddingRight: 0 },
  priceInput: { flex: 1, fontFamily: 'InstrumentSerif_400Regular', fontSize: 24, color: Colors.gold, padding: 14 },
  priceSuffix: { fontFamily: 'IBMPlexSans_400Regular', fontSize: 13, color: Colors.textSecondary, paddingRight: 14 },
  unitRow: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  unitBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8, borderWidth: 1, borderColor: Colors.border, backgroundColor: Colors.card },
  unitBtnSelected: { borderColor: Colors.gold, backgroundColor: Colors.goldDim },
  unitText: { fontFamily: 'IBMPlexSans_500Medium', fontSize: 13, color: Colors.textSecondary },
  stepper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 24, backgroundColor: Colors.card, borderRadius: 12, borderWidth: 1, borderColor: Colors.border, paddingVertical: 12 },
  stepperBtn: { width: 40, height: 40, borderRadius: 20, borderWidth: 1.5, borderColor: Colors.gold, alignItems: 'center', justifyContent: 'center' },
  stepperBtnText: { fontFamily: 'IBMPlexSans_600SemiBold', fontSize: 20, color: Colors.gold },
  stepperValue: { fontFamily: 'InstrumentSerif_400Regular', fontSize: 28, color: Colors.textPrimary, minWidth: 60, textAlign: 'center' },
  previewCard: { backgroundColor: Colors.elevated, borderRadius: 12, borderWidth: 1, borderColor: Colors.goldBorder, padding: 16, gap: 6 },
  previewTitle: { fontFamily: 'IBMPlexSans_600SemiBold', fontSize: 11, letterSpacing: 0.08, textTransform: 'uppercase', color: Colors.textSecondary, marginBottom: 4 },
  previewText: { fontFamily: 'IBMPlexSans_400Regular', fontSize: 14, color: Colors.textPrimary, lineHeight: 20 },
  navBtns: { flexDirection: 'row', gap: 10, marginTop: 8 },
  dropZone: { borderWidth: 1.5, borderColor: Colors.goldBorder, borderStyle: 'dashed', borderRadius: 14, padding: 32, alignItems: 'center', gap: 8, backgroundColor: Colors.goldDim },
  dropZoneIcon: { fontSize: 32 },
  dropZoneText: { fontFamily: 'IBMPlexSans_500Medium', fontSize: 14, color: Colors.gold },
  dropZoneHint: { fontFamily: 'IBMPlexSans_400Regular', fontSize: 12, color: Colors.textSecondary },
  photosGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  photoWrap: { position: 'relative', width: 90, height: 90 },
  photoImg: { width: 90, height: 90, borderRadius: 10 },
  primaryBadge: { position: 'absolute', bottom: 4, left: 4, backgroundColor: Colors.gold, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  primaryBadgeText: { fontFamily: 'IBMPlexSans_600SemiBold', fontSize: 9, color: '#0F1F0F' },
  removePhoto: { position: 'absolute', top: 4, right: 4, width: 22, height: 22, borderRadius: 11, backgroundColor: Colors.red, alignItems: 'center', justifyContent: 'center' },
  removePhotoText: { fontFamily: 'IBMPlexSans_600SemiBold', fontSize: 11, color: '#fff' },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: Colors.border, backgroundColor: Colors.card },
  chipSelected: { borderColor: Colors.green, backgroundColor: Colors.greenDim },
  chipText: { fontFamily: 'IBMPlexSans_500Medium', fontSize: 13, color: Colors.textSecondary },
  relayItem: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, backgroundColor: Colors.card, borderRadius: 10, borderWidth: 1, borderColor: Colors.border },
  relayItemSelected: { borderColor: Colors.gold, backgroundColor: Colors.goldDim },
  relayIcon: { fontSize: 16, color: Colors.gold, width: 20 },
  relayName: { fontFamily: 'IBMPlexSans_500Medium', fontSize: 14, color: Colors.textPrimary },
  relaySub: { fontFamily: 'IBMPlexSans_400Regular', fontSize: 12, color: Colors.textSecondary },
  summaryCard: { backgroundColor: Colors.elevated, borderRadius: 12, borderWidth: 1, borderColor: Colors.border, padding: 16, gap: 8 },
  summaryTitle: { fontFamily: 'IBMPlexSans_600SemiBold', fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.08, color: Colors.textSecondary, marginBottom: 4 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  summaryKey: { fontFamily: 'IBMPlexSans_400Regular', fontSize: 13, color: Colors.textSecondary },
  summaryVal: { fontFamily: 'InstrumentSerif_400Regular', fontSize: 14, color: Colors.textPrimary, maxWidth: '60%', textAlign: 'right' },
  publishBtn: { backgroundColor: Colors.gold },
});
