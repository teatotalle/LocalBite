import { KANYAKUMARI_GEOMETRY } from '../data/kanyakumari-boundary';

type Position = [number, number];
type Ring = Position[];

function pointOnSegment(point: Position, start: Position, end: Position): boolean {
  const lengthSquared = (end[0] - start[0]) ** 2 + (end[1] - start[1]) ** 2;
  if (lengthSquared < 1e-18) return Math.abs(point[0] - start[0]) < 1e-9 && Math.abs(point[1] - start[1]) < 1e-9;
  const cross = (point[1] - start[1]) * (end[0] - start[0]) - (point[0] - start[0]) * (end[1] - start[1]);
  if (Math.abs(cross) > 1e-9) return false;
  const dot = (point[0] - start[0]) * (end[0] - start[0]) + (point[1] - start[1]) * (end[1] - start[1]);
  if (dot < -1e-9) return false;
  return dot <= lengthSquared + 1e-9;
}

function isInsideRing(point: Position, ring: Ring): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[j];
    const b = ring[i];
    if (pointOnSegment(point, a, b)) return true;
    const intersects = (b[1] > point[1]) !== (a[1] > point[1]) &&
      point[0] < ((a[0] - b[0]) * (point[1] - b[1])) / (a[1] - b[1]) + b[0];
    if (intersects) inside = !inside;
  }
  return inside;
}

function isInsidePolygon(point: Position, rings: Ring[]): boolean {
  if (!rings.length || !isInsideRing(point, rings[0])) return false;
  return !rings.slice(1).some(hole => isInsideRing(point, hole));
}

/** True only when coordinates fall inside the mapped Kanniyakumari district boundary. */
export function isWithinKanyakumariDistrict(latitude: number | null | undefined, longitude: number | null | undefined): boolean {
  if (typeof latitude !== 'number' || typeof longitude !== 'number' || !Number.isFinite(latitude) || !Number.isFinite(longitude)) return false;
  if (latitude < 7.8 || latitude > 8.7 || longitude < 76.8 || longitude > 77.8) return false;
  const point: Position = [longitude, latitude];
  const geometry = KANYAKUMARI_GEOMETRY;
  const polygons: Ring[][] = geometry.type === 'Polygon'
    ? [geometry.coordinates as unknown as Ring[]]
    : geometry.coordinates as unknown as Ring[][];
  return polygons.some(rings => isInsidePolygon(point, rings));
}

export const OUTSIDE_SERVICE_AREA_TITLE = "Sorry, we don't deliver here yet";
export const OUTSIDE_SERVICE_AREA_MESSAGE = 'LocalBite currently delivers within Kanyakumari district, Tamil Nadu. Please choose an address inside the district to continue.';
