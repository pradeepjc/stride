export type LatLng = { latitude: number; longitude: number };

export const METERS_PER_MILE = 1609.344;
const EARTH_RADIUS_M = 6_371_000;
const toRad = (deg: number) => (deg * Math.PI) / 180;

/** Straight-line distance between two points on the Earth, in metres (haversine formula). */
export function distanceBetween(a: LatLng, b: LatLng): number {
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.latitude)) * Math.cos(toRad(b.latitude)) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.sqrt(h));
}

/** Length of a route: the sum of the distances between consecutive points, in metres. */
export function routeLength(route: LatLng[]): number {
  let total = 0;
  for (let i = 1; i < route.length; i++) total += distanceBetween(route[i - 1], route[i]);
  return total;
}

/** 2414 m -> "1.50" (miles, two decimals). */
export function formatMiles(metres: number): string {
  return (metres / METERS_PER_MILE).toFixed(2);
}

/** A map region that shows the whole route with some space around it. */
export function regionFor(route: LatLng[]) {
  const lats = route.map((p) => p.latitude);
  const lons = route.map((p) => p.longitude);
  const [minLat, maxLat, minLon, maxLon] = [Math.min(...lats), Math.max(...lats), Math.min(...lons), Math.max(...lons)];
  return {
    latitude: (minLat + maxLat) / 2,
    longitude: (minLon + maxLon) / 2,
    latitudeDelta: Math.max((maxLat - minLat) * 1.5, 0.004),
    longitudeDelta: Math.max((maxLon - minLon) * 1.5, 0.004),
  };
}
