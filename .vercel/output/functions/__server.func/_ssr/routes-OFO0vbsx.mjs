import { o as __toESM } from "../_runtime.mjs";
import { J as require_react, x as require_jsx_runtime, y as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as Route, c as LocateFixed, d as Copy, f as ChevronLeft, i as Satellite, l as List, o as PenLine, p as Camera, r as Trash2, s as MapPin, t as Undo2, u as Download } from "../_libs/lucide-react.mjs";
import { n as Route$1 } from "./router-Oj0QPW-j.mjs";
import { n as TSS_SERVER_FUNCTION, r as getServerFnById, t as createServerFn } from "./ssr.mjs";
import { i as makeRoomId, r as isRoomId, t as buildSamplePhotos } from "./room-BoOyGmcd.mjs";
import { t as clsx } from "../_libs/clsx.mjs";
import { t as twMerge } from "../_libs/tailwind-merge.mjs";
import { t as create } from "../_libs/zustand.mjs";
import { t as require_lib } from "../_libs/jszip+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-OFO0vbsx.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var import_lib = /* @__PURE__ */ __toESM(require_lib());
function cn(...inputs) {
	return twMerge(clsx(inputs));
}
var styles = {
	primary: "bg-primary text-primary-ink hover:bg-primary/90",
	clay: "bg-clay text-clay-ink hover:bg-clay/90",
	surface: "bg-surface text-ink shadow-card hover:bg-water",
	ghost: "bg-transparent text-ink hover:bg-water",
	danger: "bg-surface text-clay shadow-card hover:bg-clay-soft"
};
function Button({ variant = "primary", className, type = "button", ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type,
		className: cn("inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors duration-150 disabled:pointer-events-none disabled:opacity-45", styles[variant], className),
		...props
	});
}
async function compressImage(file) {
	try {
		const bitmap = await createImageBitmap(file);
		const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
		const width = Math.max(1, Math.round(bitmap.width * scale));
		const height = Math.max(1, Math.round(bitmap.height * scale));
		const canvas = document.createElement("canvas");
		canvas.width = width;
		canvas.height = height;
		const ctx = canvas.getContext("2d");
		if (!ctx) throw new Error("Kanvas tidak tersedia");
		ctx.drawImage(bitmap, 0, 0, width, height);
		bitmap.close();
		const blob = await new Promise((resolve) => canvas.toBlob((result) => resolve(result), "image/jpeg", .74));
		if (!blob) throw new Error("Foto gagal dikecilkan");
		return blob;
	} catch (error) {
		if (file.type === "image/jpeg") return file;
		const message = error instanceof Error ? error.message : "Foto tidak bisa dibaca";
		throw new Error(`${message}. Ambil ulang dalam format JPG.`);
	}
}
function haversine(a, b) {
	const R = 6371e3;
	const φ1 = a.lat * Math.PI / 180;
	const φ2 = b.lat * Math.PI / 180;
	const Δφ = (b.lat - a.lat) * Math.PI / 180;
	const Δλ = (b.lng - a.lng) * Math.PI / 180;
	const s = Math.sin(Δφ / 2) ** 2 + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) ** 2;
	return 2 * R * Math.asin(Math.min(1, Math.sqrt(s)));
}
function pathLength(points) {
	let d = 0;
	for (let i = 1; i < points.length; i++) d += haversine(points[i - 1], points[i]);
	return d;
}
function formatLength(meters) {
	if (!Number.isFinite(meters) || meters < 0) return "0 m";
	if (meters < 1e3) return `${(meters < 10 ? Math.round(meters * 10) / 10 : Math.round(meters)).toLocaleString("id-ID")} m`;
	return `${(meters / 1e3).toLocaleString("id-ID", {
		minimumFractionDigits: 2,
		maximumFractionDigits: 2
	})} km`;
}
function formatCoord(lat, lng) {
	const hemiLat = lat < 0 ? "S" : "U";
	const hemiLng = lng < 0 ? "B" : "T";
	return `${Math.abs(lat).toFixed(6)}° ${hemiLat}, ${Math.abs(lng).toFixed(6)}° ${hemiLng}`;
}
function formatWhen(iso) {
	const d = new Date(iso);
	if (Number.isNaN(d.getTime())) return iso;
	return new Intl.DateTimeFormat("id-ID", {
		dateStyle: "medium",
		timeStyle: "short",
		timeZone: "Asia/Jakarta"
	}).format(d);
}
function dateStamp(d = /* @__PURE__ */ new Date()) {
	return new Intl.DateTimeFormat("en-CA", {
		timeZone: "Asia/Jakarta",
		year: "numeric",
		month: "2-digit",
		day: "2-digit"
	}).format(d);
}
function slug(value) {
	return value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48) || "saluran";
}
function xmlEscape(value) {
	return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}
