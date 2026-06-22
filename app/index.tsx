import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useApp } from '@/context/AppContext';
import colors from '@/constants/colors';

export default function IndexScreen() {
  const { isLoaded, settings, isAuthenticated } = useApp();
  const router = useRouter();

  useEffect(() => {
    if (!isLoaded) return;
    if (settings.isFirstLaunch) {
      router.replace('/language');
    } else if (settings.biometricEnabled && !isAuthenticated) {
      router.replace('/auth');
    } else {
      router.replace('/(tabs)');
    }
  }, [isLoaded, settings.isFirstLaunch, settings.biometricEnabled, isAuthenticated]);

  return (
    <View style={styles.container}>
      <Text style={styles.logo}>AccessTrack</Text>
      <ActivityIndicator color={colors.dark.primary} size="large" style={{ marginTop: 32 }} />
      <Text style={styles.sub}>Please wait...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.dark.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    fontSize: 32,
    fontFamily: 'Inter_700Bold',
    color: colors.dark.text,
    letterSpacing: -0.5,
  },
  sub: {
    marginTop: 16,
    fontSize: 14,
    color: colors.dark.textMuted,
    fontFamily: 'Inter_400Regular',
  },
});
