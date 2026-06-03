import AfriButton from '@/components/ui/AfriButton';
import StepIndicator from '@/components/offer/StepIndicator';
import { Colors } from '@/constants/colors';
import { register } from '@/services/auth.service';
import { getZones, Zone } from '@/services/zone.service';
import { useAuthStore } from '@/store/auth.store';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  Alert, KeyboardAvoidingView, Platform, ScrollView,
  StyleSheet, Text, TextInput, TouchableOpacity, View,
} from 'react-native';

export default function RegisterScreen() {
  const [step, setStep] = useState(1);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [momoNumber, setMomoNumber] = useState('');
  const [momoProvider, setMomoProvider] = useState<'MTN' | 'ORANGE'>('MTN');
  const [zoneId, setZoneId] = useState<number | undefined>();
  const [zones, setZones] = useState<Zone[]>([]);
  const [loading, setLoading] = useState(false);
  const setUser = useAuthStore((s) => s.setUser);

  useEffect(() => {
    getZones().then(setZones).catch(() => {});
  }, []);

  async function handleSubmit() {
    setLoading(true);
    try {
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        Alert.alert('Email invalide', 'Veuillez saisir une adresse email valide.');
        setLoading(false);
        return;
      }
      const res = await register({
        fullName,
        phone,
        password,
        email: email.trim() || undefined,
        momoNumber: momoNumber || phone,
        momoProvider,
        zoneId,
      });
      setUser(res.user);
      router.replace('/(tabs)');
    } catch (e: any) {
      Alert.alert('Erreur', e.message ?? 'Inscription échouée');
    } finally {
      setLoading(false);
    }
  }

  const inputStyle = StyleSheet.flatten([styles.input]);
  const labelStyle = StyleSheet.flatten([styles.fieldLabel]);

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

        <TouchableOpacity onPress={() => router.back()} style={styles.back}>
          <Text style={styles.backText}>← Retour</Text>
        </TouchableOpacity>

        <Text style={styles.title}>Créer un compte</Text>
        <Text style={styles.subtitle}>Producteur AfriMarket</Text>

        <StepIndicator current={step} total={3} />

        <View style={styles.card}>
          <View style={styles.goldTop} />
          <View style={styles.inner}>

            {step === 1 && (
              <>
                <Text style={styles.stepTitle}>Informations personnelles</Text>
                <View style={styles.field}>
                  <Text style={labelStyle}>Nom complet *</Text>
                  <TextInput style={inputStyle} value={fullName} onChangeText={setFullName}
                    placeholder="Jean-Pierre Mbarga" placeholderTextColor={Colors.textDim} />
                </View>
                <View style={styles.field}>
                  <Text style={labelStyle}>Numéro de téléphone *</Text>
                  <TextInput style={inputStyle} value={phone} onChangeText={setPhone}
                    placeholder="+237 6XX XXX XXX" placeholderTextColor={Colors.textDim}
                    keyboardType="phone-pad" />
                </View>
                <View style={styles.field}>
                  <Text style={labelStyle}>
                    Adresse email <Text style={styles.optional}>(optionnel)</Text>
                  </Text>
                  <TextInput style={inputStyle} value={email} onChangeText={setEmail}
                    placeholder="jean@example.com" placeholderTextColor={Colors.textDim}
                    keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
                  <Text style={styles.fieldHint}>
                    💡 Nécessaire pour réinitialiser votre mot de passe
                  </Text>
                </View>
                <View style={styles.field}>
                  <Text style={labelStyle}>Mot de passe *</Text>
                  <TextInput style={inputStyle} value={password} onChangeText={setPassword}
                    placeholder="Minimum 6 caractères" placeholderTextColor={Colors.textDim}
                    secureTextEntry />
                </View>
                <AfriButton label="Suivant →" onPress={() => {
                  if (!fullName || !phone || !password)
                    return Alert.alert('Requis', 'Remplissez tous les champs obligatoires.');
                  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
                    return Alert.alert('Email invalide', 'Saisissez une adresse email valide.');
                  setStep(2);
                }} size="lg" style={{ marginTop: 8 }} />
              </>
            )}

            {step === 2 && (
              <>
                <Text style={styles.stepTitle}>Paiement Mobile Money</Text>
                <View style={styles.field}>
                  <Text style={labelStyle}>Numéro MoMo</Text>
                  <TextInput style={inputStyle} value={momoNumber} onChangeText={setMomoNumber}
                    placeholder={phone || '+237 6XX XXX XXX'} placeholderTextColor={Colors.textDim}
                    keyboardType="phone-pad" />
                </View>
                <View style={styles.field}>
                  <Text style={labelStyle}>Opérateur</Text>
                  <View style={styles.providerRow}>
                    {(['MTN', 'ORANGE'] as const).map((p) => (
                      <TouchableOpacity
                        key={p}
                        style={[styles.providerBtn, momoProvider === p && styles.providerBtnSelected]}
                        onPress={() => setMomoProvider(p)}
                      >
                        <Text style={[styles.providerText, momoProvider === p && { color: Colors.gold }]}>
                          {p === 'MTN' ? '🟡 MTN MoMo' : '🟠 Orange Money'}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
                <View style={styles.btnRow}>
                  <AfriButton label="← Retour" variant="outline" onPress={() => setStep(1)} style={{ flex: 1 }} />
                  <AfriButton label="Suivant →" onPress={() => setStep(3)} style={{ flex: 1 }} />
                </View>
              </>
            )}

            {step === 3 && (
              <>
                <Text style={styles.stepTitle}>Zone de production</Text>
                <Text style={styles.hint}>Sélectionnez votre zone principale de production</Text>
                <View style={styles.zoneList}>
                  {zones.map((z) => (
                    <TouchableOpacity
                      key={z.id}
                      style={[styles.zoneItem, zoneId === z.id && styles.zoneItemSelected]}
                      onPress={() => setZoneId(z.id)}
                    >
                      <Text style={[styles.zoneText, zoneId === z.id && { color: Colors.gold }]}>
                        {zoneId === z.id ? '● ' : '○ '}{z.name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
                <View style={styles.btnRow}>
                  <AfriButton label="← Retour" variant="outline" onPress={() => setStep(2)} style={{ flex: 1 }} />
                  <AfriButton label="Créer mon compte" onPress={handleSubmit} loading={loading} style={{ flex: 1 }} />
                </View>
              </>
            )}
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.bg },
  scroll: { flexGrow: 1, padding: 24 },
  back: { marginBottom: 20, marginTop: 8 },
  backText: { fontFamily: 'IBMPlexSans_400Regular', fontSize: 14, color: Colors.textSecondary },
  title: { fontFamily: 'InstrumentSerif_400Regular', fontSize: 28, color: Colors.textPrimary, marginBottom: 4 },
  subtitle: { fontFamily: 'IBMPlexSans_400Regular', fontSize: 14, color: Colors.textSecondary, marginBottom: 28 },
  card: { backgroundColor: Colors.card, borderRadius: 20, borderWidth: 1, borderColor: Colors.border, overflow: 'hidden' },
  goldTop: { height: 3, backgroundColor: Colors.gold },
  inner: { padding: 24 },
  stepTitle: { fontFamily: 'InstrumentSerif_400Regular', fontSize: 20, color: Colors.textPrimary, marginBottom: 20 },
  hint: { fontFamily: 'IBMPlexSans_400Regular', fontSize: 13, color: Colors.textSecondary, marginBottom: 16 },
  field: { marginBottom: 18 },
  fieldLabel: {
    fontFamily: 'IBMPlexSans_600SemiBold', fontSize: 10, letterSpacing: 0.1,
    textTransform: 'uppercase', color: Colors.textSecondary, marginBottom: 8,
  },
  input: {
    backgroundColor: Colors.bg, borderWidth: 1, borderColor: Colors.border, borderRadius: 10,
    color: Colors.textPrimary, fontFamily: 'IBMPlexSans_400Regular', fontSize: 15, padding: 14,
  },
  providerRow: { flexDirection: 'row', gap: 10 },
  providerBtn: {
    flex: 1, padding: 14, borderRadius: 10, borderWidth: 1, borderColor: Colors.border,
    backgroundColor: Colors.bg, alignItems: 'center',
  },
  providerBtnSelected: { borderColor: Colors.gold, backgroundColor: Colors.goldDim },
  providerText: { fontFamily: 'IBMPlexSans_500Medium', fontSize: 13, color: Colors.textSecondary },
  btnRow: { flexDirection: 'row', gap: 10, marginTop: 8 },
  zoneList: { gap: 8, marginBottom: 20 },
  zoneItem: {
    padding: 14, borderRadius: 10, borderWidth: 1, borderColor: Colors.border, backgroundColor: Colors.bg,
  },
  zoneItemSelected: { borderColor: Colors.gold, backgroundColor: Colors.goldDim },
  zoneText: { fontFamily: 'IBMPlexSans_400Regular', fontSize: 14, color: Colors.textSecondary },
  optional: { fontFamily: 'IBMPlexSans_400Regular', fontSize: 10, color: Colors.textDim },
  fieldHint: { fontFamily: 'IBMPlexSans_400Regular', fontSize: 11, color: Colors.textDim, marginTop: 6 },
});
