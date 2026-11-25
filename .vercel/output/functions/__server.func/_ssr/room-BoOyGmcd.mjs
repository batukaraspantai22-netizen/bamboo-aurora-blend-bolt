//#region node_modules/.nitro/vite/services/ssr/assets/room-BoOyGmcd.js
var TRACK = [
	[-7.3742, 108.528],
	[-7.37448, 108.52915],
	[-7.37478, 108.53035],
	[-7.37462, 108.53155],
	[-7.37495, 108.53275],
	[-7.37522, 108.53395],
	[-7.37548, 108.53515]
];
function drawSample(title, accent) {
	const canvas = document.createElement("canvas");
	canvas.width = 960;
	canvas.height = 640;
	const g = canvas.getContext("2d");
	if (!g) return Promise.reject(/* @__PURE__ */ new Error("Kanvas tidak tersedia"));
	g.fillStyle = "#d5e0cf";
	g.fillRect(0, 0, 960, 640);
	g.fillStyle = "#6d8a5e";
	g.beginPath();
	g.moveTo(0, 210);
	g.lineTo(960, 180);
	g.lineTo(960, 470);
	g.lineTo(0, 500);
	g.fill();
	g.fillStyle = "#3d7c86";
	g.beginPath();
	g.moveTo(0, 330);
	g.bezierCurveTo(220, 300, 420, 410, 640, 340);
	g.bezierCurveTo(780, 310, 860, 360, 960, 330);
	g.lineTo(960, 455);
	g.lineTo(0, 470);
	g.fill();
	g.strokeStyle = accent;
	g.lineWidth = 8;
	g.lineCap = "round";
	if (title.includes("kiri")) {
		g.beginPath();
		g.moveTo(180, 230);
		g.lineTo(260, 360);
		g.lineTo(220, 420);
		g.stroke();
	} else if (title.includes("kanan")) {
		g.beginPath();
		g.moveTo(700, 210);
		g.lineTo(760, 390);
		g.stroke();
	} else {
		g.fillStyle = "#c4a15a";
		g.beginPath();
		g.ellipse(480, 390, 150, 36, -.2, 0, Math.PI * 2);
		g.fill();
	}
	g.fillStyle = "rgba(28,40,35,0.86)";
	g.fillRect(0, 548, 960, 92);
	g.fillStyle = "#f4fbf8";
	g.font = "600 28px 'Source Sans 3', sans-serif";
	g.fillText("CONTOH  ·  bukan foto lapangan", 32, 590);
	g.font = "500 20px 'Source Sans 3', sans-serif";
	g.fillStyle = "#d7efe8";
	g.fillText(title, 32, 620);
	return new Promise((resolve, reject) => {
		canvas.toBlob((blob) => blob ? resolve(blob) : reject(/* @__PURE__ */ new Error("Gagal membuat foto contoh")), "image/jpeg", .82);
	});
}
var SPECS = [
	{
		jenis: "rusak_kiri",
		panjangM: 12.4,
		catatan: "Pasangan batu tebing kiri lepas sepanjang ruas ini.",
		title: "Rusak kiri — tebing saluran",
		accent: "#8c3a16"
	},
	{
		jenis: "sedimen",
		panjangM: 27,
		catatan: "Endapan menutup sebagian penampang basah.",
		title: "Sedimen — dasar saluran",
		accent: "#8a5a12"
	},
	{
		jenis: "rusak_kanan",
		panjangM: 8,
		catatan: "Gerbang tebing kanan ambrol, perlu pasangan ulang.",
		title: "Rusak kanan — tebing saluran",
		accent: "#72340e"
	}
];
function buildSampleSurvey(now = /* @__PURE__ */ new Date()) {
	const t0 = now.getTime() - 24e5;
	const track = TRACK.map(([lat, lng], i) => ({
		lat,
		lng,
		t: t0 + i * 45e3,
		source: "peta"
	}));
	const damages = SPECS.map((spec, i) => {
		const at = TRACK[2 + i * 2];
		return {
			id: `contoh-titik-${i + 1}`,
			lat: at[0],
			lng: at[1],
			source: "peta",
			jenis: spec.jenis,
			panjangM: spec.panjangM,
			photoId: `contoh-foto-${i + 1}`,
			catatan: spec.catatan,
			recordedAt: new Date(t0 + (2 + i * 2) * 45e3).toISOString()
		};
	});
	return {
		id: "contoh-cikembang",
		namaSaluran: "Cikembang (contoh)",
		contoh: true,
		status: "berjalan",
		createdAt: new Date(t0).toISOString(),
		updatedAt: now.toISOString(),
		track,
		damages
	};
}
async function buildSamplePhotos() {
	const photos = [];
	for (let i = 0; i < SPECS.length; i++) {
		const spec = SPECS[i];
		photos.push({
			id: `contoh-foto-${i + 1}`,
			blob: await drawSample(spec.title, spec.accent)
		});
	}
	return photos;
}
var ROOM_RE = /^[a-z0-9]{10}$/;
var ALPHABET = "abcdefghijklmnopqrstuvwxyz234567";
function isRoomId(value) {
	return ROOM_RE.test(value);
}
function makeRoomId() {
	const bytes = crypto.getRandomValues(/* @__PURE__ */ new Uint8Array(10));
	return Array.from(bytes, (byte) => ALPHABET[byte % 32]).join("");
}
//#endregion
export { makeRoomId as i, buildSampleSurvey as n, isRoomId as r, buildSamplePhotos as t };
