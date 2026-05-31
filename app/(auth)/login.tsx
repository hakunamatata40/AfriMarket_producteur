import AfriButton from '@/components/ui/AfriButton';
import { Colors } from '@/constants/colors';
import { login } from '@/services/auth.service';
import { useAuthStore } from '@/store/auth.store';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

export default function LoginScreen() {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPwd, setShowPwd] = useState(false);
  const setUser = useAuthStore((s) => s.setUser);

  async function handleLogin() {
    if (!phone.trim() || !password.trim()) {
      Alert.alert('Champs requis', 'Veuillez renseigner votre numéro et mot de passe.');
      return;
    }
    setLoading(true);
    try {
      const res = await login(phone.trim(), password);
      setUser(res.user);
      router.replace('/(tabs)');
    } catch (e: any) {
      Alert.alert('Connexion échouée', e.message ?? 'Erreur inattendue');
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

        {/* Logo */}
        <View style={styles.logoArea}>
          <Text style={styles.logo}>AfriMarket</Text>
          <Text style={styles.logoSub}>Pro</Text>
          <View style={styles.dot} />
          <Text style={styles.tagline}>Espace Producteur</Text>
        </View>

        {/* Card */}
        <View style={styles.card}>
          <View style={styles.goldTop} />
          <View style={styles.inner}>
            <Text style={styles.title}>Connexion</Text>
            <Text style={styles.subtitle}>Accédez à votre tableau de bord producteur</Text>

            <View style={styles.field}>
              <Text style={styles.fieldLabel}>Numéro de téléphone</Text>
              <TextInput
                style={styles.input}
                value={phone}
                onChangeText={setPhone}
                placeholder="+237 6XX XXX XXX"
                placeholderTextColor={Colors.textDim}
                keyboardType="phone-pad"
                autoComplete="tel"
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.fieldLabel}>Mot de passe</Text>
              <View style={styles.pwdWrap}>
                <TextInput
                  style={[styles.input, { flex: 1, borderWidth: 0 }]}
                  value={password}
                  onChangeText={setPassword}
                  placeholder="••••••••"
                  placeholderTextColor={Colors.textDim}
                  secureTextEntry={!showPwd}
                  autoComplete="password"
                />
                <TouchableOpacity onPress={() => setShowPwd(!showPwd)} style={styles.eyeBtn}>
                  <Text style={styles.eye}>{showPwd ? '🙈' : '👁'}</Text>
                </TouchableOpacity>
              </View>
            </View>

            <AfriButton
              label="Se connecter"
              onPress={handleLogin}
              loading={loading}
              style={styles.loginBtn}
              size="lg"
            />

            <View style={styles.dividerRow}>
              <View style={styles.line} />
              <Text style={styles.orText}>ou</Text>
              <View style={styles.line} />
            </View>

            <TouchableOpacity onPress={() => router.push('/(auth)/register')}>
              <Text style={styles.registerLink}>
                Pas encore de compte ?{' '}
                <Text style={{ color: Colors.gold }}>Créer un compte producteur</Text>
              </Text>
            </TouchableOpacity>

            {/* Demo hint */}
            <View style={styles.demoHint}>
              <Text style={styles.demoText}>
                Demo : +237677123401 / Prod@2026
              </Text>
            </View>
          </View>
        </View>

        <Text style={styles.footer}>AfriMarket v1.0 • Yaoundé, Cameroun</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.bg },
  scroll: { flexGrow: 1, padding: 24, justifyContent: 'center' },
  logoArea: { alignItems: 'center', marginBottom: 36, gap: 4 },
  logo: {
    fontFamily: 'InstrumentSerif_400Regular_Italic',
    fontSize: 36,
    color: Colors.gold,
    letterSpacing: 1,
  },
  logoSub: {
    fontFamily: 'IBMPlexSans_600SemiBold',
    fontSize: 10,
    letterSpacing: 0.15,
    textTransform: 'uppercase',
    color: Colors.textSecondary,
    marginTop: -8,
  },
  dot: {
    width: 8, height: 8, borderRadius: 4,
    backgroundColor: Colors.green,
    shadowColor: Colors.green,
    shadowOpacity: 0.8,
    shadowRadius: 6,
    elevation: 4,
  },
  tagline: {
    fontFamily: 'IBMPlexSans_400Regular',
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
    marginBottom: 24,
  },
  goldTop: { height: 3, backgroundColor: Colors.gold },
  inner: { padding: 24 },
  title: {
    fontFamily: 'InstrumentSerif_400Regular',
    fontSize: 24,
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  subtitle: {
    fontFamily: 'IBMPlexSans_400Regular',
    fontSize: 13,
    color: Colors.textSecondary,
    marginBottom: 24,
  },
  field: { marginBottom: 16 },
  fieldLabel: {
    fontFamily: 'IBMPlexSans_600SemiBold',
    fontSize: 10,
    letterSpacing: 0.1,
    textTransform: 'uppercase',
    color: Colors.textSecondary,
    marginBottom: 8,
  },
  input: {
    backgroundColor: Colors.bg,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
    color: Colors.textPrimary,
    fontFamily: 'IBMPlexSans_400Regular',
    fontSize: 15,
    padding: 14,
  },
  pwdWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bg,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
  },
  eyeBtn: { padding: 14 },
  eye: { fontSize: 16 },
  loginBtn: { marginTop: 8, marginBottom: 20 },
  dividerRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
  line: { flex: 1, height: 1, backgroundColor: Colors.border },
  orText: { fontFamily: 'IBMPlexSans_400Regular', fontSize: 12, color: Colors.textSecondary },
  registerLink: {
    fontFamily: 'IBMPlexSans_400Regular',
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  demoHint: {
    marginTop: 16,
    backgroundColor: Colors.elevated,
    borderRadius: 8,
    padding: 10,
  },
  demoText: {
    fontFamily: 'IBMPlexSans_400Regular',
    fontSize: 11,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  footer: {
    fontFamily: 'IBMPlexSans_400Regular',
    fontSize: 11,
    color: Colors.textDim,
    textAlign: 'center',
  },
});
