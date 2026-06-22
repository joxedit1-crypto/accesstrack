import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, TextInput, FlatList, Platform, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import { useApp } from '@/context/AppContext';
import { CodeItem } from '@/components/CodeItem';
import { Code } from '@/context/AppContext';

export default function HistoryScreen() {
  const c = useColors();
  const { t, getAllHistory, restoreCode, deleteCode, settings, platforms, isDark, isRTL } = useApp();
  const insets = useSafeAreaInsets();
  const topInset = Platform.OS === 'web' ? Math.max(insets.top, 67) : insets.top;

  const [query, setQuery] = useState('');
  const [filterPlatform, setFilterPlatform] = useState<string | null>(null);

  const history = getAllHistory();

  const filtered = useMemo(() => {
    let items = history;
    if (filterPlatform) items = items.filter(c => c.platformId === filterPlatform);
    if (query.trim()) {
      const q = query.toLowerCase();
      items = items.filter(c =>
        c.code.toLowerCase().includes(q) ||
        (c.receiverName?.toLowerCase().includes(q) ?? false)
      );
    }
    return items;
  }, [history, query, filterPlatform]);

  function getPlatformName(id: string) {
    const p = platforms.find(p => p.id === id);
    if (!p) return id;
    return settings.language === 'ar' ? p.nameAr : p.name;
  }

  function renderItem({ item }: { item: Code }) {
    return (
      <CodeItem
        code={item}
        mode="history"
        onRestore={restoreCode}
        onDelete={deleteCode}
      />
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: c.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topInset + 8, backgroundColor: c.background }]}>
        <Text style={[styles.title, { color: c.text, textAlign: isRTL ? 'right' : 'left' }]}>{t('history')}</Text>

        <View style={[styles.searchBar, { backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : c.card, borderColor: c.border }]}>
          <Feather name="search" size={16} color={c.textMuted} />
          <TextInput
            style={[styles.searchInput, { color: c.text, textAlign: isRTL ? 'right' : 'left' }]}
            placeholder={t('searchHistory')}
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

        {/* Platform filter chips */}
        <View style={[styles.chips, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
          <TouchableOpacity
            style={[styles.chip, { backgroundColor: !filterPlatform ? c.primary : (isDark ? 'rgba(255,255,255,0.06)' : c.card), borderColor: !filterPlatform ? c.primary : c.border }]}
            onPress={() => setFilterPlatform(null)}
          >
            <Text style={[styles.chipText, { color: !filterPlatform ? '#fff' : c.textSecondary }]}>All</Text>
          </TouchableOpacity>
          {platforms.map(p => (
            <TouchableOpacity
              key={p.id}
              style={[styles.chip, {
                backgroundColor: filterPlatform === p.id ? p.color : (isDark ? 'rgba(255,255,255,0.06)' : c.card),
                borderColor: filterPlatform === p.id ? p.color : c.border,
              }]}
              onPress={() => setFilterPlatform(filterPlatform === p.id ? null : p.id)}
            >
              <Text style={[styles.chipText, { color: filterPlatform === p.id ? '#fff' : c.textSecondary }]}>
                {settings.language === 'ar' ? p.nameAr : p.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 80 }]}
        scrollEnabled={!!filtered.length}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Feather name="clock" size={40} color={c.textMuted} />
            <Text style={[styles.emptyTitle, { color: c.text }]}>{t('noHistory')}</Text>
          </View>
        }
        ItemSeparatorComponent={() => <View style={{ height: 2 }} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 12, gap: 12 },
  title: { fontSize: 26, fontFamily: 'Inter_700Bold' },
  searchBar: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 14, paddingHorizontal: 14, gap: 10, height: 46 },
  searchInput: { flex: 1, fontSize: 15, fontFamily: 'Inter_400Regular', padding: 0 },
  chips: { gap: 8, flexWrap: 'wrap' },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1 },
  chipText: { fontSize: 12, fontFamily: 'Inter_500Medium' },
  list: { paddingHorizontal: 20, paddingTop: 8 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, paddingTop: 80 },
  emptyTitle: { fontSize: 16, fontFamily: 'Inter_500Medium' },
});
