import { useRouter } from 'expo-router';
import { ActivityIndicator, Button, Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Card, EmptyState, ErrorBanner, ProgressBar, RunRow } from '@/components/ui';
import { colors, font, radius, spacing } from '@/constants/theme';
import { useStrideData } from '@/hooks/useStrideData';
import { greeting } from '@/lib/week';

/** Home: greeting, progress toward the weekly goal, and the latest activities. */
export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { runs, goalMi, weekMi, progress, loading, error } = useStrideData();

  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ paddingBottom: spacing.xl }}>
      <View style={[styles.header, { paddingTop: insets.top + spacing.md }]}>
        <View style={styles.brandRow}>
          <Image source={require('@/assets/images/logo.png')} style={styles.logo} accessibilityLabel="Stride logo" />
          <Text style={styles.brand}>Stride</Text>
        </View>
        <Text style={styles.greeting}>{greeting()}!</Text>
        <Text style={styles.tagline}>Every step counts toward a healthier you.</Text>
      </View>

      <View style={styles.body}>
        {error && <ErrorBanner message={error} />}

        <Card>
          <Text style={styles.cardTitle}>This week</Text>
          <Text style={styles.goalText}>
            <Text style={styles.goalStrong}>{weekMi.toFixed(2)}</Text> of {goalMi} mi
            {progress >= 1 ? '  ·  Goal reached 🎉' : ''}
          </Text>
          <ProgressBar progress={progress} />
        </Card>

        <View style={styles.button}>
          <Button title="Log an activity" color={colors.primary} onPress={() => router.push('/log')} />
        </View>

        <Text style={styles.sectionTitle}>Recent activities</Text>
        {loading ? (
          <ActivityIndicator color={colors.primary} />
        ) : runs.length === 0 ? (
          <Card>
            <EmptyState message="Log your first walk or run and it will show up here." />
          </Card>
        ) : (
          runs.slice(0, 3).map((run) => <RunRow key={run.id} run={run} onPress={() => router.push(`/run/${run.id}`)} />)
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  header: { backgroundColor: colors.primary, paddingHorizontal: spacing.lg, paddingBottom: spacing.xl + spacing.lg },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  logo: { width: 32, height: 32, borderRadius: radius.sm },
  brand: { color: colors.white, fontSize: font.title, fontWeight: '800' },
  greeting: { color: colors.white, fontSize: font.hero, fontWeight: '800', marginTop: spacing.md },
  tagline: { color: colors.white, fontSize: font.body, marginTop: spacing.xs },
  body: { paddingHorizontal: spacing.md, marginTop: -spacing.xl },
  cardTitle: { fontSize: font.heading, fontWeight: '700', color: colors.text },
  goalText: { fontSize: font.body, color: colors.muted, marginVertical: spacing.sm },
  goalStrong: { fontSize: font.title, fontWeight: '800', color: colors.text },
  button: { marginTop: spacing.md },
  sectionTitle: { fontSize: font.heading, fontWeight: '700', color: colors.text, marginTop: spacing.lg, marginBottom: spacing.sm },
});
