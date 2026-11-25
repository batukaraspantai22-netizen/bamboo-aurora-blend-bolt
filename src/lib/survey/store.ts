import { create } from "zustand";
import { exportSurveysZip } from "./export-zip";
import { acceptGpsFix, haversine, pathLength } from "./geo";
import { buildSamplePhotos } from "./sample";
import { fetchPhotos, pullRoom, pushSurvey, putPhotoRemote, removeSurveyRemote } from "./sync";
import type {
  AppView,
  Basemap,
  DamageDraft,
  DamagePoint,
  GpsFix,
  MapTool,
  Survey,
  TrackPoint,
} from "./types";

export type SyncState = "idle" | "live" | "syncing" | "offline";

interface FieldState {
  ready: boolean;
  roomId: string | null;
  sync: SyncState;
  warning: string | null;
  surveys: Survey[];
  photoUrls: Record<string, string>;
  view: AppView;
  activeId: string | null;
  basemap: Basemap;
  mapTool: MapTool;
  gps: GpsFix | null;
  gpsError: string | null;
  tracking: boolean;
  damageDraft: DamageDraft | null;
  selectedDamageId: string | null;
  exporting: boolean;
  boot: (roomId: string) => Promise<void>;
  refresh: () => Promise<void>;
  setView: (view: AppView) => void;
  setBasemap: (basemap: Basemap) => void;
  setMapTool: (tool: MapTool) => void;
  selectDamage: (id: string | null) => void;
  openSurvey: (id: string) => void;
  closeSurvey: () => void;
  createSurvey: (namaSaluran: string) => Promise<void>;
  setStatus: (id: string, status: Survey["status"]) => void;
  removeSurvey: (id: string) => Promise<void>;
  addManualPoint: (lat: number, lng: number) => void;
  undoPoint: () => void;
  clearTrack: () => void;
  startTracking: () => void;
  stopTracking: () => void;
  openDamageAt: (draft: DamageDraft) => void;
  closeDamage: () => void;
  useGpsForDamage: () => void;
  saveDamage: (input: {
    jenis: DamagePoint["jenis"];
    panjangM: number;
    catatan: string;
    photoBlob: Blob | null;
  }) => Promise<void>;
  removeDamage: (damageId: string) => Promise<void>;
  exportOne: (id: string) => Promise<void>;
  exportAll: () => Promise<void>;
}

const memoryPhotos = new Map<string, Blob>();
const editGen = new Map<string, number>();
const pushChain = new Map<string, Promise<void>>();
const pushTimers = new Map<string, number>();
let activeRoom = "";
let knownRevision = -1;
let refreshing = false;

function enqueuePush(id: string, task: () => Promise<void>) {
  const prev = pushChain.get(id) ?? Promise.resolve();
  const next = prev.then(task, task);
  pushChain.set(id, next);
  return next;
}

function rememberPhoto(id: string, blob: Blob, urls: Record<string, string>) {
  if (urls[id]) URL.revokeObjectURL(urls[id]);
  memoryPhotos.set(id, blob);
  urls[id] = URL.createObjectURL(blob);
}

async function blobToBase64(blob: Blob) {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let text = "";
  const size = 0x8000;
  for (let i = 0; i < bytes.length; i += size) {
    text += String.fromCharCode(...bytes.subarray(i, i + size));
  }
  return btoa(text);
}

function base64ToBlob(data: string) {
  const binary = atob(data);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: "image/jpeg" });
}

async function readPhoto(id: string) {
  const cached = memoryPhotos.get(id);
  if (cached) return cached;
  if (!activeRoom) return undefined;
  const rows = await fetchPhotos({ data: { roomId: activeRoom, ids: [id] } });
  const row = rows[0];
  if (!row) return undefined;
  const blob = base64ToBlob(row.data);
  memoryPhotos.set(id, blob);
  return blob;
}

function isDirty(id: string) {
  return (editGen.get(id) ?? 0) > 0;
}

