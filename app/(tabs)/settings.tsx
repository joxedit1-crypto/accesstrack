import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Switch, Alert, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import { useApp } from '@/context/AppContext';
import { ThemeMode } from '@/context/AppContext';

export default function SettingsScreen() {
  const c = useColors();
  const { t, settings, updateSettings, clearAllData, isDark, isRTL } = useApp();
  const insets = useSafeAreaInsets();
  const topInset = Platform.OS === 'web' ? Math.max(insets.top, 67) : insets.top;

  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(settings.welcomeName);
  const [thresholdInput, setThresholdInput] = useState(String(settings.lowStockThreshold));

  function saveName() {
    if (nameInput.trim()) updateSettings({ welcomeName: nameInput.trim() });
    setEditingName(false);
  }

  function saveThreshold() {
    const val = parseInt(thresholdInput);
    if (!isNaN(val) && val > 0) updateSettings({ lowStockThreshold: val });
  }

  function toggleLanguage() {
    updateSettings({ language: settings.language === 'en' ? 'ar' : 'en' });
  }

  function toggleBiometric() {
    updateSettings({ biometricEnabled: !settings.biometricEnabled });
  }

  function setTheme(mode: ThemeMode) {
    updateSettings({ themeMode: mode });
  }

  function handleClearData() {
    Alert.alert(
      t('clearData'),
      t('clearDataConfirm'),
      [
        { text: t('cancel'), style: 'cancel' },
        {
          text: t('clearData'),
          style: 'destructive',
          onPress: () => clearAllData(),
        },
      ]
    );
  }

  const cardBg = isDark ? 'rgba(255,255,255,0.05)' : c.card;
  const sectionBg = isDark ? 'rgba(255,255,255,0.03)' : c.surface;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: c.background }]}
      contentContainerStyle={[styles.content, { paddingTop: topInset + 8, paddingBottom: insets.bottom + 80 }]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.pageTitle, { color: c.text, textAlign: isRTL ? 'right' : 'left' }]}>{t('settings')}</Text>

      {/* Profile */}
      <SectionLabel label={settings.language === 'ar' ? 'الملف الشخصي' : 'Profile'} color={c.textMuted} isRTL={isRTL} />
      <View style={[styles.card, { backgroundColor: cardBg, borderColor: c.border }]}>
        <View style={[styles.row, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
          <View style={[styles.rowIcon, { backgroundColor: `${c.primary}20` }]}>
            <Feather name="user" size={18} color={c.primary} />
          </View>
          <Text style={[styles.rowLabel, { color: c.text }]}>{t('userName')}</Text>
          <View style={{ flex: 1, alignItems: isRTL ? 'flex-start' : 'flex-end' }}>
            {editingName ? (
              <View style={[styles.inlineEdit, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
                <TextInput
                  style={[styles.nameInput, { color: c.text, borderColor: c.primary, textAlign: isRTL ? 'right' : 'left' }]}
                  value={nameInput}
                  onChangeText={setNameInput}
                  autoFocus
                  returnKeyType="done"
                  onSubmitEditing={saveName}
                />
                <TouchableOpacity onPress={saveName} style={[styles.saveBtn, { backgroundColor: c.primary }]}>
                  <Text style={{ color: '#fff', fontSize: 12, fontFamily: 'Inter_600SemiBold' }}>{t('saveName')}</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity onPress={() => setEditingName(true)} style={[styles.editRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
                <Text style={[styles.rowValue, { color: c.textSecondary }]}>{settings.welcomeName}</Text>
                <Feather name="edit-2" size={14} color={c.textMuted} />
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>

      {/* Appearance */}
      <SectionLabel label={settings.language === 'ar' ? 'المظهر' : 'Appearance'} color={c.textMuted} isRTL={isRTL} />
      <View style={[styles.card, { backgroundColor: cardBg, borderColor: c.border }]}>
        {/* Language */}
        <TouchableOpacity style={[styles.row, { flexDirection: isRTL ? 'row-reverse' : 'row' }]} onPress={toggleLanguage}>
          <View style={[styles.rowIcon, { backgroundColor: `${c.accent}20` }]}>
            <Feather name="globe" size={18} color={c.accent} />
          </View>
          <Text style={[styles.rowLabel, { color: c.text, flex: 1 }]}>{t('language')}</Text>
          <View style={[styles.langToggle, { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : c.muted }]}>
            <View style={[styles.langOption, settings.language === 'en' && { backgroundColor: c.primary }]}>
              <Text style={[styles.langText, { color: settings.language === 'en' ? '#fff' : c.textMuted }]}>EN</Text>
            </View>
            <View style={[styles.langOption, settings.language === 'ar' && { backgroundColor: c.primary }]}>
              <Text style={[styles.langText, { color: settings.language === 'ar' ? '#fff' : c.textMuted }]}>AR</Text>
            </View>
          </View>
        </TouchableOpacity>

        <View style={[styles.divider, { backgroundColor: c.border }]} />

        {/* Theme */}
        <View style={[styles.row, { flexDirection: isRTL ? 'row-reverse' : 'row', flexWrap: 'wrap', gap: 8 }]}>
          <View style={[styles.rowIcon, { backgroundColor: isDark ? 'rgba(245,158,11,0.2)' : 'rgba(245,158,11,0.1)' }]}>
            <Feather name="sun" size={18} color="#F59E0B" />
          </View>
          <Text style={[styles.rowLabel, { color: c.text, flex: 1 }]}>{t('theme')}</Text>
          <View style={[styles.themeRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            {(['light', 'dark', 'system'] as ThemeMode[]).map(mode => (
              <TouchableOpacity
                key={mode}
                style={[styles.themePill, { backgroundColor: settings.themeMode === mode ? c.primary : (isDark ? 'rgba(255,255,255,0.08)' : c.muted) }]}
                onPress={() => setTheme(mode)}
              >
                <Text style={[styles.themePillText, { color: settings.themeMode === mode ? '#fff' : c.textMuted }]}>
                  {mode === 'light' ? t('themeLight') : mode === 'dark' ? t('themeDark') : t('themeSystem')}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>

      {/* Security */}
      <SectionLabel label={settings.language === 'ar' ? 'الأمان' : 'Security'} color={c.textMuted} isRTL={isRTL} />
      <View style={[styles.card, { backgroundColor: cardBg, borderColor: c.border }]}>
        <View style={[styles.row, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
          <View style={[styles.rowIcon, { backgroundColor: `${c.primary}20` }]}>
            <Feather name="lock" size={18} color={c.primary} />
          </View>
          <Text style={[styles.rowLabel, { color: c.text, flex: 1 }]}>{t('biometricLock')}</Text>
          <Switch
            value={settings.biometricEnabled}
            onValueChange={toggleBiometric}
            trackColor={{ false: c.border, true: c.primary }}
            thumbColor="#fff"
          />
        </View>
      </View>

      {/* Notifications */}
      <SectionLabel label={settings.language === 'ar' ? 'الإشعارات' : 'Notifications'} color={c.textMuted} isRTL={isRTL} />
      <View style={[styles.card, { backgroundColor: cardBg, borderColor: c.border }]}>
        <View style={[styles.row, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
          <View style={[styles.rowIcon, { backgroundColor: `${c.warning}20` }]}>
            <Feather name="bell" size={18} color={c.warning} />
          </View>
          <Text style={[styles.rowLabel, { color: c.text, flex: 1 }]}>{t('lowStockThreshold')}</Text>
          <TextInput
            style={[styles.numInput, { color: c.text, borderColor: c.border, backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : c.background }]}
            keyboardType="number-pad"
            value={thresholdInput}
            onChangeText={setThresholdInput}
            onBlur={saveThreshold}
            returnKeyType="done"
            onSubmitEditing={saveThreshold}
          />
        </View>
      </View>

      {/* About */}
      <SectionLabel label={t('about')} color={c.textMuted} isRTL={isRTL} />
      <View style={[styles.card, { backgroundColor: cardBg, borderColor: c.border }]}>
        <View style={[styles.row, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
          <View style={[styles.rowIcon, { backgroundColor: 'rgba(99,102,241,0.2)' }]}>
            <Feather name="info" size={18} color="#6366F1" />
          </View>
          <Text style={[styles.rowLabel, { color: c.text, flex: 1 }]}>AccessTrack</Text>
          <Text style={[styles.rowValue, { color: c.textMuted }]}>{t('appVersion')}</Text>
        </View>
      </View>

      {/* Danger */}
      <SectionLabel label={t('dangerZone')} color={c.error} isRTL={isRTL} />
      <TouchableOpacity
        style={[styles.dangerBtn, { backgroundColor: `${c.error}15`, borderColor: `${c.error}30` }]}
        onPress={handleClearData}
      >
        <Feather name="trash-2" size={18} color={c.error} />
        <Text style={[styles.dangerText, { color: c.error }]}>{t('clearData')}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function SectionLabel({ label, color, isRTL }: { label: string; color: string; isRTL: boolean }) {
  return (
    <Text style={[{ color, fontSize: 12, fontFamily: 'Inter_600SemiBold', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 6, textAlign: isRTL ? 'right' : 'left' }]}>
      {label}
    </Text>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 20, gap: 8 },
  pageTitle: { fontSize: 26, fontFamily: 'Inter_700Bold', marginBottom: 8 },
  card: { borderRadius: 18, borderWidth: 1, overflow: 'hidden', marginBottom: 4 },
  row: { alignItems: 'center', padding: 16, gap: 12 },
  rowIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  rowLabel: { fontSize: 15, fontFamily: 'Inter_500Medium' },
  rowValue: { fontSize: 14, fontFamily: 'Inter_400Regular' },
  editRow: { alignItems: 'center', gap: 6 },
  inlineEdit: { alignItems: 'center', gap: 8 },
  nameInput: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 6, fontSize: 14, fontFamily: 'Inter_400Regular', minWidth: 120 },
  saveBtn: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 10 },
  divider: { height: 1, marginHorizontal: 16 },
  langToggle: { flexDirection: 'row', borderRadius: 10, padding: 3, gap: 2 },
  langOption: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  langText: { fontSize: 13, fontFamily: 'Inter_700Bold' },
  themeRow: { gap: 6 },
  themePill: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10 },
  themePillText: { fontSize: 12, fontFamily: 'Inter_500Medium' },
  numInput: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 6, fontSize: 14, fontFamily: 'Inter_600SemiBold', textAlign: 'center', width: 52 },
  dangerBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, padding: 16, borderRadius: 18, borderWidth: 1 },
  dangerText: { fontSize: 15, fontFamily: 'Inter_600SemiBold' },
});
