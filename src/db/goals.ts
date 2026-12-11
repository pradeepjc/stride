import { deleteDoc, doc, onSnapshot, setDoc } from 'firebase/firestore';

import { db } from '@/lib/firebase';

/**
 * Firestore document `goals/current`: the weekly distance goal. There is no
 * login, so the app keeps a single goal.
 *   create/update: saveGoal   read: subscribeGoal   delete: resetGoal
 */
export const DEFAULT_GOAL_MI = 5;

const goalRef = doc(db, 'goals', 'current');

/** Read (live): the goal in miles; `isCustom` is false while no goal is saved. */
export function subscribeGoal(onData: (miles: number, isCustom: boolean) => void, onError: (e: Error) => void) {
  return onSnapshot(
    goalRef,
    (snap) => {
      const miles = Number(snap.data()?.weeklyMiles);
      const isCustom = snap.exists() && miles > 0;
      onData(isCustom ? miles : DEFAULT_GOAL_MI, isCustom);
    },
    onError
  );
}

/** Create or update the goal. */
export async function saveGoal(weeklyMiles: number): Promise<void> {
  await setDoc(goalRef, { weeklyMiles });
}

/** Delete the goal, which puts the app back on the default. */
export async function resetGoal(): Promise<void> {
  await deleteDoc(goalRef);
}