function gpsMessage(code: number) {
  if (code === 1) {
    return "Izin lokasi ditolak. Aktifkan GPS, atau gambar jejak langsung di peta.";
  }
  if (code === 2) return "Sinyal GPS belum ada. Coba di tempat terbuka, atau tandai di peta.";
  if (code === 3) return "GPS terlalu lama merespons. Coba lagi.";
  return "Lokasi tidak tersedia.";
}

let watchId: number | null = null;
let bootRoom = "";
let bootOnce: Promise<void> | null = null;

async function publishSurvey(id: string, gen: number) {
  const survey = useFieldStore.getState().surveys.find((item) => item.id === id);
  if (!survey || !activeRoom) return;
  try {
    const result = await pushSurvey({ data: { roomId: activeRoom, survey } });
    knownRevision = result.revision;
    if ((editGen.get(id) ?? 0) === gen) editGen.set(id, 0);
    else {
      await publishSurvey(id, editGen.get(id) ?? gen);
      return;
    }
    const stillDirty = [...editGen.values()].some((value) => value > 0);
    useFieldStore.setState({ sync: stillDirty ? "syncing" : "live" });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Perubahan belum terkirim";
    useFieldStore.setState({ sync: "offline", warning: message });
  }
}

function queueSurvey(id: string) {
  const gen = (editGen.get(id) ?? 0) + 1;
  editGen.set(id, gen);
  const prev = pushTimers.get(id);
  if (prev) window.clearTimeout(prev);
  pushTimers.set(
    id,
    window.setTimeout(() => {
      const current = editGen.get(id) ?? gen;
      void enqueuePush(id, () => publishSurvey(id, current));
    }, 500),
  );
}

async function hydratePhotos(surveys: Survey[]) {
  if (!activeRoom) return;
  const ids = [
    ...new Set(
      surveys.flatMap((survey) =>
        survey.damages.map((damage) => damage.photoId).filter((id): id is string => Boolean(id)),
      ),
    ),
  ];
  const missing = ids.filter((id) => !memoryPhotos.has(id));
  const urls = { ...useFieldStore.getState().photoUrls };
  for (let index = 0; index < missing.length; index += 4) {
    const slice = missing.slice(index, index + 4);
    const rows = await fetchPhotos({ data: { roomId: activeRoom, ids: slice } });
    for (const row of rows) rememberPhoto(row.id, base64ToBlob(row.data), urls);
  }
  const contohMissing = missing.filter((id) => id.startsWith("contoh-foto-") && !memoryPhotos.has(id));
  if (contohMissing.length > 0) {
    const made = await buildSamplePhotos();
    const surveyId = surveys.find((survey) => survey.contoh)?.id ?? "contoh-cikembang";
    for (const photo of made) {
      if (!contohMissing.includes(photo.id)) continue;
      await putPhotoRemote({
        data: {
          roomId: activeRoom,
          surveyId,
          photoId: photo.id,
          data: await blobToBase64(photo.blob),
        },
      });
      rememberPhoto(photo.id, photo.blob, urls);
    }
  }
  useFieldStore.setState({ photoUrls: urls });
}

