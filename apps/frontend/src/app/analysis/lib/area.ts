export interface LatLng {
  lat: number;
  lng: number;
}

const EARTH_RADIUS_M = 6378137;

/**
 * Area in m² of a small shape on the map, such as a roof. East-west distances shrink away from
 * the equator, so they are scaled by the latitude. Without that, a roof in Delhi looks 30% too big.
 */
export function polygonArea(points: LatLng[]): number {
  if (points.length < 3) return 0;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const shrink = Math.cos(toRad(points.reduce((sum, p) => sum + p.lat, 0) / points.length));
  // Measured from the first corner, so that small shapes keep their precision
  const flat = points.map((p) => ({
    x: EARTH_RADIUS_M * toRad(p.lng - points[0].lng) * shrink,
    y: EARTH_RADIUS_M * toRad(p.lat - points[0].lat),
  }));
  const twice = flat.reduce((sum, a, i) => {
    const b = flat[(i + 1) % flat.length];
    return sum + a.x * b.y - b.x * a.y;
  }, 0);
  return Math.abs(twice / 2);
}
