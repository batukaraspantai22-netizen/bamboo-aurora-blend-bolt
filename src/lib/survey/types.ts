export type DamageJenis = "rusak_kiri" | "rusak_kanan" | "sedimen";
export type CoordSource = "gps" | "peta";
export type SurveyStatus = "berjalan" | "selesai";
export type Basemap = "satelit" | "hibrid" | "jalan";
export type AppView = "daftar" | "peta" | "survey";
export type MapTool = "none" | "track" | "damage";

export interface TrackPoint {
  lat: number;
  lng: number;
  t: number;
  accuracy?: number;
  source: CoordSource;
}

export interface DamagePoint {
  id: string;
  lat: number;
  lng: number;
  accuracy?: number;
  source: CoordSource;
  jenis: DamageJenis;
  panjangM: number;
  photoId?: string;
  catatan: string;
  recordedAt: string;
}

export interface Survey {
  id: string;
  namaSaluran: string;
  contoh: boolean;
  status: SurveyStatus;
  createdAt: string;
  updatedAt: string;
  track: TrackPoint[];
  damages: DamagePoint[];
}

export interface GpsFix {
  lat: number;
  lng: number;
  accuracy?: number;
  t: number;
}

export interface DamageDraft {
  lat: number;
  lng: number;
  accuracy?: number;
  source: CoordSource;
  editingId?: string;
}

export const JENIS: { id: DamageJenis; label: string; short: string; hint: string }[] = [
  { id: "rusak_kiri", label: "Rusak kiri", short: "Kiri", hint: "Tebing atau dinding kiri" },
  { id: "rusak_kanan", label: "Rusak kanan", short: "Kanan", hint: "Tebing atau dinding kanan" },
  { id: "sedimen", label: "Sedimen", short: "Sedimen", hint: "Endapan di dasar saluran" },
];

export const JENIS_LABEL: Record<DamageJenis, string> = {
  rusak_kiri: "Rusak kiri",
  rusak_kanan: "Rusak kanan",
  sedimen: "Sedimen",
};

export const BANJAR = { lat: -7.36996, lng: 108.53209 };
