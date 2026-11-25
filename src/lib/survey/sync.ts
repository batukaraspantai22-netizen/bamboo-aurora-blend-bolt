import { createServerFn } from "@tanstack/react-start";
import { buildSampleSurvey } from "@/lib/survey/sample";
import { isRoomId } from "@/lib/survey/room";
import type { DamagePoint, Survey, TrackPoint } from "@/lib/survey/types";

type Sql = Awaited<ReturnType<(typeof import("@/lib/db"))["getSql"]>>;

function assertRoom(value: unknown) {
  if (typeof value !== "string" || !isRoomId(value)) {
    throw new Error("Tautan ruang survey tidak valid.");
  }
  return value;
}

function num(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function asTrack(value: unknown): TrackPoint[] {
  if (!Array.isArray(value)) return [];
  const points: TrackPoint[] = [];
  for (const item of value.slice(0, 8000)) {
    if (!item || typeof item !== "object") continue;
    const point = item as TrackPoint;
    const lat = num(point.lat);
    const lng = num(point.lng);
    if (lat == null || lng == null || Math.abs(lat) > 90 || Math.abs(lng) > 180) continue;
    points.push({
      lat,
      lng,
      t: num(point.t) ?? Date.now(),
      accuracy: num(point.accuracy) ?? undefined,
      source: point.source === "gps" ? "gps" : "peta",
    });
  }
  return points;
}

function asDamages(value: unknown): DamagePoint[] {
  if (!Array.isArray(value)) return [];
  const damages: DamagePoint[] = [];
  for (const item of value.slice(0, 400)) {
    if (!item || typeof item !== "object") continue;
    const point = item as DamagePoint;
    const lat = num(point.lat);
    const lng = num(point.lng);
    if (typeof point.id !== "string" || lat == null || lng == null) continue;
    const jenis =
      point.jenis === "rusak_kanan" || point.jenis === "sedimen" ? point.jenis : "rusak_kiri";
    const panjang = num(point.panjangM);
    damages.push({
      id: point.id.slice(0, 80),
      lat,
      lng,
      accuracy: num(point.accuracy) ?? undefined,
      source: point.source === "gps" ? "gps" : "peta",
      jenis,
      panjangM: panjang != null && panjang > 0 && panjang <= 10000 ? Math.round(panjang * 10) / 10 : 1,
      photoId: typeof point.photoId === "string" ? point.photoId.slice(0, 80) : undefined,
      catatan: typeof point.catatan === "string" ? point.catatan.slice(0, 500) : "",
      recordedAt: typeof point.recordedAt === "string" ? point.recordedAt.slice(0, 40) : new Date().toISOString(),
    });
  }
  return damages;
}

function asSurvey(value: unknown): Survey {
  if (!value || typeof value !== "object") throw new Error("Data survey tidak valid.");
  const survey = value as Survey;
  if (typeof survey.id !== "string" || !survey.id.trim()) throw new Error("Data survey tidak valid.");
  const nama = typeof survey.namaSaluran === "string" ? survey.namaSaluran.trim() : "";
  if (nama.length < 2 || nama.length > 160) throw new Error("Nama saluran tidak valid.");
  return {
    id: survey.id.slice(0, 80),
    namaSaluran: nama,
    contoh: survey.contoh === true,
    status: survey.status === "selesai" ? "selesai" : "berjalan",
    createdAt: typeof survey.createdAt === "string" ? survey.createdAt : new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    track: asTrack(survey.track),
    damages: asDamages(survey.damages),
  };
}

async function sqlClient() {
  const { getSql } = await import("@/lib/db");
  return getSql();
}

async function bump(sql: Sql, roomId: string) {
  const rows = await sql<{ revision: number }>`
    update rooms set revision = revision + 1 where id = ${roomId} returning revision
  `;
  return rows[0]?.revision ?? 0;
}

async function ensureRoom(sql: Sql, roomId: string) {
  const created = await sql<{ id: string }>`
    insert into rooms (id) values (${roomId}) on conflict (id) do nothing returning id
  `;
  if (created.length === 0) return;
  const sample = buildSampleSurvey();
  await sql`
    insert into surveys (id, room_id, payload)
    values (${sample.id}, ${roomId}, ${JSON.stringify(sample)})
    on conflict (room_id, id) do nothing
  `;
}

function readPayload(payload: unknown): Survey | null {
  try {
    const parsed = typeof payload === "string" ? (JSON.parse(payload) as unknown) : payload;
    return asSurvey(parsed);
  } catch {
    return null;
  }
}

export const pullRoom = createServerFn({ method: "POST" })
  .validator((input: { roomId: string }) => ({ roomId: assertRoom(input?.roomId) }))
  .handler(async ({ data }) => {
    const sql = await sqlClient();
    await ensureRoom(sql, data.roomId);
    const rev = await sql<{ revision: number }>`select revision from rooms where id = ${data.roomId}`;
    const rows = await sql<{ id: string; payload: string }>`
      select id, payload from surveys where room_id = ${data.roomId} order by updated_at desc
    `;
    const surveys = rows
      .map((row) => readPayload(row.payload))
      .filter((survey): survey is Survey => survey != null);
    return { revision: rev[0]?.revision ?? 0, surveys };
  });

export const pushSurvey = createServerFn({ method: "POST" })
  .validator((input: { roomId: string; survey: Survey }) => ({
    roomId: assertRoom(input?.roomId),
    survey: asSurvey(input?.survey),
  }))
  .handler(async ({ data }) => {
    const sql = await sqlClient();
    await ensureRoom(sql, data.roomId);
    const payload = JSON.stringify({ ...data.survey, updatedAt: new Date().toISOString() });
    await sql`
      insert into surveys (id, room_id, payload, updated_at)
      values (${data.survey.id}, ${data.roomId}, ${payload}, now())
      on conflict (room_id, id) do update
        set payload = excluded.payload,
            updated_at = now()
    `;
    const revision = await bump(sql, data.roomId);
    return { revision, updatedAt: new Date().toISOString() };
  });

export const removeSurveyRemote = createServerFn({ method: "POST" })
  .validator((input: { roomId: string; surveyId: string }) => {
    const surveyId = input?.surveyId;
    if (typeof surveyId !== "string" || surveyId.length < 1 || surveyId.length > 80) {
      throw new Error("Survey tidak valid.");
    }
    return { roomId: assertRoom(input?.roomId), surveyId };
  })
  .handler(async ({ data }) => {
    const sql = await sqlClient();
    await sql`delete from survey_photos where room_id = ${data.roomId} and survey_id = ${data.surveyId}`;
    await sql`delete from surveys where room_id = ${data.roomId} and id = ${data.surveyId}`;
    const revision = await bump(sql, data.roomId);
    return { revision };
  });

export const putPhotoRemote = createServerFn({ method: "POST" })
  .validator((input: { roomId: string; surveyId: string; photoId: string; data: string }) => {
    const photoId = input?.photoId;
    const surveyId = input?.surveyId;
    const bytes = input?.data;
    if (typeof photoId !== "string" || photoId.length < 1 || photoId.length > 80) {
      throw new Error("Foto tidak valid.");
    }
    if (typeof surveyId !== "string" || surveyId.length < 1 || surveyId.length > 80) {
      throw new Error("Survey tidak valid.");
    }
    if (typeof bytes !== "string" || bytes.length < 16 || bytes.length > 2_000_000) {
      throw new Error("Foto terlalu besar atau kosong.");
    }
    return { roomId: assertRoom(input?.roomId), surveyId, photoId, data: bytes };
  })
  .handler(async ({ data }) => {
    const sql = await sqlClient();
    await sql`
      insert into survey_photos (id, room_id, survey_id, data)
      values (${data.photoId}, ${data.roomId}, ${data.surveyId}, ${data.data})
      on conflict (room_id, id) do update
        set data = excluded.data,
            survey_id = excluded.survey_id
    `;
    return { ok: true };
  });

export const fetchPhotos = createServerFn({ method: "POST" })
  .validator((input: { roomId: string; ids: string[] }) => {
    const ids = Array.isArray(input?.ids) ? input.ids.filter((id) => typeof id === "string").slice(0, 8) : [];
    return { roomId: assertRoom(input?.roomId), ids };
  })
  .handler(async ({ data }) => {
    if (data.ids.length === 0) return [] as { id: string; data: string }[];
    const sql = await sqlClient();
    const rows: { id: string; data: string }[] = [];
    for (const id of data.ids) {
      const found = await sql<{ id: string; data: string }>`
        select id, data from survey_photos where room_id = ${data.roomId} and id = ${id}
      `;
      if (found[0]) rows.push(found[0]);
    }
    return rows;
  });
