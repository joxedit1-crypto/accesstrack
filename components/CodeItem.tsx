import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useColors } from '@/hooks/useColors';
import { useApp } from '@/context/AppContext';
import { Code } from '@/context/AppContext';

interface CodeItemProps {
  code: Code;
  mode: 'active' | 'history';
  onCopy?: (code: Code) => void;
  onRestore?: (id: string) => void;
  onDelete?: (id: string) => void;
}

export function CodeItem({ code, mode, onCopy, onRestore, onDelete }: CodeItemProps) {
  const c = useColors();
  const { t, isRTL, isDark } = useApp();

  function formatDate(iso?: string) {
    if (!iso) return '';
    const d = new Date(iso);
    return d.toLocaleDateString() + ' ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  function handleCopy() {
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onCopy?.(code);
  }

  function handleRestore() {
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onRestore?.(code.id);
  }

  function handleDelete() {
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    onDelete?.(code.id);
  }

  return (
    <View style={[styles.container, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : c.card, borderColor: c.border }]}>
      <View style={[styles.inner, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
        <View style={styles.info}>
          <Text style={[styles.code, { color: c.text, textAlign: isRTL ? 'right' : 'left' }]} numberOfLines={1}>
            {code.code}
          </Text>
          {mode === 'history' && (
            <View style={{ gap: 2, marginTop: 4 }}>
              {code.receiverName ? (
                <View style={[styles.metaRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
                  <Feather name="user" size={11} color={c.textMuted} />
                  <Text style={[styles.meta, { color: c.textMuted }]}>{code.receiverName}</Text>
                </View>
              ) : null}
              {code.copiedAt ? (
                <View style={[styles.metaRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
                  <Feather name="clock" size={11} color={c.textMuted} />
                  <Text style={[styles.meta, { color: c.textMuted }]}>{formatDate(code.copiedAt)}</Text>
                </View>
              ) : null}
            </View>
          )}
        </View>

        <View style={[styles.actions, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
          {mode === 'active' && (
            <TouchableOpacity style={[styles.btn, { backgroundColor: c.primary }]} onPress={handleCopy} activeOpacity={0.8}>
              <Feather name="copy" size={14} color="#fff" />
              <Text style={styles.btnText}>{t('copy')}</Text>
            </TouchableOpacity>
          )}
          {mode === 'history' && (
            <TouchableOpacity style={[styles.btn, { backgroundColor: c.success }]} onPress={handleRestore} activeOpacity={0.8}>
              <Feather name="refresh-ccw" size={14} color="#fff" />
              <Text style={styles.btnText}>{t('restore')}</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity style={[styles.iconBtn, { backgroundColor: isDark ? 'rgba(239,68,68,0.15)' : '#FEE2E2' }]} onPress={handleDelete} activeOpacity={0.8}>
            <Feather name="trash-2" size={14} color={c.error} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 8,
    overflow: 'hidden',
  },
  inner: {
    padding: 14,
    alignItems: 'center',
    gap: 10,
  },
  info: {
    flex: 1,
  },
  code: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: 0.5,
  },
  metaRow: {
    alignItems: 'center',
    gap: 4,
  },
  meta: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
  },
  actions: {
    alignItems: 'center',
    gap: 6,
  },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    gap: 5,
  },
  btnText: {
    color: '#fff',
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
  },
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