export const useFieldStore = create<FieldState>((set, get) => {
  function patch(id: string, mutate: (survey: Survey) => Survey) {
    const current = get().surveys.find((survey) => survey.id === id);
    if (!current) return;
    const next = { ...mutate(current), updatedAt: new Date().toISOString() };
    set({
      surveys: get().surveys.map((survey) => (survey.id === id ? next : survey)),
      sync: "syncing",
    });
    queueSurvey(id);
  }

  function appendPoint(point: TrackPoint, minMeters: number) {
    const id = get().activeId;
    if (!id) return;
    const survey = get().surveys.find((item) => item.id === id);
    if (!survey) return;
    const last = survey.track[survey.track.length - 1];
    if (last && haversine(last, point) < minMeters) return;
    patch(id, (item) => ({ ...item, track: [...item.track, point] }));
  }

  return {
    ready: false,
    roomId: null,
    sync: "idle",
    warning: null,
    surveys: [],
    photoUrls: {},
    view: "daftar",
    activeId: null,
    basemap: "satelit",
    mapTool: "none",
    gps: null,
    gpsError: null,
    tracking: false,
    damageDraft: null,
    selectedDamageId: null,
    exporting: false,

    boot: (roomId) => {
      if (bootRoom === roomId && bootOnce) return bootOnce;
      bootRoom = roomId;
      activeRoom = roomId;
      knownRevision = -1;
      bootOnce = (async () => {
        set({ roomId, sync: "syncing", warning: null });
        try {
          const result = await pullRoom({ data: { roomId } });
          knownRevision = result.revision;
          set({
            surveys: result.surveys,
            ready: true,
            sync: "live",
            roomId,
          });
          await hydratePhotos(result.surveys);
        } catch (error) {
          const message = error instanceof Error ? error.message : "Sinkronisasi gagal";
          set({
            ready: true,
            sync: "offline",
            roomId,
            warning: `${message}. Perubahan belum bisa dibagikan.`,
          });
        }
      })();
      return bootOnce;
    },

    refresh: async () => {
      if (!activeRoom || refreshing || !get().ready) return;
      refreshing = true;
      try {
        const result = await pullRoom({ data: { roomId: activeRoom } });
        if (result.revision !== knownRevision) {
          knownRevision = result.revision;
          const remote = new Map(result.surveys.map((survey) => [survey.id, survey]));
          const local = get().surveys;
          const next: Survey[] = [];
          const seen = new Set<string>();
          for (const survey of local) {
            seen.add(survey.id);
            if (isDirty(survey.id)) next.push(survey);
            else if (remote.has(survey.id)) next.push(remote.get(survey.id)!);
          }
          for (const survey of result.surveys) {
            if (!seen.has(survey.id)) next.push(survey);
          }
          set({
            surveys: next,
            sync: [...editGen.values()].some((value) => value > 0) ? "syncing" : "live",
            warning: null,
          });
          await hydratePhotos(get().surveys);
        } else if (get().sync !== "syncing") {
          set({ sync: "live" });
        }
      } catch (error) {
        const message = error instanceof Error ? error.message : "Koneksi ruang survey terputus";
        set({ sync: "offline", warning: message });
      } finally {
        refreshing = false;
      }
    },

    setView: (view) => set({ view, mapTool: view === "survey" ? get().mapTool : "none" }),
    setBasemap: (basemap) => set({ basemap }),
    setMapTool: (mapTool) => set({ mapTool, damageDraft: mapTool === "none" ? get().damageDraft : null }),
    selectDamage: (selectedDamageId) => set({ selectedDamageId }),

    openSurvey: (id) =>
      set({ view: "survey", activeId: id, mapTool: "none", damageDraft: null, selectedDamageId: null }),

    closeSurvey: () => set({ view: "daftar", activeId: null, mapTool: "none", damageDraft: null }),

    createSurvey: async (namaSaluran) => {
      const now = new Date().toISOString();
      const survey: Survey = {
        id: crypto.randomUUID(),
        namaSaluran: namaSaluran.trim(),
        contoh: false,
        status: "berjalan",
        createdAt: now,
        updatedAt: now,
        track: [],
        damages: [],
      };
      set({
        surveys: [survey, ...get().surveys],
        view: "survey",
        activeId: survey.id,
        mapTool: "none",
        damageDraft: null,
      });
      queueSurvey(survey.id);
    },

    setStatus: (id, status) => patch(id, (survey) => ({ ...survey, status })),

    removeSurvey: async (id) => {
      const survey = get().surveys.find((item) => item.id === id);
      const timer = pushTimers.get(id);
      if (timer) window.clearTimeout(timer);
      pushTimers.delete(id);
      editGen.delete(id);
      if (activeRoom) {
        const result = await removeSurveyRemote({ data: { roomId: activeRoom, surveyId: id } });
        knownRevision = result.revision;
      }
      const photoUrls = { ...get().photoUrls };
      if (survey) {
        for (const damage of survey.damages) {
          if (damage.photoId && photoUrls[damage.photoId]) {
            URL.revokeObjectURL(photoUrls[damage.photoId]);
            delete photoUrls[damage.photoId];
          }
          if (damage.photoId) memoryPhotos.delete(damage.photoId);
        }
      }
      const tracking = get().tracking && get().activeId === id ? false : get().tracking;
      if (!tracking && watchId != null) {
        navigator.geolocation.clearWatch(watchId);
        watchId = null;
      }
      set({
        surveys: get().surveys.filter((item) => item.id !== id),
        photoUrls,
        tracking,
        view: "daftar",
        activeId: get().activeId === id ? null : get().activeId,
        damageDraft: null,
      });
    },

    addManualPoint: (lat, lng) => {
      if (get().mapTool !== "track" || !get().activeId) return;
      appendPoint(
        { lat, lng, t: Date.now(), source: "peta" },
        1,
      );
    },

    undoPoint: () => {
      const id = get().activeId;
      if (!id) return;
      patch(id, (survey) => ({ ...survey, track: survey.track.slice(0, -1) }));
    },

    clearTrack: () => {
      const id = get().activeId;
      if (!id) return;
      patch(id, (survey) => ({ ...survey, track: [] }));
    },

    startTracking: () => {
      if (!navigator.geolocation) {
        set({ gpsError: "Peramban ini tidak menyediakan GPS. Gambar jejak di peta.", tracking: false });
        return;
      }
      if (watchId != null) navigator.geolocation.clearWatch(watchId);
      set({ tracking: true, gpsError: null, mapTool: "none" });
      watchId = navigator.geolocation.watchPosition(
        (pos) => {
          const fix: GpsFix = {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            accuracy: pos.coords.accuracy,
            t: pos.timestamp || Date.now(),
          };
          set({ gps: fix, gpsError: null });
          if (!get().tracking || !get().activeId) return;
          const survey = get().surveys.find((item) => item.id === get().activeId);
          const point: TrackPoint = { ...fix, source: "gps" };
          if (!acceptGpsFix(survey?.track[survey.track.length - 1], point)) return;
          appendPoint(point, 0);
        },
        (error) => {
          set({ gpsError: gpsMessage(error.code), tracking: false });
          if (watchId != null) {
            navigator.geolocation.clearWatch(watchId);
            watchId = null;
          }
        },
        { enableHighAccuracy: true, maximumAge: 2000, timeout: 15000 },
      );
    },

    stopTracking: () => {
      if (watchId != null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchId);
        watchId = null;
      }
      set({ tracking: false });
    },

    openDamageAt: (damageDraft) => set({ damageDraft, mapTool: "none" }),

    closeDamage: () => set({ damageDraft: null }),

    useGpsForDamage: () => {
      const gps = get().gps;
      const fresh = gps && Date.now() - gps.t < 20000;
      if (fresh && gps) {
        set({
          damageDraft: {
            lat: gps.lat,
            lng: gps.lng,
            accuracy: gps.accuracy,
            source: "gps",
          },
          mapTool: "none",
        });
        return;
      }
      if (!navigator.geolocation) {
        set({
          mapTool: "damage",
          gpsError: "GPS tidak tersedia. Ketuk citra satelit untuk menaruh titik.",
          damageDraft: null,
        });
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const fix: GpsFix = {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            accuracy: pos.coords.accuracy,
            t: pos.timestamp || Date.now(),
          };
          set({
            gps: fix,
            gpsError: null,
            mapTool: "none",
            damageDraft: {
              lat: fix.lat,
              lng: fix.lng,
              accuracy: fix.accuracy,
              source: "gps",
            },
          });
        },
        () => {
          set({
            mapTool: "damage",
            damageDraft: null,
            gpsError: "GPS belum terkunci. Ketuk peta untuk menaruh titik kerusakan.",
          });
        },
        { enableHighAccuracy: true, timeout: 12000, maximumAge: 5000 },
      );
    },

    saveDamage: async ({ jenis, panjangM, catatan, photoBlob }) => {
      const id = get().activeId;
      const draft = get().damageDraft;
      if (!id || !draft) return;
      const survey = get().surveys.find((item) => item.id === id);
      if (!survey) return;

      let photoId = survey.damages.find((item) => item.id === draft.editingId)?.photoId;
      const previousPhoto = photoId;
      if (photoBlob) {
        photoId = crypto.randomUUID();
        if (activeRoom) {
          await putPhotoRemote({
            data: {
              roomId: activeRoom,
              surveyId: id,
              photoId,
              data: await blobToBase64(photoBlob),
            },
          });
        }
        const photoUrls = { ...get().photoUrls };
        rememberPhoto(photoId, photoBlob, photoUrls);
        if (previousPhoto && previousPhoto !== photoId) {
          if (photoUrls[previousPhoto]) {
            URL.revokeObjectURL(photoUrls[previousPhoto]);
            delete photoUrls[previousPhoto];
          }
          memoryPhotos.delete(previousPhoto);
        }
        set({ photoUrls });
      }

      const damage: DamagePoint = {
        id: draft.editingId ?? crypto.randomUUID(),
        lat: draft.lat,
        lng: draft.lng,
        accuracy: draft.accuracy,
        source: draft.source,
        jenis,
        panjangM,
        photoId,
        catatan: catatan.trim(),
        recordedAt: draft.editingId
          ? (survey.damages.find((item) => item.id === draft.editingId)?.recordedAt ??
            new Date().toISOString())
          : new Date().toISOString(),
      };

      patch(id, (item) => ({
        ...item,
        damages: draft.editingId
          ? item.damages.map((point) => (point.id === draft.editingId ? damage : point))
          : [...item.damages, damage],
      }));
      set({ damageDraft: null, selectedDamageId: damage.id });
    },

    removeDamage: async (damageId) => {
      const id = get().activeId;
      if (!id) return;
      const survey = get().surveys.find((item) => item.id === id);
      const damage = survey?.damages.find((item) => item.id === damageId);
      if (damage?.photoId) {
        const photoUrls = { ...get().photoUrls };
        if (photoUrls[damage.photoId]) {
          URL.revokeObjectURL(photoUrls[damage.photoId]);
          delete photoUrls[damage.photoId];
          set({ photoUrls });
        }
        memoryPhotos.delete(damage.photoId);
      }
      patch(id, (item) => ({
        ...item,
        damages: item.damages.filter((point) => point.id !== damageId),
      }));
      if (get().selectedDamageId === damageId) set({ selectedDamageId: null });
      if (get().damageDraft?.editingId === damageId) set({ damageDraft: null });
    },

    exportOne: async (id) => {
      const survey = get().surveys.find((item) => item.id === id);
      if (!survey) return;
      set({ exporting: true, warning: null });
      try {
        await exportSurveysZip([survey], readPhoto);
      } catch (error) {
        set({ warning: error instanceof Error ? error.message : "Ekspor gagal" });
      } finally {
        set({ exporting: false });
      }
    },

    exportAll: async () => {
      set({ exporting: true, warning: null });
      try {
        await exportSurveysZip(get().surveys, readPhoto);
      } catch (error) {
        set({ warning: error instanceof Error ? error.message : "Ekspor gagal" });
      } finally {
        set({ exporting: false });
      }
    },
  };
});

export function activeSurvey(state: FieldState) {
  return state.surveys.find((survey) => survey.id === state.activeId) ?? null;
}

export function surveyLength(survey: Survey) {
  return pathLength(survey.track);
}
