import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Button, KeyboardAvoidingView, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MapView, { Marker, Polyline } from 'react-native-maps';

import { formStyles } from '@/components/formStyles';
import { Card, ErrorBanner } from '@/components/ui';
import { colors, font, radius, spacing } from '@/constants/theme';
import { deleteRun, subscribeRun, updateRun, type Run } from '@/db/runs';
import { formatMiles, regionFor } from '@/lib/geo';
import { formatDateTime } from '@/lib/week';

/** Activity Detail: the saved route on a map, its stats, and edit / delete. */
export default function RunDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [run, setRun] = useState<Run | null | undefined>(undefined); // undefined = loading
  const [error, setError] = useState<string | null>(null);

  useEffect(() => subscribeRun(id, setRun, (e) => setError(e.message)), [id]);

  if (error) return <View style={styles.content}><ErrorBanner message={error} /></View>;
  if (run === undefined) return <ActivityIndicator color={colors.primary} style={{ marginTop: spacing.xl }} />;
  if (run === null) return <Text style={styles.gone}>This activity was deleted.</Text>;

  const remove = () =>
    Alert.alert('Delete activity?', `"${run.title}" will be removed permanently.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteRun(run.id);
            router.back();
          } catch (e) {
            Alert.alert('Could not delete', String(e));
          }
        },
      },
    ]);

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
      <Stack.Screen options={{ title: run.title }} />
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: spacing.xl + insets.bottom }]}
        keyboardShouldPersistTaps="handled">
        {run.route.length > 0 && (
          <View style={styles.mapWrap}>
            <MapView style={StyleSheet.absoluteFill} initialRegion={regionFor(run.route)} toolbarEnabled={false}>
              <Polyline coordinates={run.route} strokeColor={colors.primary} strokeWidth={5} />
              <Marker coordinate={run.route[0]} title="Start" pinColor={colors.health} />
              <Marker coordinate={run.route[run.route.length - 1]} title="Finish" pinColor={colors.primary} />
            </MapView>
          </View>
        )}

        <Card style={styles.card}>
          <Text style={styles.title}>{run.title}</Text>
          <Text style={styles.date}>{formatDateTime(run.createdAt)}</Text>
          <View style={styles.stats}>
            <Stat value={formatMiles(run.distanceMeters)} label="miles" />
            <Stat value={String(run.minutes)} label="minutes" />
          </View>
        </Card>

        {/* key resets the box when the saved title changes */}
        <EditTitle key={run.title} run={run} />

        <View style={styles.delete}>
          <Button title="Delete activity" color={colors.danger} onPress={remove} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function EditTitle({ run }: { run: Run }) {
  const [title, setTitle] = useState(run.title);
  const [busy, setBusy] = useState(false);
  const changed = title.trim() !== '' && title.trim() !== run.title;

  const save = async () => {
    setBusy(true);
    try {
      await updateRun(run.id, title.trim());
    } catch (e) {
      Alert.alert('Could not save', String(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card style={styles.card}>
      <Text style={styles.sectionTitle}>Edit title</Text>
      <TextInput style={formStyles.input} value={title} onChangeText={setTitle} maxLength={60} />
      <View style={{ marginTop: spacing.sm }}>
        <Button title="Save changes" color={colors.primary} onPress={save} disabled={!changed || busy} />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.md },
  gone: { textAlign: 'center', color: colors.muted, marginTop: spacing.xl },
  mapWrap: { height: 240, borderRadius: radius.lg, overflow: 'hidden', marginBottom: spacing.md },
  card: { marginBottom: spacing.md },
  title: { fontSize: font.title, fontWeight: '800', color: colors.text },
  date: { fontSize: font.small, color: colors.muted, marginTop: 2 },
  stats: { flexDirection: 'row', marginTop: spacing.md },
  statValue: { fontSize: font.title, fontWeight: '800', color: colors.text },
  statLabel: { fontSize: font.small, color: colors.muted },
  sectionTitle: { fontSize: font.heading, fontWeight: '700', color: colors.text, marginBottom: spacing.sm },
  delete: { marginTop: spacing.sm },
});
