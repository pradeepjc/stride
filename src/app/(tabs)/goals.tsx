import { useState } from 'react';
import { Alert, Button, KeyboardAvoidingView, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { formStyles } from '@/components/formStyles';
import { Card, ErrorBanner, ProgressBar } from '@/components/ui';
import { colors, font, spacing } from '@/constants/theme';
import { DEFAULT_GOAL_MI, resetGoal, saveGoal } from '@/db/goals';
import { useStrideData } from '@/hooks/useStrideData';
import { firebaseConfigured } from '@/lib/firebase';

/** Goal: set, change or reset the weekly distance goal (saved in Firestore). */
export default function GoalScreen() {
  const { goalMi, hasGoal, weekMi, progress, error } = useStrideData();
  // Kept here so "Goal saved." survives the form remounting below.
  const [message, setMessage] = useState<string | null>(null);
  // Remount the form whenever the saved goal changes, so the box shows the new value.
  return (
    <GoalForm
      key={`${goalMi}-${hasGoal}`}
      {...{ goalMi, hasGoal, weekMi, progress, error, message, setMessage }}
    />
  );
}

function GoalForm({ goalMi, hasGoal, weekMi, progress, error, message, setMessage }: {
  goalMi: number;
  hasGoal: boolean;
  weekMi: number;
  progress: number;
  error: string | null;
  message: string | null;
  setMessage: (m: string | null) => void;
}) {
  const [miles, setMiles] = useState(hasGoal ? String(goalMi) : '');
  const [busy, setBusy] = useState(false);

  const value = Number(miles.replace(',', '.'));
  const valid = miles.trim() !== '' && Number.isFinite(value) && value >= 0.1 && value <= 300;

  const save = async () => {
    if (!valid || !firebaseConfigured) return;
    setBusy(true);
    try {
      await saveGoal(Math.round(value * 10) / 10);
      setMessage('Goal saved.');
    } catch (e) {
      Alert.alert('Could not save', String(e));
    } finally {
      setBusy(false);
    }
  };

  const reset = () =>
    Alert.alert('Reset goal?', `This deletes your goal and goes back to the default of ${DEFAULT_GOAL_MI} mi.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Reset',
        style: 'destructive',
        onPress: async () => {
          try {
            await resetGoal();
            setMessage('Goal reset to the default.');
          } catch (e) {
            Alert.alert('Could not reset', String(e));
          }
        },
      },
    ]);

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {error && <ErrorBanner message={error} />}

        <Card style={styles.card}>
          <Text style={styles.title}>This week</Text>
          <Text style={styles.progressText}>
            {weekMi.toFixed(2)} of {goalMi} mi{hasGoal ? '' : ' (default goal)'}
          </Text>
          <ProgressBar progress={progress} />
        </Card>

        <Card>
          <Text style={styles.title}>Weekly distance goal</Text>
          <Text style={styles.help}>
            When an activity you log takes you past this goal, Stride sends you a notification.
          </Text>
          <Text style={formStyles.label}>Miles per week</Text>
          <TextInput
            style={[formStyles.input, miles !== '' && !valid && styles.invalid]}
            value={miles}
            onChangeText={(t) => {
              setMiles(t);
              setMessage(null);
            }}
            keyboardType="decimal-pad"
            placeholder={`e.g. ${DEFAULT_GOAL_MI}`}
            placeholderTextColor={colors.muted}
            maxLength={5}
          />
          {miles !== '' && !valid && <Text style={styles.errorText}>Enter a number from 0.1 to 300.</Text>}
          {message && <Text style={styles.saved}>{message}</Text>}

          <View style={styles.buttons}>
            <Button title="Save goal" color={colors.primary} onPress={save} disabled={!valid || busy} />
            <Button title="Reset goal" color={colors.danger} onPress={reset} disabled={!hasGoal || busy} />
          </View>
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.md },
  card: { marginBottom: spacing.md },
  title: { fontSize: font.heading, fontWeight: '700', color: colors.text },
  progressText: { fontSize: font.body, color: colors.muted, marginVertical: spacing.sm },
  help: { fontSize: font.small, color: colors.muted, marginTop: spacing.xs },
  invalid: { borderColor: colors.danger },
  errorText: { color: colors.danger, fontSize: font.small, marginTop: spacing.xs },
  saved: { color: colors.health, fontWeight: '700', marginTop: spacing.sm },
  buttons: { gap: spacing.sm, marginTop: spacing.md },
});
