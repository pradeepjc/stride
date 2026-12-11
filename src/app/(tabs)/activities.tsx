import { useRouter } from 'expo-router';
import { ActivityIndicator, Button, FlatList, StyleSheet, Text } from 'react-native';

import { EmptyState, ErrorBanner, RunRow } from '@/components/ui';
import { colors, font, spacing } from '@/constants/theme';
import { useStrideData } from '@/hooks/useStrideData';

/** Activities: every saved activity, newest first. Tap one to view, edit or delete it. */
export default function ActivitiesScreen() {
  const router = useRouter();
  const { runs, loading, error } = useStrideData();

  if (loading) return <ActivityIndicator color={colors.primary} style={{ marginTop: spacing.xl }} />;

  return (
    <FlatList
      data={runs}
      keyExtractor={(r) => r.id}
      contentContainerStyle={styles.list}
      ListHeaderComponent={
        <>
          {error && <ErrorBanner message={error} />}
          {runs.length > 0 && <Text style={styles.count}>{runs.length} {runs.length === 1 ? 'activity' : 'activities'}</Text>}
        </>
      }
      renderItem={({ item }) => <RunRow run={item} onPress={() => router.push(`/run/${item.id}`)} />}
      ListEmptyComponent={
        <EmptyState message="Activities you log will be listed here.">
          <Button title="Log an activity" color={colors.primary} onPress={() => router.push('/log')} />
        </EmptyState>
      }
    />
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.md },
  count: { fontSize: font.small, color: colors.muted, marginBottom: spacing.sm },
});
