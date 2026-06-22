import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useApp } from '@/context/AppContext';
import colors from '@/constants/colors';
import { Language } from '@/constants/translations';

export default function LanguageScreen() {
  const { updateSettings, settings } = useApp();
  const router = useRouter();
  const [selected, setSelected] = useState<Language>('en');

  function select(lang: Language) {
    if (Platform.OS !== 'web') Haptics.selectionAsync();
    setSelected(lang);
  }

  async function handleContinue() {
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await updateSettings({ language: selected, isFirstLaunch: false });
    if (settings.biometricEnabled) {
      router.replace('/auth');
    } else {
      router.replace('/(tabs)');
    }
  }

  const c = colors.dark;

  return (
    <View style={[styles.container, { backgroundColor: c.background }]}>
      <LinearGradient
        colors={[`${c.primary}40`, 'transparent']}
        style={StyleSheet.absoluteFill}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 0.5 }}
      />
      <SafeAreaView style={styles.safe}>
        <View style={styles.content}>
          <View style={styles.header}>
            <View style={[styles.logoWrap, { backgroundColor: `${c.primary}25` }]}>
              <Feather name="shield" size={40} color={c.primary} />
            </View>
            <Text style={[styles.appName, { color: c.text }]}>AccessTrack</Text>
            <Text style={[styles.title, { color: c.text }]}>
              {selected === 'ar' ? 'اختر اللغة' : 'Select Language'}
            </Text>
            <Text style={[styles.subtitle, { color: c.textSecondary }]}>
              {selected === 'ar' ? 'اختر لغتك المفضلة للمتابعة' : 'Choose your preferred language to continue'}
            </Text>
          </View>

          <View style={styles.options}>
            <LanguageOption
              label="English"
              sublabel="Continue in English"
              flag="🇬🇧"
              selected={selected === 'en'}
              onPress={() => select('en')}
              c={c}
            />
            <LanguageOption
              label="العربية"
              sublabel="المتابعة بالعربية"
              flag="🇸🇦"
              selected={selected === 'ar'}
              onPress={() => select('ar')}
              c={c}
            />
          </View>

          <TouchableOpacity style={[styles.continueBtn, { backgroundColor: c.primary }]} onPress={handleContinue} activeOpacity={0.85}>
            <Text style={styles.continueBtnText}>{selected === 'ar' ? 'متابعة' : 'Continue'}</Text>
            <Feather name={selected === 'ar' ? 'arrow-left' : 'arrow-right'} size={20} color="#fff" />
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </View>
  );
}

function LanguageOption({ label, sublabel, flag, selected, onPress, c }: {
  label: string; sublabel: string; flag: string;
  selected: boolean; onPress: () => void; c: typeof colors.dark;
}) {
  return (
    <TouchableOpacity
      style={[styles.option, {
        backgroundColor: selected ? `${c.primary}20` : 'rgba(255,255,255,0.05)',
        borderColor: selected ? c.primary : c.border,
        borderWidth: selected ? 2 : 1,
      }]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <Text style={styles.flag}>{flag}</Text>
      <View style={styles.optionText}>
        <Text style={[styles.optionLabel, { color: c.text }]}>{label}</Text>
        <Text style={[styles.optionSub, { color: c.textSecondary }]}>{sublabel}</Text>
      </View>
      {selected && (
        <View style={[styles.check, { backgroundColor: c.primary }]}>
          <Feather name="check" size={14} color="#fff" />
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safe: { flex: 1 },
  content: { flex: 1, justifyContent: 'center', padding: 28, gap: 32 },
  header: { alignItems: 'center', gap: 12 },
  logoWrap: { width: 80, height: 80, borderRadius: 24, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  appName: { fontSize: 28, fontFamily: 'Inter_700Bold', letterSpacing: -0.5 },
  title: { fontSize: 22, fontFamily: 'Inter_700Bold', textAlign: 'center' },
  subtitle: { fontSize: 14, fontFamily: 'Inter_400Regular', textAlign: 'center', lineHeight: 22 },
  options: { gap: 12 },
  option: { flexDirection: 'row', alignItems: 'center', padding: 20, borderRadius: 20, gap: 16 },
  flag: { fontSize: 36 },
  optionText: { flex: 1 },
  optionLabel: { fontSize: 18, fontFamily: 'Inter_600SemiBold' },
  optionSub: { fontSize: 13, fontFamily: 'Inter_400Regular', marginTop: 2 },
  check: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  continueBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, padding: 18, borderRadius: 20 },
  continueBtnText: { color: '#fff', fontSize: 17, fontFamily: 'Inter_700Bold' },
});
