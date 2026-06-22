import React, { useState } from 'react';
import { Modal, View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Platform, Alert } from 'react-native';
import { Feather } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import * as Haptics from 'expo-haptics';
import { useColors } from '@/hooks/useColors';
import { useApp } from '@/context/AppContext';

interface AddCodesModalProps {
  visible: boolean;
  platformId: string;
  platformName: string;
  onClose: () => void;
}

function parseCodeText(text: string): string[] {
  return text
    .split(/[\n\r\s,;]+/)
    .map(s => s.trim())
    .filter(s => s.length > 0);
}

export function AddCodesModal({ visible, platformId, platformName, onClose }: AddCodesModalProps) {
  const c = useColors();
  const { t, isRTL, isDark, addCodes } = useApp();
  const [tab, setTab] = useState<'paste' | 'file'>('paste');
  const [pasteText, setPasteText] = useState('');
  const [loading, setLoading] = useState(false);

  function handleAdd() {
    const parsed = parseCodeText(pasteText);
    if (parsed.length === 0) return;
    const { added, duplicates } = addCodes(platformId, parsed);
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const msg = `${added} ${t('codeAdded')}${duplicates > 0 ? `. ${duplicates} ${t('duplicatesRemoved')}` : ''}`;
    Alert.alert('', msg);
    setPasteText('');
    onClose();
  }

  async function handleFilePick() {
    try {
      setLoading(true);
      const result = await DocumentPicker.getDocumentAsync({
        type: ['text/plain', 'text/*'],
        copyToCacheDirectory: true,
      });
      if (result.canceled || !result.assets?.[0]) return;
      const asset = result.assets[0];
      let text = '';
      const response = await fetch(asset.uri);
      text = await response.text();
      const parsed = parseCodeText(text);
      if (parsed.length === 0) {
        Alert.alert('', 'No valid codes found in file.');
        return;
      }
      const { added, duplicates } = addCodes(platformId, parsed);
      if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      const msg = `${added} ${t('codeAdded')}${duplicates > 0 ? `. ${duplicates} ${t('duplicatesRemoved')}` : ''}`;
      Alert.alert('', msg);
      onClose();
    } catch {
      Alert.alert('Error', 'Could not read file.');
    } finally {
      setLoading(false);
    }
  }

  function handleClose() {
    setPasteText('');
    onClose();
  }

  const tabs = [
    { key: 'paste' as const, label: t('pasteCodes'), icon: 'clipboard' as const },
    { key: 'file' as const, label: t('importFile'), icon: 'file-text' as const },
  ];

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={handleClose}>
      <View style={styles.overlay}>
        <TouchableOpacity style={StyleSheet.absoluteFill} onPress={handleClose} />
        <View style={[styles.sheet, { backgroundColor: isDark ? '#1A1D2E' : c.surface }]}>
          <View style={[styles.handle, { backgroundColor: c.border }]} />

          <View style={[styles.titleRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            <Text style={[styles.title, { color: c.text }]}>{t('addCodes')}</Text>
            <Text style={[styles.subtitle, { color: c.textMuted }]}>{platformName}</Text>
          </View>

          <View style={[styles.tabs, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : c.muted }]}>
            {tabs.map(tb => (
              <TouchableOpacity
                key={tb.key}
                style={[styles.tabItem, tab === tb.key && { backgroundColor: c.primary }]}
                onPress={() => setTab(tb.key)}
              >
                <Feather name={tb.icon} size={14} color={tab === tb.key ? '#fff' : c.textSecondary} />
                <Text style={[styles.tabLabel, { color: tab === tb.key ? '#fff' : c.textSecondary }]}>{tb.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {tab === 'paste' ? (
            <>
              <TextInput
                style={[styles.textarea, {
                  backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : c.input,
                  borderColor: c.border,
                  color: c.text,
                  textAlign: isRTL ? 'right' : 'left',
                }]}
                placeholder={t('pasteCodesPlaceholder')}
                placeholderTextColor={c.textMuted}
                multiline
                value={pasteText}
                onChangeText={setPasteText}
                textAlignVertical="top"
              />
              <TouchableOpacity
                style={[styles.addBtn, { backgroundColor: pasteText.trim() ? c.primary : `${c.primary}50` }]}
                onPress={handleAdd}
                disabled={!pasteText.trim()}
              >
                <Feather name="plus" size={18} color="#fff" />
                <Text style={styles.addBtnText}>{t('addCodes')}</Text>
              </TouchableOpacity>
            </>
          ) : (
            <TouchableOpacity
              style={[styles.fileBtn, { backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : c.muted, borderColor: c.border }]}
              onPress={handleFilePick}
              disabled={loading}
            >
              <Feather name="upload" size={32} color={c.primary} />
              <Text style={[styles.fileBtnText, { color: c.text }]}>{loading ? '...' : t('importFile')}</Text>
              <Text style={[styles.fileBtnSub, { color: c.textMuted }]}>TXT format only</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 20,
    paddingBottom: 40,
    gap: 16,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 4,
  },
  titleRow: {
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 18,
    fontFamily: 'Inter_700Bold',
  },
  subtitle: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
  },
  tabs: {
    flexDirection: 'row',
    borderRadius: 14,
    padding: 4,
    gap: 4,
  },
  tabItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 10,
  },
  tabLabel: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
  },
  textarea: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
    height: 180,
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 16,
    borderRadius: 16,
  },
  addBtnText: {
    color: '#fff',
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
  },
  fileBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: 20,
    padding: 40,
    gap: 12,
  },
  fileBtnText: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
  },
  fileBtnSub: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
  },
});
