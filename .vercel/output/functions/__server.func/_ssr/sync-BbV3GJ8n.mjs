import { n as TSS_SERVER_FUNCTION, t as createServerFn } from "./ssr.mjs";
import { n as buildSampleSurvey, r as isRoomId } from "./room-BoOyGmcd.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/sync-BbV3GJ8n.js
var createServerRpc = (serverFnMeta, splitImportFn) => {
	const url = "/_serverFn/" + serverFnMeta.id;
	return Object.assign(splitImportFn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
function assertRoom(value) {
	if (typeof value !== "string" || !isRoomId(value)) throw new Error("Tautan ruang survey tidak valid.");
	return value;
}
function num(value) {
	return typeof value === "number" && Number.isFinite(value) ? value : null;
}
function asTrack(value) {
	if (!Array.isArray(value)) return [];
	const points = [];
	for (const item of value.slice(0, 8e3)) {
		if (!item || typeof item !== "object") continue;
		const point = item;
		const lat = num(point.lat);
		const lng = num(point.lng);
		if (lat == null || lng == null || Math.abs(lat) > 90 || Math.abs(lng) > 180) continue;
		points.push({
			lat,
			lng,
			t: num(point.t) ?? Date.now(),
			accuracy: num(point.accuracy) ?? void 0,
			source: point.source === "gps" ? "gps" : "peta"
		});
	}
	return points;
}
function asDamages(value) {
	if (!Array.isArray(value)) return [];
	const damages = [];
	for (const item of value.slice(0, 400)) {
		if (!item || typeof item !== "object") continue;
		const point = item;
		const lat = num(point.lat);
		const lng = num(point.lng);
		if (typeof point.id !== "string" || lat == null || lng == null) continue;
		const jenis = point.jenis === "rusak_kanan" || point.jenis === "sedimen" ? point.jenis : "rusak_kiri";
		const panjang = num(point.panjangM);
		damages.push({
			id: point.id.slice(0, 80),
			lat,
			lng,
			accuracy: num(point.accuracy) ?? void 0,
			source: point.source === "gps" ? "gps" : "peta",
			jenis,
			panjangM: panjang != null && panjang > 0 && panjang <= 1e4 ? Math.round(panjang * 10) / 10 : 1,
			photoId: typeof point.photoId === "string" ? point.photoId.slice(0, 80) : void 0,
			catatan: typeof point.catatan === "string" ? point.catatan.slice(0, 500) : "",
			recordedAt: typeof point.recordedAt === "string" ? point.recordedAt.slice(0, 40) : (/* @__PURE__ */ new Date()).toISOString()
		});
	}
	return damages;
}
function asSurvey(value) {
	if (!value || typeof value !== "object") throw new Error("Data survey tidak valid.");
	const survey = value;
	if (typeof survey.id !== "string" || !survey.id.trim()) throw new Error("Data survey tidak valid.");
	const nama = typeof survey.namaSaluran === "string" ? survey.namaSaluran.trim() : "";
	if (nama.length < 2 || nama.length > 160) throw new Error("Nama saluran tidak valid.");
	return {
		id: survey.id.slice(0, 80),
		namaSaluran: nama,
		contoh: survey.contoh === true,
		status: survey.status === "selesai" ? "selesai" : "berjalan",
		createdAt: typeof survey.createdAt === "string" ? survey.createdAt : (/* @__PURE__ */ new Date()).toISOString(),
		updatedAt: (/* @__PURE__ */ new Date()).toISOString(),
		track: asTrack(survey.track),
		damages: asDamages(survey.damages)
	};
}
async function sqlClient() {
	const { getSql } = await import("./db-CaedeTqY.mjs");
	return getSql();
}
async function bump(sql, roomId) {
	return (await sql`
    update rooms set revision = revision + 1 where id = ${roomId} returning revision
  `)[0]?.revision ?? 0;
}
async function ensureRoom(sql, roomId) {
	if ((await sql`
    insert into rooms (id) values (${roomId}) on conflict (id) do nothing returning id
  `).length === 0) return;
	const sample = buildSampleSurvey();
	await sql`
    insert into surveys (id, room_id, payload)
    values (${sample.id}, ${roomId}, ${JSON.stringify(sample)})
    on conflict (room_id, id) do nothing
  `;
}
function readPayload(payload) {
	try {
		return asSurvey(typeof payload === "string" ? JSON.parse(payload) : payload);
	} catch {
		return null;
	}
}
var pullRoom_createServerFn_handler = createServerRpc({
	id: "11b139c30c2abf094066768dcfcd78884d59f2051e9d7c5fd0c5970c7a790f01",
	name: "pullRoom",
	filename: "src/lib/survey/sync.ts"
}, (opts) => pullRoom.__executeServer(opts));
var pullRoom = createServerFn({ method: "POST" }).validator((input) => ({ roomId: assertRoom(input?.roomId) })).handler(pullRoom_createServerFn_handler, async ({ data }) => {
	const sql = await sqlClient();
	await ensureRoom(sql, data.roomId);
	const rev = await sql`select revision from rooms where id = ${data.roomId}`;
	const surveys = (await sql`
      select id, payload from surveys where room_id = ${data.roomId} order by updated_at desc
    `).map((row) => readPayload(row.payload)).filter((survey) => survey != null);
	return {
		revision: rev[0]?.revision ?? 0,
		surveys
	};
});
var pushSurvey_createServerFn_handler = createServerRpc({
	id: "77308488ad15140b12ae3100aa6d52b5f8dd07de1c8240bcc473daa85e5c6369",
	name: "pushSurvey",
	filename: "src/lib/survey/sync.ts"
}, (opts) => pushSurvey.__executeServer(opts));
var pushSurvey = createServerFn({ method: "POST" }).validator((input) => ({
	roomId: assertRoom(input?.roomId),
	survey: asSurvey(input?.survey)
})).handler(pushSurvey_createServerFn_handler, async ({ data }) => {
	const sql = await sqlClient();
	await ensureRoom(sql, data.roomId);
	const payload = JSON.stringify({
		...data.survey,
		updatedAt: (/* @__PURE__ */ new Date()).toISOString()
	});
	await sql`
      insert into surveys (id, room_id, payload, updated_at)
      values (${data.survey.id}, ${data.roomId}, ${payload}, now())
      on conflict (room_id, id) do update
        set payload = excluded.payload,
            updated_at = now()
    `;
	return {
		revision: await bump(sql, data.roomId),
		updatedAt: (/* @__PURE__ */ new Date()).toISOString()
	};
});
var removeSurveyRemote_createServerFn_handler = createServerRpc({
	id: "d02a9181d4e5dda8c94ec3719843d14e94c12d7c80dad00a6ea9946cf3725dd3",
	name: "removeSurveyRemote",
	filename: "src/lib/survey/sync.ts"
}, (opts) => removeSurveyRemote.__executeServer(opts));
var removeSurveyRemote = createServerFn({ method: "POST" }).validator((input) => {
	const surveyId = input?.surveyId;
	if (typeof surveyId !== "string" || surveyId.length < 1 || surveyId.length > 80) throw new Error("Survey tidak valid.");
	return {
		roomId: assertRoom(input?.roomId),
		surveyId
	};
}).handler(removeSurveyRemote_createServerFn_handler, async ({ data }) => {
	const sql = await sqlClient();
	await sql`delete from survey_photos where room_id = ${data.roomId} and survey_id = ${data.surveyId}`;
	await sql`delete from surveys where room_id = ${data.roomId} and id = ${data.surveyId}`;
	return { revision: await bump(sql, data.roomId) };
});
var putPhotoRemote_createServerFn_handler = createServerRpc({
	id: "2516a3cb11a60706fbafc6fa78303df2b8a86b9505ba57136e32f2490b4fc8fb",
	name: "putPhotoRemote",
	filename: "src/lib/survey/sync.ts"
}, (opts) => putPhotoRemote.__executeServer(opts));
var putPhotoRemote = createServerFn({ method: "POST" }).validator((input) => {
	const photoId = input?.photoId;
	const surveyId = input?.surveyId;
	const bytes = input?.data;
	if (typeof photoId !== "string" || photoId.length < 1 || photoId.length > 80) throw new Error("Foto tidak valid.");
	if (typeof surveyId !== "string" || surveyId.length < 1 || surveyId.length > 80) throw new Error("Survey tidak valid.");
	if (typeof bytes !== "string" || bytes.length < 16 || bytes.length > 2e6) throw new Error("Foto terlalu besar atau kosong.");
	return {
		roomId: assertRoom(input?.roomId),
		surveyId,
		photoId,
		data: bytes
	};
}).handler(putPhotoRemote_createServerFn_handler, async ({ data }) => {
	await (await sqlClient())`
      insert into survey_photos (id, room_id, survey_id, data)
      values (${data.photoId}, ${data.roomId}, ${data.surveyId}, ${data.data})
      on conflict (room_id, id) do update
        set data = excluded.data,
            survey_id = excluded.survey_id
    `;
	return { ok: true };
});
var fetchPhotos_createServerFn_handler = createServerRpc({
	id: "5b9853aa2562a382d0af3d5b94d7cc5d94d36ea0bd483dc69c04967f7edbc91e",
	name: "fetchPhotos",
	filename: "src/lib/survey/sync.ts"
}, (opts) => fetchPhotos.__executeServer(opts));
var fetchPhotos = createServerFn({ method: "POST" }).validator((input) => {
	const ids = Array.isArray(input?.ids) ? input.ids.filter((id) => typeof id === "string").slice(0, 8) : [];
	return {
		roomId: assertRoom(input?.roomId),
		ids
	};
}).handler(fetchPhotos_createServerFn_handler, async ({ data }) => {
	if (data.ids.length === 0) return [];
	const sql = await sqlClient();
	const rows = [];
	for (const id of data.ids) {
		const found = await sql`
        select id, data from survey_photos where room_id = ${data.roomId} and id = ${id}
      `;
		if (found[0]) rows.push(found[0]);
	}
	return rows;
});
//#endregion
export { fetchPhotos_createServerFn_handler, pullRoom_createServerFn_handler, pushSurvey_createServerFn_handler, putPhotoRemote_createServerFn_handler, removeSurveyRemote_createServerFn_handler };
