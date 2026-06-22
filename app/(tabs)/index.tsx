import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  FlatList, Platform, RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import { useApp } from '@/context/AppContext';
import { PlatformCard } from '@/components/PlatformCard';

export default function DashboardScreen() {
  const c = useColors();
  const { t, settings, platforms, codes, isRTL, isDark } = useApp();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [refreshing, setRefreshing] = useState(false);

  const totalActive = codes.filter(c => c.status === 'active').length;
  const totalUsed = codes.filter(c => c.status === 'used').length;
  const topInset = Platform.OS === 'web' ? Math.max(insets.top, 67) : insets.top;

  const greeting = settings.language === 'ar'
    ? `أهلاً مهندس / ${settings.welcomeName} 👋`
    : `Welcome Engineer / ${settings.welcomeName} 👋`;

  const lowStockPlatforms = platforms.filter(p => {
    const count = codes.filter(c => c.platformId === p.id && c.status === 'active').length;
    return count > 0 && count <= settings.lowStockThreshold;
  });

  function onRefresh() {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 600);
  }

  return (
    <View style={[styles.container, { backgroundColor: c.background }]}>
      <LinearGradient
        colors={isDark ? [`${c.primary}35`, 'transparent'] : [`${c.primary}15`, 'transparent']}
        style={StyleSheet.absoluteFill}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 0.35 }}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.content, { paddingTop: topInset + 16, paddingBottom: insets.bottom + 100 }]}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={c.primary} />}
      >
        {/* Header */}
        <View style={[styles.headerRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.greeting, { color: c.text, textAlign: isRTL ? 'right' : 'left' }]} numberOfLines={2}>
              {greeting}
            </Text>
            <Text style={[styles.greetingSub, { color: c.textMuted, textAlign: isRTL ? 'right' : 'left' }]}>
              AccessTrack
            </Text>
          </View>
          <View style={[styles.shieldBadge, { backgroundColor: `${c.primary}20` }]}>
            <Feather name="shield" size={22} color={c.primary} />
          </View>
        </View>

        {/* Stats */}
        <View style={[styles.statsRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
          <StatCard
            label={t('activeCodes')}
            value={totalActive}
            color={c.success}
            icon="check-circle"
            bg={c.card}
            border={c.border}
            textColor={c.text}
            subColor={c.textMuted}
          />
          <StatCard
            label={t('usedCodes')}
            value={totalUsed}
            color={c.primary}
            icon="clock"
            bg={c.card}
            border={c.border}
            textColor={c.text}
            subColor={c.textMuted}
          />
          <StatCard
            label={t('platforms')}
            value={platforms.length}
            color={c.accent}
            icon="layers"
            bg={c.card}
            border={c.border}
            textColor={c.text}
            subColor={c.textMuted}
          />
        </View>

        {/* Low stock alerts */}
        {lowStockPlatforms.length > 0 && (
          <View style={[styles.alertCard, { backgroundColor: `${c.warning}15`, borderColor: `${c.warning}30` }]}>
            <View style={[styles.alertHeader, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
              <Feather name="alert-triangle" size={16} color={c.warning} />
              <Text style={[styles.alertTitle, { color: c.warning }]}>{t('lowStockWarning')}</Text>
            </View>
            {lowStockPlatforms.map(p => {
              const count = codes.filter(code => code.platformId === p.id && code.status === 'active').length;
              return (
                <Text key={p.id} style={[styles.alertItem, { color: c.textSecondary }]}>
                  {settings.language === 'ar' ? p.nameAr : p.name}: {count} {t('codes')}
                </Text>
              );
            })}
          </View>
        )}

        {/* Platforms */}
        <View style={[styles.sectionHeader, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
          <Text style={[styles.sectionTitle, { color: c.text }]}>{t('platforms')}</Text>
          <Text style={[styles.sectionCount, { color: c.textMuted }]}>{platforms.length}</Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={[styles.platformList, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}
        >
          {platforms.map(p => {
            const activeCount = codes.filter(c => c.platformId === p.id && c.status === 'active').length;
            return (
              <PlatformCard
                key={p.id}
                id={p.id}
                name={p.name}
                nameAr={p.nameAr}
                color={p.color}
                activeCount={activeCount}
                lowThreshold={settings.lowStockThreshold}
                onPress={() => router.push(`/platform/${p.id}`)}
              />
            );
          })}
        </ScrollView>

        {/* Recent history */}
        <View style={[styles.sectionHeader, { flexDirection: isRTL ? 'row-reverse' : 'row', marginTop: 8 }]}>
          <Text style={[styles.sectionTitle, { color: c.text }]}>
            {settings.language === 'ar' ? 'آخر النشاط' : 'Recent Activity'}
          </Text>
          <TouchableOpacity onPress={() => router.push('/(tabs)/history')}>
            <Text style={{ color: c.primary, fontSize: 13, fontFamily: 'Inter_500Medium' }}>
              {settings.language === 'ar' ? 'عرض الكل' : 'View all'}
            </Text>
          </TouchableOpacity>
        </View>

        {codes.filter(c => c.status === 'used').length === 0 ? (
          <View style={[styles.emptyBox, { backgroundColor: isDark ? 'rgba(255,255,255,0.04)' : c.card, borderColor: c.border }]}>
            <Feather name="inbox" size={28} color={c.textMuted} />
            <Text style={[styles.emptyText, { color: c.textMuted }]}>
              {settings.language === 'ar' ? 'لا يوجد نشاط بعد' : 'No activity yet'}
            </Text>
          </View>
        ) : (
          codes.filter(c => c.status === 'used').slice(-3).reverse().map(code => {
            const platform = platforms.find(p => p.id === code.platformId);
            return (
              <View key={code.id} style={[styles.recentItem, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : c.card, borderColor: c.border }]}>
                <View style={[styles.recentDot, { backgroundColor: platform?.color ?? c.primary }]} />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.recentCode, { color: c.text }]} numberOfLines={1}>{code.code}</Text>
                  <Text style={[styles.recentMeta, { color: c.textMuted }]}>
                    {platform ? (settings.language === 'ar' ? platform.nameAr : platform.name) : ''}{code.receiverName ? ` • ${code.receiverName}` : ''}
                  </Text>
                </View>
                <Text style={[styles.recentDate, { color: c.textMuted }]}>
                  {code.copiedAt ? new Date(code.copiedAt).toLocaleDateString() : ''}
                </Text>
              </View>
            );
          })
        )}
      </ScrollView>
    </View>
  );
}

function StatCard({ label, value, color, icon, bg, border, textColor, subColor }: {
  label: string; value: number; color: string; icon: string;
  bg: string; border: string; textColor: string; subColor: string;
}) {
  return (
    <View style={[statStyles.card, { backgroundColor: bg, borderColor: border }]}>
      <View style={[statStyles.iconWrap, { backgroundColor: `${color}20` }]}>
        <Feather name={icon as any} size={16} color={color} />
      </View>
      <Text style={[statStyles.value, { color: textColor }]}>{value}</Text>
      <Text style={[statStyles.label, { color: subColor }]} numberOfLines={1}>{label}</Text>
    </View>
  );
}

const statStyles = StyleSheet.create({
  card: { flex: 1, borderRadius: 16, borderWidth: 1, padding: 14, gap: 6, alignItems: 'center' },
  iconWrap: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  value: { fontSize: 24, fontFamily: 'Inter_700Bold' },
  label: { fontSize: 11, fontFamily: 'Inter_500Medium', textAlign: 'center' },
});

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { flex: 1 },
  content: { paddingHorizontal: 20, gap: 16 },
  headerRow: { alignItems: 'center', gap: 12 },
  greeting: { fontSize: 20, fontFamily: 'Inter_700Bold', lineHeight: 28 },
  greetingSub: { fontSize: 13, fontFamily: 'Inter_400Regular', marginTop: 2 },
  shieldBadge: { width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  statsRow: { gap: 10 },
  alertCard: { borderRadius: 16, borderWidth: 1, padding: 14, gap: 8 },
  alertHeader: { alignItems: 'center', gap: 6 },
  alertTitle: { fontSize: 14, fontFamily: 'Inter_600SemiBold' },
  alertItem: { fontSize: 13, fontFamily: 'Inter_400Regular' },
  sectionHeader: { alignItems: 'center', justifyContent: 'space-between' },
  sectionTitle: { fontSize: 17, fontFamily: 'Inter_700Bold' },
  sectionCount: { fontSize: 14, fontFamily: 'Inter_400Regular' },
  platformList: { paddingRight: 20, gap: 0 },
  emptyBox: { alignItems: 'center', justifyContent: 'center', gap: 8, padding: 28, borderRadius: 16, borderWidth: 1 },
  emptyText: { fontSize: 14, fontFamily: 'Inter_400Regular', textAlign: 'center' },
  recentItem: { flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: 14, borderWidth: 1, gap: 12 },
  recentDot: { width: 8, height: 8, borderRadius: 4 },
  recentCode: { fontSize: 14, fontFamily: 'Inter_600SemiBold' },
  recentMeta: { fontSize: 12, fontFamily: 'Inter_400Regular', marginTop: 2 },
  recentDate: { fontSize: 11, fontFamily: 'Inter_400Regular' },
});
