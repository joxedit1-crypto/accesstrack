import React, { useState } from 'react';
import { Modal, View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { Feather } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { useColors } from '@/hooks/useColors';
import { useApp } from '@/context/AppContext';
import { Code } from '@/context/AppContext';

interface ReceiverModalProps {
  visible: boolean;
  code: Code | null;
  onConfirm: (receiverName: string) => void;
  onCancel: () => void;
}

export function ReceiverModal({ visible, code, onConfirm, onCancel }: ReceiverModalProps) {
  const c = useColors();
  const { t, isRTL, isDark } = useApp();
  const [name, setName] = useState('');

  function handleConfirm() {
    if (!name.trim()) return;
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onConfirm(name.trim());
    setName('');
  }

  function handleCancel() {
    setName('');
    onCancel();
  }

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={handleCancel}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.overlay}>
        <TouchableOpacity style={StyleSheet.absoluteFill} onPress={handleCancel} />
        <View style={[styles.modal, { backgroundColor: isDark ? '#1E2235' : c.surface, borderColor: c.border }]}>
          <View style={[styles.header, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            <View style={[styles.iconWrap, { backgroundColor: `${c.primary}20` }]}>
              <Feather name="user" size={20} color={c.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.title, { color: c.text, textAlign: isRTL ? 'right' : 'left' }]}>{t('enterReceiver')}</Text>
              {code && (
                <Text style={[styles.codePreview, { color: c.textSecondary, textAlign: isRTL ? 'right' : 'left' }]} numberOfLines={1}>
                  {code.code}
                </Text>
              )}
            </View>
          </View>

          <TextInput
            style={[styles.input, {
              backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : c.input,
              borderColor: c.border,
              color: c.text,
              textAlign: isRTL ? 'right' : 'left',
            }]}
            placeholder={t('receiverPlaceholder')}
            placeholderTextColor={c.textMuted}
            value={name}
            onChangeText={setName}
            autoFocus
            returnKeyType="done"
            onSubmitEditing={handleConfirm}
          />

          <View style={[styles.buttons, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            <TouchableOpacity style={[styles.btn, { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : c.muted }]} onPress={handleCancel}>
              <Text style={[styles.btnText, { color: c.textSecondary }]}>{t('cancel')}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.btn, styles.confirmBtn, { backgroundColor: name.trim() ? c.primary : `${c.primary}60`, flex: 1 }]}
              onPress={handleConfirm}
              disabled={!name.trim()}
            >
              <Feather name="check" size={16} color="#fff" />
              <Text style={[styles.btnText, { color: '#fff' }]}>{t('confirm')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    padding: 24,
  },
  modal: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 24,
    gap: 16,
  },
  header: {
    alignItems: 'center',
    gap: 12,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
  },
  codePreview: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    marginTop: 2,
  },
  input: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    fontSize: 16,
    fontFamily: 'Inter_400Regular',
  },
  buttons: {
    gap: 10,
  },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 14,
  },
  confirmBtn: {},
  btnText: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
  },
});
