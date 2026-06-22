import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import * as LocalAuthentication from 'expo-local-authentication';
import { useApp } from '@/context/AppContext';
import colors from '@/constants/colors';

export default function AuthScreen() {
  const { t, isRTL, setAuthenticated } = useApp();
  const router = useRouter();
  const [failed, setFailed] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (Platform.OS === 'web') {
      setAuthenticated(true);
      router.replace('/(tabs)');
      return;
    }
    authenticate();
  }, []);

  async function authenticate() {
    setFailed(false);
    setError('');
    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();
      if (!hasHardware || !isEnrolled) {
        setAuthenticated(true);
        router.replace('/(tabs)');
        return;
      }
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: t('biometricTitle'),
        fallbackLabel: '',
        disableDeviceFallback: true,
        cancelLabel: '',
      });
      if (result.success) {
        setAuthenticated(true);
        router.replace('/(tabs)');
      } else {
        setFailed(true);
        setError(t('biometricFailed'));
      }
    } catch {
      setFailed(true);
      setError(t('biometricFailed'));
    }
  }

  const c = colors.dark;

  return (
    <View style={[styles.container, { backgroundColor: c.background }]}>
      <LinearGradient
        colors={[`${c.primary}30`, 'transparent']}
        style={StyleSheet.absoluteFill}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 0.6 }}
      />
      <View style={styles.content}>
        <View style={[styles.iconRing, { borderColor: `${c.primary}40` }]}>
          <View style={[styles.iconInner, { backgroundColor: `${c.primary}25` }]}>
            <Feather name="lock" size={44} color={c.primary} />
          </View>
        </View>

        <Text style={[styles.title, { color: c.text, textAlign: isRTL ? 'right' : 'center' }]}>{t('biometricTitle')}</Text>
        <Text style={[styles.subtitle, { color: c.textSecondary }]}>{t('biometricSubtitle')}</Text>

        {failed && (
          <View style={[styles.errorBox, { backgroundColor: `${c.error}18`, borderColor: `${c.error}30` }]}>
            <Feather name="alert-circle" size={16} color={c.error} />
            <Text style={[styles.errorText, { color: c.error }]}>{error}</Text>
          </View>
        )}

        <TouchableOpacity style={[styles.tryBtn, { backgroundColor: c.primary }]} onPress={authenticate} activeOpacity={0.85}>
          <Feather name="fingerprint" size={20} color="#fff" />
          <Text style={styles.tryBtnText}>{failed ? t('tryAgain') : t('biometricTitle')}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: { alignItems: 'center', gap: 20, padding: 32 },
  iconRing: {
    width: 130, height: 130, borderRadius: 65,
    borderWidth: 2, alignItems: 'center', justifyContent: 'center', marginBottom: 8,
  },
  iconInner: { width: 96, height: 96, borderRadius: 48, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 24, fontFamily: 'Inter_700Bold' },
  subtitle: { fontSize: 15, fontFamily: 'Inter_400Regular', textAlign: 'center', lineHeight: 24, maxWidth: 280 },
  errorBox: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 14, borderRadius: 14, borderWidth: 1, maxWidth: 320 },
  errorText: { fontSize: 14, fontFamily: 'Inter_500Medium', flex: 1 },
  tryBtn: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 16, paddingHorizontal: 32, borderRadius: 18, marginTop: 8 },
  tryBtnText: { color: '#fff', fontSize: 16, fontFamily: 'Inter_700Bold' },
});