/** Keep a new GPS fix only when it actually moves the line. */
function acceptGpsFix(last, fix) {
	if (!last) return fix.accuracy == null || fix.accuracy <= 80;
	if (fix.accuracy != null && fix.accuracy > 45 && last) return false;
	const dist = haversine(last, fix);
	if (dist < Math.max(3, (fix.accuracy ?? 8) * .45)) return false;
	const dt = (fix.t - last.t) / 1e3;
	if (dt > 0 && dist / dt > 28) return false;
	return true;
}
var JENIS = [
	{
		id: "rusak_kiri",
		label: "Rusak kiri",
		short: "Kiri",
		hint: "Tebing atau dinding kiri"
	},
	{
		id: "rusak_kanan",
		label: "Rusak kanan",
		short: "Kanan",
		hint: "Tebing atau dinding kanan"
	},
	{
		id: "sedimen",
		label: "Sedimen",
		short: "Sedimen",
		hint: "Endapan di dasar saluran"
	}
];
var JENIS_LABEL = {
	rusak_kiri: "Rusak kiri",
	rusak_kanan: "Rusak kanan",
	sedimen: "Sedimen"
};
var BANJAR = {
	lat: -7.36996,
	lng: 108.53209
};
function coord(lat, lng) {
	return `${lng.toFixed(7)},${lat.toFixed(7)},0`;
}
function photoName(index) {
	return `KR-${String(index + 1).padStart(3, "0")}.jpg`;
}
function damagePhotoName(index) {
	return photoName(index);
}
function styleFor(jenis) {
	if (jenis === "rusak_kiri") return "rusakKiri";
	if (jenis === "rusak_kanan") return "rusakKanan";
	return "sedimen";
}
function buildKml(survey) {
	const panjang = pathLength(survey.track);
	const trackCoords = survey.track.map((p) => coord(p.lat, p.lng)).join(" ");
	const line = survey.track.length >= 2 ? `<Placemark>
        <name>${xmlEscape(survey.namaSaluran)}</name>
        <styleUrl>#trase</styleUrl>
        <description><![CDATA[
          <p><b>Jejak saluran</b></p>
          <p>Panjang: ${panjang.toFixed(1)} m</p>
          <p>Jumlah titik jejak: ${survey.track.length}</p>
          <p>Status: ${survey.status === "selesai" ? "Selesai" : "Berjalan"}</p>
        ]]></description>
        <ExtendedData>
          <Data name="nama_saluran"><value>${xmlEscape(survey.namaSaluran)}</value></Data>
          <Data name="id_survey"><value>${xmlEscape(survey.id)}</value></Data>
          <Data name="panjang_saluran_m"><value>${panjang.toFixed(1)}</value></Data>
          <Data name="jumlah_titik_jejak"><value>${survey.track.length}</value></Data>
          <Data name="status"><value>${survey.status}</value></Data>
        </ExtendedData>
        <LineString>
          <tessellate>1</tessellate>
          <altitudeMode>clampToGround</altitudeMode>
          <coordinates>${trackCoords}</coordinates>
        </LineString>
      </Placemark>` : survey.track.length === 1 ? `<Placemark>
        <name>${xmlEscape(survey.namaSaluran)} — awal</name>
        <Point><coordinates>${coord(survey.track[0].lat, survey.track[0].lng)}</coordinates></Point>
      </Placemark>` : "";
	const points = survey.damages.map((d, i) => {
		const file = d.photoId ? photoName(i) : "";
		const img = file ? `<img src="foto/${file}" alt="Foto ${xmlEscape(JENIS_LABEL[d.jenis])}" width="360"/>` : `<p><i>Tidak ada foto</i></p>`;
		return `<Placemark>
        <name>${i + 1}. ${xmlEscape(JENIS_LABEL[d.jenis])}</name>
        <styleUrl>#${styleFor(d.jenis)}</styleUrl>
        <TimeStamp><when>${xmlEscape(d.recordedAt)}</when></TimeStamp>
        <description><![CDATA[
          ${img}
          <table>
            <tr><td>Saluran</td><td>${xmlEscape(survey.namaSaluran)}</td></tr>
            <tr><td>Jenis kerusakan</td><td>${xmlEscape(JENIS_LABEL[d.jenis])}</td></tr>
            <tr><td>Panjang kerusakan</td><td>${d.panjangM.toFixed(1)} m</td></tr>
            <tr><td>Koordinat</td><td>${d.lat.toFixed(6)}, ${d.lng.toFixed(6)}</td></tr>
            <tr><td>Sumber koordinat</td><td>${d.source === "gps" ? "GPS" : "Ditandai di peta"}</td></tr>
            <tr><td>Akurasi</td><td>${d.accuracy != null ? `${Math.round(d.accuracy)} m` : "-"}</td></tr>
            <tr><td>Waktu</td><td>${xmlEscape(d.recordedAt)}</td></tr>
            <tr><td>Catatan</td><td>${xmlEscape(d.catatan || "-")}</td></tr>
            <tr><td>Foto</td><td>${file || "-"}</td></tr>
          </table>
        ]]></description>
        <ExtendedData>
          <Data name="nama_saluran"><value>${xmlEscape(survey.namaSaluran)}</value></Data>
          <Data name="id_titik"><value>${xmlEscape(d.id)}</value></Data>
          <Data name="jenis_kerusakan"><value>${xmlEscape(JENIS_LABEL[d.jenis])}</value></Data>
          <Data name="kode_jenis"><value>${d.jenis}</value></Data>
          <Data name="panjang_kerusakan_m"><value>${d.panjangM.toFixed(1)}</value></Data>
          <Data name="lintang"><value>${d.lat.toFixed(7)}</value></Data>
          <Data name="bujur"><value>${d.lng.toFixed(7)}</value></Data>
          <Data name="akurasi_m"><value>${d.accuracy != null ? d.accuracy.toFixed(1) : ""}</value></Data>
          <Data name="sumber_koordinat"><value>${d.source}</value></Data>
          <Data name="nama_foto"><value>${xmlEscape(file)}</value></Data>
          <Data name="catatan"><value>${xmlEscape(d.catatan)}</value></Data>
          <Data name="panjang_saluran_m"><value>${panjang.toFixed(1)}</value></Data>
        </ExtendedData>
        <Point><coordinates>${coord(d.lat, d.lng)}</coordinates></Point>
      </Placemark>`;
	}).join("\n");
	return `<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2">
  <Document>
    <name>${xmlEscape(survey.namaSaluran)}</name>
    <description>Survey lapangan Sumber Daya Air Kota Banjar. Koordinat WGS84.</description>
    <Style id="trase">
      <LineStyle><color>ff5c6b0d</color><width>4</width></LineStyle>
    </Style>
    <Style id="rusakKiri">
      <IconStyle><color>ff163a8c</color><scale>1.1</scale>
        <Icon><href>http://maps.google.com/mapfiles/kml/paddle/wht-blank.png</href></Icon>
      </IconStyle>
    </Style>
    <Style id="rusakKanan">
      <IconStyle><color>ff0e4a72</color><scale>1.1</scale>
        <Icon><href>http://maps.google.com/mapfiles/kml/paddle/wht-blank.png</href></Icon>
      </IconStyle>
    </Style>
    <Style id="sedimen">
      <IconStyle><color>ff125a6e</color><scale>1.1</scale>
        <Icon><href>http://maps.google.com/mapfiles/kml/paddle/wht-blank.png</href></Icon>
      </IconStyle>
    </Style>
    <Folder>
      <name>Trase saluran</name>
      ${line}
    </Folder>
    <Folder>
      <name>Titik kerusakan</name>
      ${points}
    </Folder>
  </Document>
</kml>
`;
}
function csvCell(value) {
	const s = String(value);
	if (/[";\n]/.test(s)) return `"${s.replace(/"/g, "\"\"")}"`;
	return s;
}
function buildCsv(survey) {
	const panjang = pathLength(survey.track);
	const header = [
		"nama_saluran",
		"id_titik",
		"waktu",
		"lintang",
		"bujur",
		"sumber_koordinat",
		"akurasi_m",
		"jenis_kerusakan",
		"panjang_kerusakan_m",
		"panjang_saluran_m",
		"nama_foto",
		"catatan"
	];
	const rows = survey.damages.map((d, i) => [
		survey.namaSaluran,
		d.id,
		d.recordedAt,
		d.lat.toFixed(7),
		d.lng.toFixed(7),
		d.source,
		d.accuracy != null ? d.accuracy.toFixed(1) : "",
		JENIS_LABEL[d.jenis],
		d.panjangM.toFixed(1).replace(".", ","),
		panjang.toFixed(1).replace(".", ","),
		d.photoId ? photoName(i) : "",
		d.catatan
	].map(csvCell).join(";"));
	return `\uFEFF${header.join(";")}\n${rows.join("\n")}\n`;
}
function buildReadme(surveys) {
	return `SUMBER DAYA AIR KOTA BANJAR
Hasil survey lapangan saluran

Saluran dalam arsip ini:
${surveys.map((s) => `- ${s.namaSaluran}`).join("\n") || "- (kosong)"}

Isi tiap folder survey:
- doc.kml — jejak saluran (LineString) dan titik kerusakan (Placemark) beserta atribut
- foto/ — foto titik kerusakan. Nama berkas tertaut dari KML (foto/KR-001.jpg, dan seterusnya)
- atribut-kerusakan.csv — tabel atribut. Pemisah kolom: titik koma

Atribut titik kerusakan:
- jenis_kerusakan: Rusak kiri | Rusak kanan | Sedimen
- panjang_kerusakan_m
- lintang, bujur (WGS84 / EPSG:4326)
- sumber_koordinat: gps atau peta
- nama saluran dan panjang jejak saluran

Cara membuka:
1. Ekstrak seluruh isi zip. Jangan membuka KML dari dalam zip tanpa mengekstrak folder foto.
2. Buka doc.kml di Google Earth atau QGIS.
3. Foto tampil pada deskripsi titik jika folder foto tetap sejajar dengan doc.kml.
4. Untuk Google Earth, zip yang berisi doc.kml + folder foto di akar yang sama juga bisa diubah ekstensinya menjadi .kmz.

Aplikasi: Sumber Daya Air Kota Banjar
`;
}
function downloadBlob(blob, filename) {
	const url = URL.createObjectURL(blob);
	const a = document.createElement("a");
	a.href = url;
	a.download = filename;
	document.body.appendChild(a);
	a.click();
	a.remove();
	window.setTimeout(() => URL.revokeObjectURL(url), 4e3);
}
async function exportSurveysZip(surveys, getPhoto) {
	if (surveys.length === 0) throw new Error("Tidak ada survey untuk diekspor.");
	const zip = new import_lib.default();
	const multi = surveys.length > 1;
	for (const survey of surveys) {
		const folder = multi ? zip.folder(slug(survey.namaSaluran)) : zip;
		if (!folder) continue;
		folder.file("doc.kml", buildKml(survey));
		folder.file("atribut-kerusakan.csv", buildCsv(survey));
		const foto = folder.folder("foto");
		if (!foto) continue;
		for (let i = 0; i < survey.damages.length; i++) {
			const damage = survey.damages[i];
			if (!damage.photoId) continue;
			const blob = await getPhoto(damage.photoId);
			if (blob) foto.file(damagePhotoName(i), blob);
		}
	}
	zip.file("keterangan.txt", buildReadme(surveys));
	downloadBlob(await zip.generateAsync({ type: "blob" }), `SDA-KotaBanjar_${surveys.length === 1 ? slug(surveys[0].namaSaluran) : `${surveys.length}-saluran`}_${dateStamp()}.zip`);
}
var createSsrRpc = (functionId) => {
	const url = "/_serverFn/" + functionId;
	const serverFnMeta = { id: functionId };
	const fn = async (...args) => {
		return (await getServerFnById(functionId, { origin: "server" }))(...args);
	};
	return Object.assign(fn, {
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
var pullRoom = createServerFn({ method: "POST" }).validator((input) => ({ roomId: assertRoom(input?.roomId) })).handler(createSsrRpc("11b139c30c2abf094066768dcfcd78884d59f2051e9d7c5fd0c5970c7a790f01"));
var pushSurvey = createServerFn({ method: "POST" }).validator((input) => ({
	roomId: assertRoom(input?.roomId),
	survey: asSurvey(input?.survey)
})).handler(createSsrRpc("77308488ad15140b12ae3100aa6d52b5f8dd07de1c8240bcc473daa85e5c6369"));
var removeSurveyRemote = createServerFn({ method: "POST" }).validator((input) => {
	const surveyId = input?.surveyId;
	if (typeof surveyId !== "string" || surveyId.length < 1 || surveyId.length > 80) throw new Error("Survey tidak valid.");
	return {
		roomId: assertRoom(input?.roomId),
		surveyId
	};
}).handler(createSsrRpc("d02a9181d4e5dda8c94ec3719843d14e94c12d7c80dad00a6ea9946cf3725dd3"));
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
}).handler(createSsrRpc("2516a3cb11a60706fbafc6fa78303df2b8a86b9505ba57136e32f2490b4fc8fb"));
var fetchPhotos = createServerFn({ method: "POST" }).validator((input) => {
	const ids = Array.isArray(input?.ids) ? input.ids.filter((id) => typeof id === "string").slice(0, 8) : [];
	return {
		roomId: assertRoom(input?.roomId),
		ids
	};
}).handler(createSsrRpc("5b9853aa2562a382d0af3d5b94d7cc5d94d36ea0bd483dc69c04967f7edbc91e"));
var memoryPhotos = /* @__PURE__ */ new Map();
var editGen = /* @__PURE__ */ new Map();
var pushChain = /* @__PURE__ */ new Map();
var pushTimers = /* @__PURE__ */ new Map();
var activeRoom = "";
var knownRevision = -1;
var refreshing = false;
function enqueuePush(id, task) {
	const next = (pushChain.get(id) ?? Promise.resolve()).then(task, task);
	pushChain.set(id, next);
	return next;
}
function rememberPhoto(id, blob, urls) {
	if (urls[id]) URL.revokeObjectURL(urls[id]);
	memoryPhotos.set(id, blob);
	urls[id] = URL.createObjectURL(blob);
}
async function blobToBase64(blob) {
	const bytes = new Uint8Array(await blob.arrayBuffer());
	let text = "";
	const size = 32768;
	for (let i = 0; i < bytes.length; i += size) text += String.fromCharCode(...bytes.subarray(i, i + size));
	return btoa(text);
}
function base64ToBlob(data) {
	const binary = atob(data);
	const bytes = new Uint8Array(binary.length);
	for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
	return new Blob([bytes], { type: "image/jpeg" });
}
async function readPhoto(id) {
	const cached = memoryPhotos.get(id);
	if (cached) return cached;
	if (!activeRoom) return void 0;
	const row = (await fetchPhotos({ data: {
		roomId: activeRoom,
		ids: [id]
	} }))[0];
	if (!row) return void 0;
	const blob = base64ToBlob(row.data);
	memoryPhotos.set(id, blob);
	return blob;
}
function isDirty(id) {
	return (editGen.get(id) ?? 0) > 0;
}
function gpsMessage(code) {
	if (code === 1) return "Izin lokasi ditolak. Aktifkan GPS, atau gambar jejak langsung di peta.";
	if (code === 2) return "Sinyal GPS belum ada. Coba di tempat terbuka, atau tandai di peta.";
	if (code === 3) return "GPS terlalu lama merespons. Coba lagi.";
	return "Lokasi tidak tersedia.";
}
var watchId = null;
var bootRoom = "";
var bootOnce = null;
async function publishSurvey(id, gen) {
	const survey = useFieldStore.getState().surveys.find((item) => item.id === id);
	if (!survey || !activeRoom) return;
	try {
		knownRevision = (await pushSurvey({ data: {
			roomId: activeRoom,
			survey
		} })).revision;
		if ((editGen.get(id) ?? 0) === gen) editGen.set(id, 0);
		else {
			await publishSurvey(id, editGen.get(id) ?? gen);
			return;
		}
		const stillDirty = [...editGen.values()].some((value) => value > 0);
		useFieldStore.setState({ sync: stillDirty ? "syncing" : "live" });
	} catch (error) {
		const message = error instanceof Error ? error.message : "Perubahan belum terkirim";
		useFieldStore.setState({
			sync: "offline",
			warning: message
		});
	}
}
function queueSurvey(id) {
	const gen = (editGen.get(id) ?? 0) + 1;
	editGen.set(id, gen);
	const prev = pushTimers.get(id);
	if (prev) window.clearTimeout(prev);
	pushTimers.set(id, window.setTimeout(() => {
		const current = editGen.get(id) ?? gen;
		enqueuePush(id, () => publishSurvey(id, current));
	}, 500));
}
async function hydratePhotos(surveys) {
	if (!activeRoom) return;
	const missing = [...new Set(surveys.flatMap((survey) => survey.damages.map((damage) => damage.photoId).filter((id) => Boolean(id))))].filter((id) => !memoryPhotos.has(id));
	const urls = { ...useFieldStore.getState().photoUrls };
	for (let index = 0; index < missing.length; index += 4) {
		const slice = missing.slice(index, index + 4);
		const rows = await fetchPhotos({ data: {
			roomId: activeRoom,
			ids: slice
		} });
		for (const row of rows) rememberPhoto(row.id, base64ToBlob(row.data), urls);
	}
	const contohMissing = missing.filter((id) => id.startsWith("contoh-foto-") && !memoryPhotos.has(id));
	if (contohMissing.length > 0) {
		const made = await buildSamplePhotos();
		const surveyId = surveys.find((survey) => survey.contoh)?.id ?? "contoh-cikembang";
		for (const photo of made) {
			if (!contohMissing.includes(photo.id)) continue;
			await putPhotoRemote({ data: {
				roomId: activeRoom,
				surveyId,
				photoId: photo.id,
				data: await blobToBase64(photo.blob)
			} });
			rememberPhoto(photo.id, photo.blob, urls);
		}
	}
	useFieldStore.setState({ photoUrls: urls });
}
var useFieldStore = create((set, get) => {
	function patch(id, mutate) {
		const current = get().surveys.find((survey) => survey.id === id);
		if (!current) return;
		const next = {
			...mutate(current),
			updatedAt: (/* @__PURE__ */ new Date()).toISOString()
		};
		set({
			surveys: get().surveys.map((survey) => survey.id === id ? next : survey),
			sync: "syncing"
		});
		queueSurvey(id);
	}
	function appendPoint(point, minMeters) {
		const id = get().activeId;
		if (!id) return;
		const survey = get().surveys.find((item) => item.id === id);
		if (!survey) return;
		const last = survey.track[survey.track.length - 1];
		if (last && haversine(last, point) < minMeters) return;
		patch(id, (item) => ({
			...item,
			track: [...item.track, point]
		}));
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
				set({
					roomId,
					sync: "syncing",
					warning: null
				});
				try {
					const result = await pullRoom({ data: { roomId } });
					knownRevision = result.revision;
					set({
						surveys: result.surveys,
						ready: true,
						sync: "live",
						roomId
					});
					await hydratePhotos(result.surveys);
				} catch (error) {
					set({
						ready: true,
						sync: "offline",
						roomId,
						warning: `${error instanceof Error ? error.message : "Sinkronisasi gagal"}. Perubahan belum bisa dibagikan.`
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
					const next = [];
					const seen = /* @__PURE__ */ new Set();
					for (const survey of local) {
						seen.add(survey.id);
						if (isDirty(survey.id)) next.push(survey);
						else if (remote.has(survey.id)) next.push(remote.get(survey.id));
					}
					for (const survey of result.surveys) if (!seen.has(survey.id)) next.push(survey);
					set({
						surveys: next,
						sync: [...editGen.values()].some((value) => value > 0) ? "syncing" : "live",
						warning: null
					});
					await hydratePhotos(get().surveys);
				} else if (get().sync !== "syncing") set({ sync: "live" });
			} catch (error) {
				set({
					sync: "offline",
					warning: error instanceof Error ? error.message : "Koneksi ruang survey terputus"
				});
			} finally {
				refreshing = false;
			}
		},
		setView: (view) => set({
			view,
			mapTool: view === "survey" ? get().mapTool : "none"
		}),
		setBasemap: (basemap) => set({ basemap }),
		setMapTool: (mapTool) => set({
			mapTool,
			damageDraft: mapTool === "none" ? get().damageDraft : null
		}),
		selectDamage: (selectedDamageId) => set({ selectedDamageId }),
		openSurvey: (id) => set({
			view: "survey",
			activeId: id,
			mapTool: "none",
			damageDraft: null,
			selectedDamageId: null
		}),
		closeSurvey: () => set({
			view: "daftar",
			activeId: null,
			mapTool: "none",
			damageDraft: null
		}),
		createSurvey: async (namaSaluran) => {
			const now = (/* @__PURE__ */ new Date()).toISOString();
			const survey = {
				id: crypto.randomUUID(),
				namaSaluran: namaSaluran.trim(),
				contoh: false,
				status: "berjalan",
				createdAt: now,
				updatedAt: now,
				track: [],
				damages: []
			};
			set({
				surveys: [survey, ...get().surveys],
				view: "survey",
				activeId: survey.id,
				mapTool: "none",
				damageDraft: null
			});
			queueSurvey(survey.id);
		},
		setStatus: (id, status) => patch(id, (survey) => ({
			...survey,
			status
		})),
		removeSurvey: async (id) => {
			const survey = get().surveys.find((item) => item.id === id);
			const timer = pushTimers.get(id);
			if (timer) window.clearTimeout(timer);
			pushTimers.delete(id);
			editGen.delete(id);
			if (activeRoom) knownRevision = (await removeSurveyRemote({ data: {
				roomId: activeRoom,
				surveyId: id
			} })).revision;
			const photoUrls = { ...get().photoUrls };
			if (survey) for (const damage of survey.damages) {
				if (damage.photoId && photoUrls[damage.photoId]) {
					URL.revokeObjectURL(photoUrls[damage.photoId]);
					delete photoUrls[damage.photoId];
				}
				if (damage.photoId) memoryPhotos.delete(damage.photoId);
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
				damageDraft: null
			});
		},
		addManualPoint: (lat, lng) => {
			if (get().mapTool !== "track" || !get().activeId) return;
			appendPoint({
				lat,
				lng,
				t: Date.now(),
				source: "peta"
			}, 1);
		},
		undoPoint: () => {
			const id = get().activeId;
			if (!id) return;
			patch(id, (survey) => ({
				...survey,
				track: survey.track.slice(0, -1)
			}));
		},
		clearTrack: () => {
			const id = get().activeId;
			if (!id) return;
			patch(id, (survey) => ({
				...survey,
				track: []
			}));
		},
		startTracking: () => {
			if (!navigator.geolocation) {
				set({
					gpsError: "Peramban ini tidak menyediakan GPS. Gambar jejak di peta.",
					tracking: false
				});
				return;
			}
			if (watchId != null) navigator.geolocation.clearWatch(watchId);
			set({
				tracking: true,
				gpsError: null,
				mapTool: "none"
			});
			watchId = navigator.geolocation.watchPosition((pos) => {
				const fix = {
					lat: pos.coords.latitude,
					lng: pos.coords.longitude,
					accuracy: pos.coords.accuracy,
					t: pos.timestamp || Date.now()
				};
				set({
					gps: fix,
					gpsError: null
				});
				if (!get().tracking || !get().activeId) return;
				const survey = get().surveys.find((item) => item.id === get().activeId);
				const point = {
					...fix,
					source: "gps"
				};
				if (!acceptGpsFix(survey?.track[survey.track.length - 1], point)) return;
				appendPoint(point, 0);
			}, (error) => {
				set({
					gpsError: gpsMessage(error.code),
					tracking: false
				});
				if (watchId != null) {
					navigator.geolocation.clearWatch(watchId);
					watchId = null;
				}
			}, {
				enableHighAccuracy: true,
				maximumAge: 2e3,
				timeout: 15e3
			});
		},
		stopTracking: () => {
			if (watchId != null && navigator.geolocation) {
				navigator.geolocation.clearWatch(watchId);
				watchId = null;
			}
			set({ tracking: false });
		},
		openDamageAt: (damageDraft) => set({
			damageDraft,
			mapTool: "none"
		}),
		closeDamage: () => set({ damageDraft: null }),
		useGpsForDamage: () => {
			const gps = get().gps;
			if (gps && Date.now() - gps.t < 2e4 && gps) {
				set({
					damageDraft: {
						lat: gps.lat,
						lng: gps.lng,
						accuracy: gps.accuracy,
						source: "gps"
					},
					mapTool: "none"
				});
				return;
			}
			if (!navigator.geolocation) {
				set({
					mapTool: "damage",
					gpsError: "GPS tidak tersedia. Ketuk citra satelit untuk menaruh titik.",
					damageDraft: null
				});
				return;
			}
			navigator.geolocation.getCurrentPosition((pos) => {
				const fix = {
					lat: pos.coords.latitude,
					lng: pos.coords.longitude,
					accuracy: pos.coords.accuracy,
					t: pos.timestamp || Date.now()
				};
				set({
					gps: fix,
					gpsError: null,
					mapTool: "none",
					damageDraft: {
						lat: fix.lat,
						lng: fix.lng,
						accuracy: fix.accuracy,
						source: "gps"
					}
				});
			}, () => {
				set({
					mapTool: "damage",
					damageDraft: null,
					gpsError: "GPS belum terkunci. Ketuk peta untuk menaruh titik kerusakan."
				});
			}, {
				enableHighAccuracy: true,
				timeout: 12e3,
				maximumAge: 5e3
			});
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
				if (activeRoom) await putPhotoRemote({ data: {
					roomId: activeRoom,
					surveyId: id,
					photoId,
					data: await blobToBase64(photoBlob)
				} });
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
			const damage = {
				id: draft.editingId ?? crypto.randomUUID(),
				lat: draft.lat,
				lng: draft.lng,
				accuracy: draft.accuracy,
				source: draft.source,
				jenis,
				panjangM,
				photoId,
				catatan: catatan.trim(),
				recordedAt: draft.editingId ? survey.damages.find((item) => item.id === draft.editingId)?.recordedAt ?? (/* @__PURE__ */ new Date()).toISOString() : (/* @__PURE__ */ new Date()).toISOString()
			};
			patch(id, (item) => ({
				...item,
				damages: draft.editingId ? item.damages.map((point) => point.id === draft.editingId ? damage : point) : [...item.damages, damage]
			}));
			set({
				damageDraft: null,
				selectedDamageId: damage.id
			});
		},
		removeDamage: async (damageId) => {
			const id = get().activeId;
			if (!id) return;
			const damage = get().surveys.find((item) => item.id === id)?.damages.find((item) => item.id === damageId);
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
				damages: item.damages.filter((point) => point.id !== damageId)
			}));
			if (get().selectedDamageId === damageId) set({ selectedDamageId: null });
			if (get().damageDraft?.editingId === damageId) set({ damageDraft: null });
		},
		exportOne: async (id) => {
			const survey = get().surveys.find((item) => item.id === id);
			if (!survey) return;
			set({
				exporting: true,
				warning: null
			});
			try {
				await exportSurveysZip([survey], readPhoto);
			} catch (error) {
				set({ warning: error instanceof Error ? error.message : "Ekspor gagal" });
			} finally {
				set({ exporting: false });
			}
		},
		exportAll: async () => {
			set({
				exporting: true,
				warning: null
			});
			try {
				await exportSurveysZip(get().surveys, readPhoto);
			} catch (error) {
				set({ warning: error instanceof Error ? error.message : "Ekspor gagal" });
			} finally {
				set({ exporting: false });
			}
		}
	};
});
function activeSurvey(state) {
	return state.surveys.find((survey) => survey.id === state.activeId) ?? null;
}
function surveyLength(survey) {
	return pathLength(survey.track);
}
function DamageForm() {
	const draft = useFieldStore((s) => s.damageDraft);
	const survey = useFieldStore(activeSurvey);
	const photoUrls = useFieldStore((s) => s.photoUrls);
	const closeDamage = useFieldStore((s) => s.closeDamage);
	const saveDamage = useFieldStore((s) => s.saveDamage);
	const existing = survey?.damages.find((damage) => damage.id === draft?.editingId);
	const [jenis, setJenis] = (0, import_react.useState)(existing?.jenis ?? "rusak_kiri");
	const [panjang, setPanjang] = (0, import_react.useState)(existing ? String(existing.panjangM).replace(".", ",") : "");
	const [catatan, setCatatan] = (0, import_react.useState)(existing?.catatan ?? "");
	const [blob, setBlob] = (0, import_react.useState)(null);
	const [preview, setPreview] = (0, import_react.useState)(existing?.photoId ? photoUrls[existing.photoId] ?? null : null);
	const [error, setError] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		return () => {
			if (preview && preview.startsWith("blob:") && blob) URL.revokeObjectURL(preview);
		};
	}, [preview, blob]);
	if (!draft) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "flex flex-col gap-4 px-4 py-4",
		onSubmit: (event) => {
			event.preventDefault();
			const meters = Number(panjang.replace(",", ".").trim());
			if (!Number.isFinite(meters) || meters <= 0 || meters > 1e4) {
				setError("Isi panjang kerusakan dalam meter, lebih dari 0.");
				return;
			}
			setBusy(true);
			setError(null);
			saveDamage({
				jenis,
				panjangM: Math.round(meters * 10) / 10,
				catatan,
				photoBlob: blob
			}).catch((reason) => {
				setError(reason instanceof Error ? reason.message : "Titik gagal disimpan");
				setBusy(false);
			});
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-2xl",
					children: existing ? "Ubah titik kerusakan" : "Titik kerusakan"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted tabular-nums",
					children: formatCoord(draft.lat, draft.lng)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: draft.source === "gps" ? `Koordinat GPS${draft.accuracy != null ? ` · akurasi ${Math.round(draft.accuracy)} m` : ""}` : "Koordinat dari ketukan pada citra satelit"
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
				className: "flex flex-col gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
					className: "text-sm font-semibold",
					children: "Jenis kerusakan"
				}), JENIS.map((item) => {
					const on = jenis === item.id;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: `flex min-h-12 cursor-pointer items-center justify-between rounded-xl px-3 ${on ? "bg-clay text-clay-ink" : "bg-surface text-ink shadow-card"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block font-semibold",
							children: item.label
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `block text-xs ${on ? "text-clay-ink" : "text-muted"}`,
							children: item.hint
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "radio",
							name: "jenis",
							className: "size-5 accent-current",
							checked: on,
							onChange: () => setJenis(item.id)
						})]
					}, item.id);
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex flex-col gap-1 text-sm font-semibold",
				children: ["Panjang kerusakan (meter)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					inputMode: "decimal",
					value: panjang,
					onChange: (event) => setPanjang(event.target.value),
					placeholder: "mis. 12,5",
					className: "min-h-12 rounded-xl border border-line bg-paper px-3 text-base font-medium tabular-nums"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-4 gap-2",
				children: [
					5,
					10,
					25,
					50
				].map((value) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => setPanjang(String(value)),
					className: "min-h-11 rounded-xl bg-water text-sm font-semibold text-ink",
					children: [value, " m"]
				}, value))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-sm font-semibold",
						children: "Foto lapangan"
					}),
					preview && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: preview,
						alt: "Pratinjau foto kerusakan",
						className: "thumb max-h-56 w-full rounded-xl object-cover"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl bg-surface px-3 font-semibold shadow-card",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "size-5" }),
							preview ? "Ambil ulang foto" : "Ambil foto",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "file",
								accept: "image/*",
								capture: "environment",
								className: "sr-only",
								onChange: (event) => {
									const file = event.target.files?.[0];
									event.target.value = "";
									if (!file) return;
									compressImage(file).then((next) => {
										if (preview && blob) URL.revokeObjectURL(preview);
										setBlob(next);
										setPreview(URL.createObjectURL(next));
										setError(null);
									}).catch((reason) => {
										setError(reason instanceof Error ? reason.message : "Foto gagal dibaca");
									});
								}
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex flex-col gap-1 text-sm font-semibold",
				children: ["Catatan", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
					value: catatan,
					onChange: (event) => setCatatan(event.target.value),
					rows: 3,
					placeholder: "Kondisi yang terlihat di lapangan",
					className: "rounded-xl border border-line bg-paper px-3 py-2 text-base font-medium"
				})]
			}),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm font-medium text-clay",
				children: error
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 gap-2 pb-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "surface",
					onClick: closeDamage,
					disabled: busy,
					children: "Batal"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "submit",
					variant: "clay",
					disabled: busy,
					children: busy ? "Menyimpan…" : "Simpan titik"
				})]
			})
		]
	});
}
var TILES = {
	satelit: {
		url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
		attr: "Citra © Esri"
	},
	hibrid: {
		url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
		attr: "Citra © Esri",
		extra: {
			url: "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",
			attr: "Label © Esri"
		}
	},
	jalan: {
		url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
		attr: "© OpenStreetMap"
	}
};
function SatelliteMap() {
	const hostRef = (0, import_react.useRef)(null);
	const mapRef = (0, import_react.useRef)(null);
	const groupRef = (0, import_react.useRef)(null);
	const leafletRef = (0, import_react.useRef)(null);
	const tilesRef = (0, import_react.useRef)([]);
	const followRef = (0, import_react.useRef)(true);
	const [mapEpoch, setMapEpoch] = (0, import_react.useState)(0);
	const basemap = useFieldStore((s) => s.basemap);
	const setBasemap = useFieldStore((s) => s.setBasemap);
	const mapTool = useFieldStore((s) => s.mapTool);
	const tracking = useFieldStore((s) => s.tracking);
	const view = useFieldStore((s) => s.view);
	const activeId = useFieldStore((s) => s.activeId);
	const surveys = useFieldStore((s) => s.surveys);
	const gps = useFieldStore((s) => s.gps);
	const selectedDamageId = useFieldStore((s) => s.selectedDamageId);
	const fitKey = `${view}:${activeId ?? "all"}`;
	(0, import_react.useEffect)(() => {
		const host = hostRef.current;
		if (!host) return;
		let cancelled = false;
		let map = null;
		(async () => {
			const leaflet = await import("../_libs/leaflet.mjs").then((n) => /* @__PURE__ */ __toESM(n.t()));
			await Promise.resolve({});
			if (cancelled) return;
			const L = leaflet;
			leafletRef.current = L;
			map = L.map(host, {
				zoomControl: false,
				attributionControl: true,
				minZoom: 4,
				maxZoom: 20
			}).setView([BANJAR.lat, BANJAR.lng], 14);
			mapRef.current = map;
			groupRef.current = L.featureGroup().addTo(map);
			map.on("dragstart", () => {
				followRef.current = false;
			});
			map.on("click", (event) => {
				const state = useFieldStore.getState();
				if (state.view !== "survey" || !state.activeId) return;
				if (state.mapTool === "track") state.addManualPoint(event.latlng.lat, event.latlng.lng);
				if (state.mapTool === "damage") state.openDamageAt({
					lat: event.latlng.lat,
					lng: event.latlng.lng,
					source: "peta"
				});
			});
			if (!cancelled) setMapEpoch((value) => value + 1);
			requestAnimationFrame(() => map?.invalidateSize());
		})();
		const observer = new ResizeObserver(() => mapRef.current?.invalidateSize());
		observer.observe(host);
		return () => {
			cancelled = true;
			observer.disconnect();
			map?.remove();
			mapRef.current = null;
			groupRef.current = null;
		};
	}, []);
	(0, import_react.useEffect)(() => {
		const map = mapRef.current;
		const group = groupRef.current;
		const L = leafletRef.current;
		if (!map || !group || !L || mapEpoch === 0) return;
		for (const tile of tilesRef.current) tile.remove();
		const spec = TILES[basemap];
		const tiles = [L.tileLayer(spec.url, {
			attribution: spec.attr,
			maxZoom: 20,
			maxNativeZoom: basemap === "jalan" ? 19 : 18
		}).addTo(map)];
		if (spec.extra) tiles.push(L.tileLayer(spec.extra.url, {
			attribution: spec.extra.attr,
			maxZoom: 20,
			maxNativeZoom: 18
		}).addTo(map));
		tilesRef.current = tiles;
		group.bringToFront();
	}, [basemap, mapEpoch]);
	(0, import_react.useEffect)(() => {
		const map = mapRef.current;
		const group = groupRef.current;
		const L = leafletRef.current;
		if (!map || !group || !L || mapEpoch === 0) return;
		group.clearLayers();
		const primary = getComputedStyle(document.documentElement).getPropertyValue("--color-primary").trim() || "#0d6b5c";
		const focusSurvey = view === "survey" ? surveys.find((survey) => survey.id === activeId) : null;
		const shown = focusSurvey ? [focusSurvey] : surveys;
		for (const survey of shown) {
			const active = survey.id === activeId;
			if (survey.track.length >= 2) L.polyline(survey.track.map((point) => [point.lat, point.lng]), {
				color: primary,
				weight: active || !focusSurvey ? 4 : 3,
				opacity: .95
			}).addTo(group);
			if (survey.track.length > 0 && survey.track.length <= 120) for (const point of survey.track) L.circleMarker([point.lat, point.lng], {
				radius: 3.5,
				color: primary,
				weight: 1,
				fillColor: primary,
				fillOpacity: 1
			}).addTo(group);
			if (survey.track.length >= 1) {
				const start = survey.track[0];
				const end = survey.track[survey.track.length - 1];
				const caps = survey.track.length > 1 ? [{
					point: start,
					label: "A"
				}, {
					point: end,
					label: "B"
				}] : [{
					point: start,
					label: "A"
				}];
				for (const cap of caps) L.marker([cap.point.lat, cap.point.lng], {
					interactive: false,
					keyboard: false,
					icon: L.divIcon({
						className: "sda-end",
						html: cap.label,
						iconSize: [18, 18],
						iconAnchor: [9, 9]
					})
				}).addTo(group);
			}
			survey.damages.forEach((damage, index) => {
				const selected = damage.id === selectedDamageId;
				const marker = L.marker([damage.lat, damage.lng], {
					icon: L.divIcon({
						className: selected ? "sda-pin is-on" : "sda-pin",
						html: String(index + 1),
						iconSize: [32, 32],
						iconAnchor: [16, 16],
						popupAnchor: [0, -18]
					}),
					zIndexOffset: selected ? 500 : 0
				});
				marker.bindPopup(`<strong>${index + 1}. ${xmlEscape(JENIS_LABEL[damage.jenis])}</strong><br/>${damage.panjangM.toLocaleString("id-ID")} m<br/>${xmlEscape(survey.namaSaluran)}`);
				marker.on("click", (event) => {
					if (event.originalEvent) L.DomEvent.stopPropagation(event.originalEvent);
					const state = useFieldStore.getState();
					state.selectDamage(damage.id);
					if (state.view !== "survey" || state.activeId !== survey.id) state.openSurvey(survey.id);
				});
				marker.addTo(group);
			});
		}
		if (gps) L.marker([gps.lat, gps.lng], {
			interactive: false,
			keyboard: false,
			icon: L.divIcon({
				className: "sda-gps",
				iconSize: [18, 18],
				iconAnchor: [9, 9]
			})
		}).addTo(group);
		if (tracking && gps && followRef.current) map.panTo([gps.lat, gps.lng], { animate: true });
		group.bringToFront();
	}, [
		surveys,
		gps,
		selectedDamageId,
		view,
		activeId,
		tracking,
		mapEpoch
	]);
	(0, import_react.useEffect)(() => {
		const map = mapRef.current;
		const L = leafletRef.current;
		if (!map || !L || mapEpoch === 0) return;
		const focus = view === "survey" ? surveys.find((survey) => survey.id === activeId) : null;
		const points = (focus ? [focus] : surveys).flatMap((survey) => [...survey.track.map((point) => L.latLng(point.lat, point.lng)), ...survey.damages.map((point) => L.latLng(point.lat, point.lng))]);
		if (points.length === 0) {
			map.setView([BANJAR.lat, BANJAR.lng], 14);
			return;
		}
		if (points.length === 1) {
			map.setView(points[0], 17);
			return;
		}
		map.fitBounds(L.latLngBounds(points), {
			padding: [36, 36],
			maxZoom: 17
		});
	}, [fitKey, mapEpoch]);
	(0, import_react.useEffect)(() => {
		if (tracking) followRef.current = true;
	}, [tracking]);
	(0, import_react.useEffect)(() => {
		const host = hostRef.current;
		if (!host) return;
		host.classList.toggle("is-drawing", mapTool === "track" || mapTool === "damage");
	}, [mapTool]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative h-full min-h-0",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				ref: hostRef,
				className: "absolute inset-0"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "absolute top-3 left-3 z-20 flex overflow-hidden rounded-xl shadow-lift",
				children: [
					["satelit", "Satelit"],
					["hibrid", "Label"],
					["jalan", "Jalan"]
				].map(([id, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setBasemap(id),
					className: cn("min-h-11 px-3 text-sm font-semibold", basemap === id ? "bg-primary text-primary-ink" : "bg-surface text-ink"),
					children: label
				}, id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "absolute top-3 right-3 z-20 flex flex-col gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapButton, {
						label: "Perbesar",
						onClick: () => mapRef.current?.zoomIn(),
						children: "+"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapButton, {
						label: "Perkecil",
						onClick: () => mapRef.current?.zoomOut(),
						children: "−"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapButton, {
						label: "Pusatkan ke Kota Banjar",
						onClick: () => {
							followRef.current = false;
							mapRef.current?.setView([BANJAR.lat, BANJAR.lng], 14);
						},
						children: "⌂"
					})
				]
			}),
			mapTool !== "none" && view === "survey" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "absolute right-3 bottom-3 left-3 z-20 rounded-xl bg-ink/92 px-3 py-2 text-center text-sm font-semibold text-primary-ink",
				children: mapTool === "track" ? "Ketuk citra untuk menambah titik jejak saluran." : "Ketuk citra untuk menaruh titik kerusakan."
			})
		]
	});
}
function MapButton({ children, label, onClick }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		"aria-label": label,
		onClick,
		className: "grid size-11 place-items-center rounded-xl bg-surface text-lg font-semibold text-ink shadow-lift",
		children
	});
}
function SurveyDetail() {
	const survey = useFieldStore(activeSurvey);
	const tracking = useFieldStore((s) => s.tracking);
	const gps = useFieldStore((s) => s.gps);
	const gpsError = useFieldStore((s) => s.gpsError);
	const mapTool = useFieldStore((s) => s.mapTool);
	const photoUrls = useFieldStore((s) => s.photoUrls);
	const exporting = useFieldStore((s) => s.exporting);
	const selectedDamageId = useFieldStore((s) => s.selectedDamageId);
	const startTracking = useFieldStore((s) => s.startTracking);
	const stopTracking = useFieldStore((s) => s.stopTracking);
	const setMapTool = useFieldStore((s) => s.setMapTool);
	const undoPoint = useFieldStore((s) => s.undoPoint);
	const clearTrack = useFieldStore((s) => s.clearTrack);
	const useGpsForDamage = useFieldStore((s) => s.useGpsForDamage);
	const openDamageAt = useFieldStore((s) => s.openDamageAt);
	const selectDamage = useFieldStore((s) => s.selectDamage);
	const removeDamage = useFieldStore((s) => s.removeDamage);
	const setStatus = useFieldStore((s) => s.setStatus);
	const removeSurvey = useFieldStore((s) => s.removeSurvey);
	const exportOne = useFieldStore((s) => s.exportOne);
	const [confirmClear, setConfirmClear] = (0, import_react.useState)(false);
	const [confirmDelete, setConfirmDelete] = (0, import_react.useState)(false);
	if (!survey) return null;
	const length = surveyLength(survey);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-4 px-4 py-4",
		children: [
			survey.contoh && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rounded-xl bg-clay-soft px-3 py-2 text-sm font-medium text-clay",
				children: "Data contoh di sekitar Kota Banjar. Hapus sebelum dipakai untuk survey resmi."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl bg-surface p-4 shadow-card",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-semibold tracking-wide text-primary",
						children: "Panjang jejak saluran"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 font-display text-4xl text-ink tabular-nums",
						children: formatLength(length)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 text-sm text-muted",
						children: [survey.track.length, " titik jejak"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 text-sm",
						children: tracking ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "font-semibold text-primary",
							children: ["GPS merekam", gps?.accuracy != null ? ` · akurasi ${Math.round(gps.accuracy)} m` : ""]
						}) : gps ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-muted",
							children: [
								"GPS ",
								formatCoord(gps.lat, gps.lng),
								gps.accuracy != null ? ` · ±${Math.round(gps.accuracy)} m` : ""
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-muted",
							children: "GPS belum aktif. Bisa menggambar jejak di citra satelit."
						})
					}),
					gpsError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm font-medium text-clay",
						children: gpsError
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 flex flex-col gap-2",
						children: [
							tracking ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "surface",
								onClick: stopTracking,
								children: "Jeda jejak GPS"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								onClick: startTracking,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LocateFixed, { className: "size-4" }), "Mulai jejak GPS"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								variant: mapTool === "track" ? "primary" : "surface",
								onClick: () => setMapTool(mapTool === "track" ? "none" : "track"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PenLine, { className: "size-4" }), mapTool === "track" ? "Selesai menggambar" : "Gambar jejak di peta"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-2 gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									variant: "ghost",
									disabled: survey.track.length === 0,
									onClick: undoPoint,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Undo2, { className: "size-4" }), "Urungkan"]
								}), confirmClear ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "danger",
									onClick: () => {
										clearTrack();
										setConfirmClear(false);
									},
									children: "Hapus jejak"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "ghost",
									disabled: survey.track.length === 0,
									onClick: () => setConfirmClear(true),
									children: "Hapus jejak"
								})]
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "flex flex-col gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-end justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-xl",
							children: "Titik kerusakan"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-muted tabular-nums",
							children: [survey.damages.length, " titik"]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "clay",
						onClick: useGpsForDamage,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "size-4" }), "Titik kerusakan di GPS"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: mapTool === "damage" ? "clay" : "surface",
						onClick: () => setMapTool(mapTool === "damage" ? "none" : "damage"),
						children: "Tandai kerusakan di peta"
					}),
					survey.damages.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "rounded-xl bg-water px-3 py-4 text-sm",
						children: "Belum ada titik. Setiap titik menyimpan koordinat, foto, jenis kerusakan, dan panjang kerusakan."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "flex flex-col gap-2",
						children: survey.damages.map((damage, index) => {
							const photo = damage.photoId ? photoUrls[damage.photoId] : void 0;
							const selected = selectedDamageId === damage.id;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: `rounded-2xl bg-surface p-3 shadow-card ${selected ? "ring-2 ring-primary" : ""}`,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										className: "flex w-full gap-3 text-left",
										onClick: () => selectDamage(damage.id),
										children: [photo ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src: photo,
											alt: `Foto ${JENIS_LABEL[damage.jenis]}`,
											className: "thumb size-16 shrink-0 rounded-lg object-cover"
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "grid size-16 shrink-0 place-items-center rounded-lg bg-clay-soft text-clay",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "size-5" })
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "min-w-0",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "block font-semibold",
													children: [
														index + 1,
														". ",
														JENIS_LABEL[damage.jenis]
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "block text-sm text-muted tabular-nums",
													children: [
														"Panjang ",
														damage.panjangM.toLocaleString("id-ID"),
														" m ·",
														" ",
														damage.source === "gps" ? "GPS" : "peta"
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "block truncate text-xs text-muted",
													children: formatCoord(damage.lat, damage.lng)
												})
											]
										})]
									}),
									damage.catatan && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-2 text-sm text-muted",
										children: damage.catatan
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-3 grid grid-cols-2 gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											variant: "surface",
											onClick: () => openDamageAt({
												lat: damage.lat,
												lng: damage.lng,
												accuracy: damage.accuracy,
												source: damage.source,
												editingId: damage.id
											}),
											children: "Ubah"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											variant: "danger",
											onClick: () => void removeDamage(damage.id),
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "size-4" }), "Hapus"]
										})]
									})
								]
							}, damage.id);
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "flex flex-col gap-2 pb-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "surface",
						disabled: exporting,
						onClick: () => void exportOne(survey.id),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "size-4" }), exporting ? "Menyiapkan ZIP…" : "Ekspor ZIP (KML + foto)"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "ghost",
						onClick: () => setStatus(survey.id, survey.status === "selesai" ? "berjalan" : "selesai"),
						children: survey.status === "selesai" ? "Buka kembali survey" : "Tandai survey selesai"
					}),
					confirmDelete ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "ghost",
							onClick: () => setConfirmDelete(false),
							children: "Batal"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "danger",
							onClick: () => void removeSurvey(survey.id),
							children: "Ya, hapus"
						})]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "danger",
						onClick: () => setConfirmDelete(true),
						children: "Hapus survey ini"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-muted",
						children: ["Diperbarui ", formatWhen(survey.updatedAt)]
					})
				]
			})
		]
	});
}
function SurveyList() {
	const surveys = useFieldStore((s) => s.surveys);
	const createSurvey = useFieldStore((s) => s.createSurvey);
	const openSurvey = useFieldStore((s) => s.openSurvey);
	const exportOne = useFieldStore((s) => s.exportOne);
	const exportAll = useFieldStore((s) => s.exportAll);
	const exporting = useFieldStore((s) => s.exporting);
	const [nama, setNama] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)(null);
	const totalLength = surveys.reduce((sum, survey) => sum + surveyLength(survey), 0);
	const totalDamage = surveys.reduce((sum, survey) => sum + survey.damages.length, 0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-4 px-4 py-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShareRoom, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl bg-surface p-4 shadow-card",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-xl text-ink",
						children: "Survey saluran baru"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted",
						children: "Jejak, foto, dan titik kerusakan masuk ke ruang yang sama. Perangkat lain dengan tautan ini melihatnya langsung."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "mt-3 flex flex-col gap-3",
						onSubmit: (event) => {
							event.preventDefault();
							const trimmed = nama.trim();
							if (trimmed.length < 2) {
								setError("Isi nama saluran, minimal 2 huruf.");
								return;
							}
							setError(null);
							createSurvey(trimmed);
							setNama("");
						},
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex flex-col gap-1 text-sm font-semibold",
								children: ["Nama saluran", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: nama,
									onChange: (event) => setNama(event.target.value),
									placeholder: "mis. Sekunder Cikembang",
									autoComplete: "off",
									className: "min-h-12 rounded-xl border border-line bg-paper px-3 text-base font-medium text-ink"
								})]
							}),
							error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-medium text-clay",
								children: error
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "submit",
								children: "Mulai survey"
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-3 gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Saluran",
						value: String(surveys.length)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Total jejak",
						value: formatLength(totalLength)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Kerusakan",
						value: String(totalDamage)
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-lg",
					children: "Arsip lapangan"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "surface",
					className: "px-3",
					disabled: exporting || surveys.length === 0,
					onClick: () => void exportAll(),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "size-4" }), exporting ? "Menyiapkan…" : "Ekspor semua"]
				})]
			}),
			surveys.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rounded-2xl bg-water px-4 py-6 text-sm text-ink",
				children: "Belum ada survey. Mulai dari nama saluran di atas. Koordinat bisa dari GPS atau ketukan pada citra satelit."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "flex flex-col gap-2",
				children: surveys.map((survey) => {
					const photos = survey.damages.filter((damage) => damage.photoId).length;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
						className: "rounded-2xl bg-surface p-2 shadow-card",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => openSurvey(survey.id),
							className: "flex w-full flex-col gap-2 rounded-xl p-2 text-left hover:bg-water",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "font-display text-lg leading-tight",
										children: survey.namaSaluran
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "shrink-0 rounded-full bg-water px-2 py-1 text-xs font-semibold text-primary",
										children: survey.status === "selesai" ? "Selesai" : "Berjalan"
									})]
								}),
								survey.contoh && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-semibold tracking-wide text-clay",
									children: "CONTOH — hapus sebelum survey resmi"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "flex flex-wrap gap-x-3 gap-y-1 text-sm text-muted",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "inline-flex items-center gap-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Route, { className: "size-4" }), formatLength(surveyLength(survey))]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "inline-flex items-center gap-1",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "size-4" }),
												survey.damages.length,
												" titik"
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "inline-flex items-center gap-1",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "size-4" }),
												photos,
												" foto"
											]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted",
									children: formatWhen(survey.updatedAt)
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "px-2 pb-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								variant: "surface",
								className: "w-full",
								disabled: exporting,
								onClick: () => void exportOne(survey.id),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "size-4" }), "Ekspor ZIP"]
							})
						})]
					}) }, survey.id);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Di Android, buka menu Chrome lalu pilih Tambahkan ke layar utama supaya survey bisa dibuka seperti aplikasi, lengkap dengan GPS dan kamera."
			})
		]
	});
}
function ShareRoom() {
	const roomId = useFieldStore((s) => s.roomId);
	const sync = useFieldStore((s) => s.sync);
	const [link, setLink] = (0, import_react.useState)("");
	const [copied, setCopied] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!roomId) return;
		const url = new URL(window.location.href);
		url.searchParams.set("ruang", roomId);
		setLink(url.toString());
	}, [roomId]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl bg-primary px-4 py-4 text-primary-ink shadow-card",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-semibold tracking-wide",
				children: "Ruang survey bersama"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 font-display text-2xl tracking-wide tabular-nums",
				children: roomId
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm",
				children: sync === "live" ? "Tersambung. Peta dan daftar di tautan ini berubah sendiri tiap ada jejak atau titik baru." : sync === "offline" ? "Tautan belum tersambung. Coba buka lagi saat jaringan ada." : "Menyambungkan ruang survey…"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "mt-3 block text-xs font-semibold",
				children: ["Tautan untuk dibagikan", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					readOnly: true,
					value: link,
					onFocus: (event) => event.currentTarget.select(),
					className: "mt-1 min-h-11 w-full rounded-xl bg-surface px-3 text-sm text-ink"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				variant: "surface",
				className: "mt-3 w-full",
				onClick: () => {
					if (!link) return;
					navigator.clipboard.writeText(link).then(() => {
						setCopied(true);
						window.setTimeout(() => setCopied(false), 2e3);
					}, () => setCopied(false));
				},
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "size-4" }), copied ? "Tautan disalin" : "Salin tautan"]
			})
		]
	});
}
function Stat({ label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-xl bg-surface px-2 py-3 text-center shadow-card",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs font-semibold text-muted",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1 text-sm font-semibold text-ink tabular-nums",
			children: value
		})]
	});
}
function useDesktop() {
	const [desktop, setDesktop] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		const media = window.matchMedia("(min-width: 1024px)");
		const apply = () => setDesktop(media.matches);
		apply();
		media.addEventListener("change", apply);
		return () => media.removeEventListener("change", apply);
	}, []);
	return desktop;
}
function FieldApp({ roomId }) {
	const ready = useFieldStore((s) => s.ready);
	const boot = useFieldStore((s) => s.boot);
	const desktop = useDesktop();
	(0, import_react.useEffect)(() => {
		boot(roomId);
	}, [boot, roomId]);
	(0, import_react.useEffect)(() => {
		const timer = window.setInterval(() => {
			useFieldStore.getState().refresh();
		}, 2e3);
		return () => window.clearInterval(timer);
	}, [roomId]);
	if (!ready) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "grid h-dvh place-items-center bg-paper px-6 text-center text-ink",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mark, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-4 font-display text-3xl",
				children: "Sumber Daya Air"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-lg text-muted",
				children: "Kota Banjar"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm text-muted",
				children: "Menyiapkan arsip lapangan…"
			})
		] })
	});
	if (desktop) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "flex h-dvh bg-paper text-ink",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "flex w-96 shrink-0 flex-col border-r border-line",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Header, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "min-h-0 flex-1 overflow-y-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Side, {})
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
			className: "relative min-w-0 flex-1",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SatelliteMap, {})
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MobileShell, {});
}
function MobileShell() {
	const view = useFieldStore((s) => s.view);
	const draft = useFieldStore((s) => s.damageDraft);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "flex h-dvh flex-col bg-paper text-ink",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Header, {}),
			view === "survey" && !draft && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "relative h-80 shrink-0 border-b border-line",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SatelliteMap, {})
			}),
			view === "peta" && !draft && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "relative min-h-0 flex-1",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SatelliteMap, {})
			}),
			!((view === "peta" || view === "survey") && !draft) || view === "survey" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: cn("min-h-0 flex-1 overflow-y-auto", view === "peta" && "hidden"),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Side, {})
			}) : null,
			(view === "daftar" || view === "peta") && !draft && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BottomNav, {})
		]
	});
}
function Side() {
	const view = useFieldStore((s) => s.view);
	const draft = useFieldStore((s) => s.damageDraft);
	const activeId = useFieldStore((s) => s.activeId);
	if (draft && activeId) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DamageForm, {});
	if (view === "survey" && activeId) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SurveyDetail, {});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Notice, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SurveyList, {})] });
}
function Notice() {
	const warning = useFieldStore((s) => s.warning);
	if (!warning) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "mx-4 mt-4 rounded-xl bg-clay-soft px-3 py-2 text-sm text-clay",
		children: warning
	});
}
function Header() {
	const view = useFieldStore((s) => s.view);
	const survey = useFieldStore(activeSurvey);
	const closeSurvey = useFieldStore((s) => s.closeSurvey);
	const setView = useFieldStore((s) => s.setView);
	const draft = useFieldStore((s) => s.damageDraft);
	const closeDamage = useFieldStore((s) => s.closeDamage);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
		className: "flex items-center gap-3 border-b border-line bg-surface px-3 py-3",
		children: [
			view === "survey" || view === "peta" || !!draft ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				"aria-label": "Kembali",
				className: "grid size-11 shrink-0 place-items-center rounded-xl hover:bg-water",
				onClick: () => {
					if (draft) closeDamage();
					else if (view === "survey") closeSurvey();
					else setView("daftar");
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "size-6" })
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mark, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0 flex-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-semibold tracking-wide text-primary",
					children: "Sumber Daya Air"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "truncate font-display text-lg leading-tight",
					children: view === "survey" && survey ? survey.namaSaluran : "Kota Banjar"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SyncPill, {})
		]
	});
}
function BottomNav() {
	const view = useFieldStore((s) => s.view);
	const setView = useFieldStore((s) => s.setView);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
		className: "safe-bottom grid grid-cols-2 border-t border-line bg-surface",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NavButton, {
			active: view === "daftar",
			label: "Saluran",
			onClick: () => setView("daftar"),
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(List, { className: "size-5" })
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NavButton, {
			active: view === "peta",
			label: "Citra satelit",
			onClick: () => setView("peta"),
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Satellite, { className: "size-5" })
		})]
	});
}
function NavButton({ active, label, onClick, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		onClick,
		className: cn("flex min-h-14 flex-col items-center justify-center gap-1 text-xs font-semibold", active ? "text-primary" : "text-muted"),
		children: [children, label]
	});
}
function SyncPill() {
	const sync = useFieldStore((s) => s.sync);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: cn("ml-auto inline-flex min-h-8 shrink-0 items-center gap-2 rounded-full px-3 text-xs font-semibold", sync === "offline" ? "bg-clay-soft text-clay" : "bg-water text-primary"),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: cn("size-2 rounded-full", sync === "live" ? "bg-primary" : sync === "offline" ? "bg-clay" : "bg-muted"),
			"aria-hidden": "true"
		}), {
			idle: "Menghubungi",
			syncing: "Mengirim",
			live: "Langsung",
			offline: "Terputus"
		}[sync]]
	});
}
function Mark() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "grid size-11 shrink-0 place-items-center rounded-xl bg-primary text-primary-ink",
		"aria-hidden": "true",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 32 32",
			className: "size-7",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M5 21c3.2-6 5.2-6.4 8.2-.4 2.2 4.4 4.2 4.6 6.4.2 2-4 4.2-5.2 7.4-.6",
				fill: "none",
				stroke: "currentColor",
				strokeWidth: "2.2",
				strokeLinecap: "round"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "16",
				cy: "10",
				r: "2.3",
				fill: "currentColor"
			})]
		})
	});
}
function Home() {
	const { ruang } = Route$1.useSearch();
	const navigate = useNavigate();
	(0, import_react.useEffect)(() => {
		if (ruang) return;
		navigate({
			to: "/",
			search: { ruang: makeRoomId() },
			replace: true
		});
	}, [ruang, navigate]);
	if (!ruang) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "grid h-dvh place-items-center bg-paper px-6 text-center text-ink",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-display text-3xl",
				children: "Sumber Daya Air"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-lg text-muted",
				children: "Kota Banjar"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm text-muted",
				children: "Menyiapkan tautan ruang survey…"
			})
		] })
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldApp, { roomId: ruang });
}
//#endregion
export { Home as component };
