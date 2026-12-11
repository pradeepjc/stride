import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  Timestamp,
  updateDoc,
  type DocumentData,
} from 'firebase/firestore';

import { db } from '@/lib/firebase';
import type { LatLng } from '@/lib/geo';

/**
 * Firestore collection `runs`: one document per logged activity.
 *   create: addRun   read: subscribeRuns, subscribeRun   update: updateRun   delete: deleteRun
 */
export type Run = {
  id: string;
  title: string;
  minutes: number;
  distanceMeters: number;
  route: LatLng[];
  createdAt: Date;
};

const runsCol = collection(db, 'runs');

function toRun(id: string, d: DocumentData): Run {
  return {
    id,
    title: d.title ?? 'Activity',
    minutes: d.minutes ?? 0,
    distanceMeters: d.distanceMeters ?? 0,
    route: Array.isArray(d.route) ? d.route : [],
    createdAt: d.createdAt instanceof Timestamp ? d.createdAt.toDate() : new Date(),
  };
}

/** Create: save a new activity and return its document id. */
export async function addRun(run: Omit<Run, 'id' | 'createdAt'>): Promise<string> {
  const ref = await addDoc(runsCol, { ...run, createdAt: Timestamp.now() });
  return ref.id;
}

/** Read (live): all activities, newest first. Returns a function that stops listening. */
export function subscribeRuns(onData: (runs: Run[]) => void, onError: (e: Error) => void) {
  return onSnapshot(
    query(runsCol, orderBy('createdAt', 'desc')),
    (snap) => onData(snap.docs.map((d) => toRun(d.id, d.data()))),
    onError
  );
}

/** Read (live): one activity, or null after it has been deleted. */
export function subscribeRun(id: string, onData: (run: Run | null) => void, onError: (e: Error) => void) {
  return onSnapshot(
    doc(db, 'runs', id),
    (snap) => onData(snap.exists() ? toRun(snap.id, snap.data()) : null),
    onError
  );
}

/** Update: change an activity's title. */
export async function updateRun(id: string, title: string): Promise<void> {
  await updateDoc(doc(db, 'runs', id), { title });
}

/** Delete: remove an activity. */
export async function deleteRun(id: string): Promise<void> {
  await deleteDoc(doc(db, 'runs', id));
}
