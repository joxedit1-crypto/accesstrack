import React, { useState, useMemo } from 'react';
import {
  View, Text, StyleSheet, TextInput, FlatList, TouchableOpacity,
  Platform, Image, SafeAreaView,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { useColors } from '@/hooks/useColors';
import { useApp } from '@/context/AppContext';
import { CodeItem } from '@/components/CodeItem';
import { ReceiverModal } from '@/components/ReceiverModal';
import { AddCodesModal } from '@/components/AddCodesModal';
import { Code } from '@/context/AppContext';

const PLATFORM_LOGOS: Record<string, any> = {
  nova: require('@/assets/images/nova.png'),
  xiptv: require('@/assets/images/xiptv.png'),
  marvel: require('@/assets/images/marvel.png'),
  alfa: require('@/assets/images/alfa.png'),
  oscar: require('@/assets/images/oscar.png'),
};

export default function PlatformScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const c = useColors();
  const { t, getPlatform, getActiveCodes, getHistoryCodes, copyCode, restoreCode, deleteCode, settings, isDark, isRTL } = useApp();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const topInset = Platform.OS === 'web' ? Math.max(insets.top, 67) : insets.top;

  const [activeTab, setActiveTab] = useState<'available' | 'history'>('available');
  const [query, setQuery] = useState('');
  const [showReceiver, setShowReceiver] = useState(false);
  const [selectedCode, setSelectedCode] = useState<Code | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  const platform = getPlatform(id ?? '');
  const activeCodes = getActiveCodes(id ?? '');
  const historyCodes = getHistoryCodes(id ?? '');

  const displayName = platform
    ? (settings.language === 'ar' ? platform.nameAr : platform.name)
    : id;

  const color = platform?.color ?? c.primary;
  const logo = id ? PLATFORM_LOGOS[id] : null;

  const filtered = useMemo(() => {
    const list = activeTab === 'available' ? activeCodes : historyCodes;
    if (!query.trim()) return list;
    const q = query.toLowerCase();
    return list.filter(item =>
      item.code.toLowerCase().includes(q) ||
      (item.receiverName?.toLowerCase().includes(q) ?? false)
    );
  }, [activeTab, activeCodes, historyCodes, query]);

  function handleCopyPress(code: Code) {
    setSelectedCode(code);
    setShowReceiver(true);
  }

  async function handleReceiverConfirm(receiverName: string) {
    if (!selectedCode) return;
    await Clipboard.setStringAsync(selectedCode.code);
    copyCode(selectedCode.id, receiverName);
    setShowReceiver(false);
    setSelectedCode(null);
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }

  function renderItem({ item }: { item: Code }) {
    return (
      <CodeItem
        code={item}
        mode={activeTab === 'available' ? 'active' : 'history'}
        onCopy={handleCopyPress}
        onRestore={restoreCode}
        onDelete={deleteCode}
      />
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: c.background }]}>
      <LinearGradient
        colors={[`${color}35`, 'transparent']}
        style={StyleSheet.absoluteFill}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 0.3 }}
      />

      {/* Header */}
      <View style={[styles.header, { paddingTop: topInset + 4 }]}>
        <View style={[styles.headerRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
          <TouchableOpacity style={[styles.backBtn, { backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : c.card }]} onPress={() => router.back()}>
            <Feather name={isRTL ? 'arrow-right' : 'arrow-left'} size={20} color={c.text} />
          </TouchableOpacity>

          <View style={[styles.platformInfo, { flexDirection: isRTL ? 'row-reverse' : 'row', flex: 1 }]}>
            <View style={[styles.logoContainer, { backgroundColor: `${color}25` }]}>
              {logo ? (
                <Image source={logo} style={styles.logo} resizeMode="contain" />
              ) : (
                <Feather name="grid" size={22} color={color} />
              )}
            </View>
            <View>
              <Text style={[styles.platformName, { color: c.text, textAlign: isRTL ? 'right' : 'left' }]}>{displayName}</Text>
              <Text style={[styles.platformSub, { color: c.textMuted }]}>
                {activeCodes.length} {t('activeCodes')} • {historyCodes.length} {t('usedCodes')}
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.addFab, { backgroundColor: color }]}
            onPress={() => setShowAddModal(true)}
          >
            <Feather name="plus" size={20} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Search */}
        <View style={[styles.searchBar, { backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : c.card, borderColor: c.border }]}>
          <Feather name="search" size={16} color={c.textMuted} />
          <TextInput
            style={[styles.searchInput, { color: c.text, textAlign: isRTL ? 'right' : 'left' }]}
            placeholder={t('search')}
            placeholderTextColor={c.textMuted}
            value={query}
            onChangeText={setQuery}
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')}>
              <Feather name="x" size={16} color={c.textMuted} />
            </TouchableOpacity>
          )}
        </View>

        {/* Tabs */}
        <View style={[styles.tabs, { backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : c.card }]}>
          {(['available', 'history'] as const).map(tab => (
            <TouchableOpacity
              key={tab}
              style={[styles.tab, activeTab === tab && { backgroundColor: color }]}
              onPress={() => setActiveTab(tab)}
            >
              <Text style={[styles.tabText, { color: activeTab === tab ? '#fff' : c.textMuted }]}>
                {tab === 'available' ? `${t('available')} (${activeCodes.length})` : `${t('history')} (${historyCodes.length})`}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 20 }]}
        scrollEnabled={!!filtered.length}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Feather name="inbox" size={40} color={c.textMuted} />
            <Text style={[styles.emptyText, { color: c.textMuted }]}>
              {activeTab === 'available' ? t('noCodes') : t('noHistory')}
            </Text>
            {activeTab === 'available' && (
              <TouchableOpacity style={[styles.addBtn, { backgroundColor: color }]} onPress={() => setShowAddModal(true)}>
                <Feather name="plus" size={16} color="#fff" />
                <Text style={{ color: '#fff', fontFamily: 'Inter_600SemiBold' }}>{t('addCodes')}</Text>
              </TouchableOpacity>
            )}
          </View>
        }
      />

      <ReceiverModal
        visible={showReceiver}
        code={selectedCode}
        onConfirm={handleReceiverConfirm}
        onCancel={() => { setShowReceiver(false); setSelectedCode(null); }}
      />

      <AddCodesModal
        visible={showAddModal}
        platformId={id ?? ''}
        platformName={displayName ?? ''}
        onClose={() => setShowAddModal(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 12, gap: 12 },
  headerRow: { alignItems: 'center', gap: 12 },
  backBtn: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  platformInfo: { alignItems: 'center', gap: 12 },
  logoContainer: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  logo: { width: 30, height: 30 },
  platformName: { fontSize: 18, fontFamily: 'Inter_700Bold' },
  platformSub: { fontSize: 12, fontFamily: 'Inter_400Regular', marginTop: 2 },
  addFab: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  searchBar: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 14, paddingHorizontal: 14, gap: 10, height: 44 },
  searchInput: { flex: 1, fontSize: 15, fontFamily: 'Inter_400Regular', padding: 0 },
  tabs: { flexDirection: 'row', borderRadius: 14, padding: 4, gap: 4 },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 10 },
  tabText: { fontSize: 13, fontFamily: 'Inter_600SemiBold' },
  list: { paddingHorizontal: 20, paddingTop: 8 },
  empty: { alignItems: 'center', gap: 12, paddingTop: 60, paddingHorizontal: 32 },
  emptyText: { fontSize: 14, fontFamily: 'Inter_400Regular', textAlign: 'center', lineHeight: 22 },
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 20, paddingVertical: 12, borderRadius: 14, marginTop: 8 },
});
