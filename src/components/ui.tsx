import FontAwesome from '@expo/vector-icons/FontAwesome';
import type { ReactNode } from 'react';
import { Image, Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';

import { colors, font, radius, shadow, spacing } from '@/constants/theme';
import type { Run } from '@/db/runs';
import { formatMiles } from '@/lib/geo';
import { formatDateTime } from '@/lib/week';

/** White rounded box used for every block of content. */
export function Card({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function ProgressBar({ progress }: { progress: number }) {
  const pct = Math.max(0, Math.min(progress, 1)) * 100;
  return (
    <View style={styles.track} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(pct) }}>
      <View style={[styles.fill, { width: `${pct}%`, backgroundColor: pct >= 100 ? colors.health : colors.primary }]} />
    </View>
  );
}

/** Picture and message shown when there are no activities yet. */
export function EmptyState({ message, children }: { message: string; children?: ReactNode }) {
  return (
    <View style={styles.empty}>
      <Image source={require('@/assets/images/empty-route.png')} style={styles.emptyImage} accessibilityIgnoresInvertColors />
      <Text style={styles.emptyTitle}>No activities yet</Text>
      <Text style={styles.emptyMsg}>{message}</Text>
      {children}
    </View>
  );
}

export function ErrorBanner({ message }: { message: string }) {
  return (
    <View style={styles.error}>
      <Text style={styles.errorText}>{message}</Text>
    </View>
  );
}

/** One activity in a list. Tapping it opens the detail screen. */
export function RunRow({ run, onPress }: { run: Run; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, styles.row, pressed && { opacity: 0.7 }]}
      accessibilityRole="button">
      <View style={styles.rowIcon}>
        <FontAwesome name="map-marker" size={20} color={colors.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.rowTitle} numberOfLines={1}>{run.title}</Text>
        <Text style={styles.rowMeta}>
          {formatMiles(run.distanceMeters)} mi · {run.minutes} min · {formatDateTime(run.createdAt)}
        </Text>
      </View>
      <FontAwesome name="chevron-right" size={14} color={colors.muted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.card, borderRadius: radius.lg, padding: spacing.md, ...shadow },
  track: { height: 10, borderRadius: radius.pill, backgroundColor: colors.border, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: radius.pill },
  empty: { alignItems: 'center', padding: spacing.lg, gap: spacing.sm },
  emptyImage: { width: 140, height: 140, borderRadius: 70 },
  emptyTitle: { fontSize: font.title, fontWeight: '700', color: colors.text },
  emptyMsg: { fontSize: font.body, color: colors.muted, textAlign: 'center', marginBottom: spacing.sm },
  error: { backgroundColor: '#FDECEA', padding: spacing.md, borderRadius: radius.md, marginBottom: spacing.md },
  errorText: { color: colors.danger, fontSize: font.small },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.sm },
  rowIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTitle: { fontSize: font.heading, fontWeight: '700', color: colors.text },
  rowMeta: { fontSize: font.small, color: colors.muted, marginTop: 2 },
});
