import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useColors } from '@/hooks/useColors';
import { useApp } from '@/context/AppContext';
import colors from '@/constants/colors';

const PLATFORM_LOGOS: Record<string, any> = {
  nova: require('@/assets/images/nova.png'),
  xiptv: require('@/assets/images/xiptv.png'),
  marvel: require('@/assets/images/marvel.png'),
  alfa: require('@/assets/images/alfa.png'),
  oscar: require('@/assets/images/oscar.png'),
};

interface PlatformCardProps {
  id: string;
  name: string;
  nameAr: string;
  color: string;
  activeCount: number;
  lowThreshold: number;
  onPress: () => void;
}

function getStockColor(count: number, threshold: number): string {
  if (count === 0) return colors.dark.error;
  if (count <= threshold) return colors.dark.warning;
  if (count <= threshold * 2) return colors.dark.warning;
  return colors.dark.success;
}

export function PlatformCard({ id, name, nameAr, color, activeCount, lowThreshold, onPress }: PlatformCardProps) {
  const c = useColors();
  const { isRTL, settings } = useApp();
  const displayName = settings.language === 'ar' ? nameAr : name;
  const stockColor = getStockColor(activeCount, lowThreshold);
  const logo = PLATFORM_LOGOS[id];

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8} style={styles.wrapper}>
      <LinearGradient
        colors={[`${color}22`, `${color}08`]}
        style={[styles.card, { borderColor: `${color}30` }]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={[styles.header, { flexDirection: isRTL ? 'row-reverse' : 'row', borderBottomColor: `${color}20` }]}>
          <View style={[styles.logoContainer, { backgroundColor: `${color}22` }]}>
            {logo ? (
              <Image source={logo} style={styles.logo} resizeMode="contain" />
            ) : (
              <View style={[styles.logoPlaceholder, { backgroundColor: color }]} />
            )}
          </View>
          <View style={[styles.dot, { backgroundColor: stockColor }]} />
        </View>

        <View style={styles.body}>
          <Text style={[styles.platformName, { color: c.text, textAlign: isRTL ? 'right' : 'left' }]}>
            {displayName}
          </Text>
          <View style={[styles.countRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            <Text style={[styles.count, { color: stockColor }]}>{activeCount}</Text>
            <Text style={[styles.countLabel, { color: c.textMuted }]}>
              {settings.language === 'ar' ? 'كود' : 'codes'}
            </Text>
          </View>
        </View>

        <View style={[styles.bar, { backgroundColor: `${color}15` }]}>
          <View style={[styles.barFill, { backgroundColor: stockColor, width: `${Math.min((activeCount / Math.max(activeCount + 5, 10)) * 100, 100)}%` }]} />
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: 160,
    marginRight: 12,
  },
  card: {
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
  },
  header: {
    padding: 14,
    paddingBottom: 10,
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
  },
  logoContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 30,
    height: 30,
  },
  logoPlaceholder: {
    width: 24,
    height: 24,
    borderRadius: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  body: {
    padding: 14,
    paddingTop: 10,
    paddingBottom: 10,
  },
  platformName: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
    marginBottom: 4,
  },
  countRow: {
    alignItems: 'baseline',
    gap: 4,
  },
  count: {
    fontSize: 26,
    fontFamily: 'Inter_700Bold',
  },
  countLabel: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
  },
  bar: {
    height: 3,
    marginHorizontal: 14,
    marginBottom: 12,
    borderRadius: 2,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 2,
  },
});
