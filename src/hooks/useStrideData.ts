import { useEffect, useState } from 'react';

import { DEFAULT_GOAL_MI, subscribeGoal } from '@/db/goals';
import { subscribeRuns, type Run } from '@/db/runs';
import { firebaseConfigured } from '@/lib/firebase';
import { METERS_PER_MILE } from '@/lib/geo';
import { startOfWeek } from '@/lib/week';

/** Miles covered by the activities logged since Monday. */
export function milesThisWeek(runs: Run[]): number {
  const weekStart = startOfWeek();
  const metres = runs.filter((r) => r.createdAt >= weekStart).reduce((sum, r) => sum + r.distanceMeters, 0);
  return metres / METERS_PER_MILE;
}

/**
 * Live data from Firestore: all activities and the weekly goal. The listeners
 * update every screen as soon as anything changes.
 */
export function useStrideData() {
  const [runs, setRuns] = useState<Run[]>([]);
  const [goalMi, setGoalMi] = useState(DEFAULT_GOAL_MI);
  const [hasGoal, setHasGoal] = useState(false);
  const [loading, setLoading] = useState(firebaseConfigured);
  const [error, setError] = useState<string | null>(
    firebaseConfigured ? null : 'Firebase is not configured. Copy .env.example to .env and add your keys.'
  );

  useEffect(() => {
    if (!firebaseConfigured) return;
    const onError = (e: Error) => {
      setError(`Could not reach Firestore: ${e.message}`);
      setLoading(false);
    };
    const stopRuns = subscribeRuns((r) => {
      setRuns(r);
      setLoading(false);
      setError(null);
    }, onError);
    const stopGoal = subscribeGoal((miles, custom) => {
      setGoalMi(miles);
      setHasGoal(custom);
    }, onError);
    return () => {
      stopRuns();
      stopGoal();
    };
  }, []);

  const weekMi = milesThisWeek(runs);
  return { runs, goalMi, hasGoal, loading, error, weekMi, progress: Math.min(weekMi / goalMi, 1) };
}
