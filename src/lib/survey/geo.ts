import type { TrackPoint } from "./types";

export function haversine(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371000;
  const φ1 = (a.lat * Math.PI) / 180;
  const φ2 = (b.lat * Math.PI) / 180;
  const Δφ = ((b.lat - a.lat) * Math.PI) / 180;
  const Δλ = ((b.lng - a.lng) * Math.PI) / 180;
  const s = Math.sin(Δφ / 2) ** 2 + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(s)));
}

export function pathLength(points: { lat: number; lng: number }[]) {
  let d = 0;
  for (let i = 1; i < points.length; i++) d += haversine(points[i - 1], points[i]);
  return d;
}

export function formatLength(meters: number) {
  if (!Number.isFinite(meters) || meters < 0) return "0 m";
  if (meters < 1000) {
    const rounded = meters < 10 ? Math.round(meters * 10) / 10 : Math.round(meters);
    return `${rounded.toLocaleString("id-ID")} m`;
  }
  return `${(meters / 1000).toLocaleString("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} km`;
}

export function formatCoord(lat: number, lng: number) {
  const hemiLat = lat < 0 ? "S" : "U";
  const hemiLng = lng < 0 ? "B" : "T";
  return `${Math.abs(lat).toFixed(6)}° ${hemiLat}, ${Math.abs(lng).toFixed(6)}° ${hemiLng}`;
}

export function formatWhen(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Jakarta",
  }).format(d);
}

export function dateStamp(d = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
  return parts;
}

export function slug(value: string) {
  const s = value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);
  return s || "saluran";
}

export function xmlEscape(value: string) {
  return value
    .replace(/&/g, "&" + "amp;")
    .replace(/</g, "&" + "lt;")
    .replace(/>/g, "&" + "gt;")
    .replace(/"/g, "&" + "quot;")
    .replace(/'/g, "&" + "apos;");
}

/** Keep a new GPS fix only when it actually moves the line. */
export function acceptGpsFix(last: TrackPoint | undefined, fix: TrackPoint) {
  if (!last) return fix.accuracy == null || fix.accuracy <= 80;
  if (fix.accuracy != null && fix.accuracy > 45 && last) return false;
  const dist = haversine(last, fix);
  const minStep = Math.max(3, (fix.accuracy ?? 8) * 0.45);
  if (dist < minStep) return false;
  const dt = (fix.t - last.t) / 1000;
  if (dt > 0 && dist / dt > 28) return false;
  return true;
}
