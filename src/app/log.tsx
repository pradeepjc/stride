import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Alert, Button, KeyboardAvoidingView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MapView, { Marker, Polyline, type MapPressEvent } from 'react-native-maps';

import { formStyles } from '@/components/formStyles';
import { colors, font, radius, shadow, spacing } from '@/constants/theme';
import { addRun } from '@/db/runs';
import { useStrideData } from '@/hooks/useStrideData';
import { firebaseConfigured } from '@/lib/firebase';
import { formatMiles, METERS_PER_MILE, routeLength, type LatLng } from '@/lib/geo';
import { notifyGoalReached } from '@/lib/notifications';

/**
 * Hide place labels (parks, shops, transit stops, neighbourhood names). A tap on one of them opens
 * the place instead of reaching our map, so points would go missing.
 */
const MAP_STYLE = [
  { featureType: 'poi', stylers: [{ visibility: 'off' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
  { featureType: 'administrative.neighborhood', stylers: [{ visibility: 'off' }] },
];

/** Shown until the user's location is known (Uptown, Minneapolis). */
const START_REGION = { latitude: 44.9486, longitude: -93.2983, latitudeDelta: 0.03, longitudeDelta: 0.03 };

/**
 * Log Activity: the map zooms to the user's location; each tap adds a marker
 * along the route and the distance is measured between them. Add a title and
 * the minutes it took, then save it to Firestore.
 */
export default function LogScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const mapRef = useRef<MapView>(null);
  const { goalMi, weekMi } = useStrideData();
  const [points, setPoints] = useState<LatLng[]>([]);
  const [title, setTitle] = useState('');
  const [minutes, setMinutes] = useState('');
  const [saving, setSaving] = useState(false);
  const [mapReady, setMapReady] = useState(false);
  const [userLoc, setUserLoc] = useState<LatLng | null>(null);

  // Ask for location permission, then find where the user is.
  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;
      const loc = (await Location.getLastKnownPositionAsync()) ?? (await Location.getCurrentPositionAsync());
      setUserLoc({ latitude: loc.coords.latitude, longitude: loc.coords.longitude });
    })().catch((e) => console.warn('Could not get location', e));
  }, []);

  // Zoom to the user once both the map and their location are ready (only once,
  // so they can pan freely afterwards).
  useEffect(() => {
    if (mapReady && userLoc) mapRef.current?.animateCamera({ center: userLoc, zoom: 13 }, { duration: 800 });
  }, [mapReady, userLoc]);

  const distanceMeters = routeLength(points);
  const minutesNum = Number(minutes);
  const minutesValid = Number.isInteger(minutesNum) && minutesNum >= 1 && minutesNum <= 1440;
  const canSave = points.length >= 2 && minutesValid && !saving;

  // Tapping on one of the dots adds a point there too, e.g. tap the start dot to close a loop.
  const addPoint = (e: MapPressEvent) => {
    const c = e.nativeEvent.coordinate;
    setPoints((prev) => [...prev, c]);
  };

  const save = async () => {
    if (!canSave) return;
    if (!firebaseConfigured) {
      Alert.alert('Firebase is not configured', 'Add your Firebase keys to .env first.');
      return;
    }
    setSaving(true);
    try {
      const id = await addRun({ title: title.trim() || 'Activity', minutes: minutesNum, distanceMeters, route: points });
      // Notify when this activity is the one that takes the week past the goal.
      const after = weekMi + distanceMeters / METERS_PER_MILE;
      if (weekMi < goalMi && after >= goalMi) await notifyGoalReached(after, goalMi);
      router.replace(`/run/${id}`);
    } catch (e) {
      Alert.alert('Could not save', String(e));
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.screen} behavior="padding">
      <View style={{ flex: 1 }}>
        <MapView
          ref={mapRef}
          style={StyleSheet.absoluteFill}
          initialRegion={START_REGION}
          showsUserLocation
          showsMyLocationButton
          toolbarEnabled={false}
          customMapStyle={MAP_STYLE}
          moveOnMarkerPress={false} // keep the map still when a dot is tapped
          onMapReady={() => setMapReady(true)}
          onPress={addPoint}>
          {points.length > 1 && <Polyline coordinates={points} strokeColor={colors.primary} strokeWidth={5} />}
          {points.map((p, i) => (
            <Marker
              key={`${i}-${p.latitude}-${p.longitude}`}
              coordinate={p}
              anchor={{ x: 0.5, y: 0.5 }}
              tracksViewChanges={false}>
              <View style={[styles.dot, i === 0 && styles.startDot]} />
            </Marker>
          ))}
        </MapView>
        <Text style={styles.hint}>
          {points.length === 0 ? 'Tap the map where you started' : 'Keep tapping along your route'}
        </Text>
      </View>

      <View style={[styles.panel, { paddingBottom: spacing.md + insets.bottom }]}>
        <Text style={styles.distance}>
          {formatMiles(distanceMeters)} mi <Text style={styles.points}>· {points.length} points</Text>
        </Text>

        <View style={styles.row}>
          <View style={{ flex: 2 }}>
            <Text style={formStyles.label}>Title</Text>
            <TextInput
              style={formStyles.input}
              value={title}
              onChangeText={setTitle}
              placeholder="e.g. Lake walk"
              placeholderTextColor={colors.muted}
              maxLength={60}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={formStyles.label}>Minutes</Text>
            <TextInput
              style={formStyles.input}
              value={minutes}
              onChangeText={setMinutes}
              keyboardType="number-pad"
              placeholder="30"
              placeholderTextColor={colors.muted}
              maxLength={4}
            />
          </View>
        </View>

        <Button title={saving ? 'Saving…' : 'Save activity'} color={colors.primary} onPress={save} disabled={!canSave} />
        <Button title="Clear route" color={colors.muted} onPress={() => setPoints([])} disabled={points.length === 0} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  hint: {
    position: 'absolute',
    top: spacing.md,
    alignSelf: 'center',
    backgroundColor: 'rgba(28,28,30,0.8)',
    color: colors.white,
    fontSize: font.small,
    fontWeight: '600',
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  dot: { width: 14, height: 14, borderRadius: 7, backgroundColor: colors.white, borderWidth: 3, borderColor: colors.primary },
  startDot: { backgroundColor: colors.health, borderColor: colors.white, width: 20, height: 20, borderRadius: 10 },
  panel: {
    backgroundColor: colors.card,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.sm,
    ...shadow,
    elevation: 8,
  },
  distance: { fontSize: font.title, fontWeight: '800', color: colors.text },
  points: { fontSize: font.body, fontWeight: '400', color: colors.muted },
  row: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.sm },
});
