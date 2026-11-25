import { pathLength, xmlEscape } from "./geo";
import { JENIS_LABEL, type Survey } from "./types";

function coord(lat: number, lng: number) {
  return `${lng.toFixed(7)},${lat.toFixed(7)},0`;
}

function photoName(index: number) {
  return `KR-${String(index + 1).padStart(3, "0")}.jpg`;
}

export function damagePhotoName(index: number) {
  return photoName(index);
}

function styleFor(jenis: Survey["damages"][number]["jenis"]) {
  if (jenis === "rusak_kiri") return "rusakKiri";
  if (jenis === "rusak_kanan") return "rusakKanan";
  return "sedimen";
}

export function buildKml(survey: Survey) {
  const panjang = pathLength(survey.track);
  const trackCoords = survey.track.map((p) => coord(p.lat, p.lng)).join(" ");
  const line =
    survey.track.length >= 2
      ? `<Placemark>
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
      </Placemark>`
      : survey.track.length === 1
        ? `<Placemark>
        <name>${xmlEscape(survey.namaSaluran)} — awal</name>
        <Point><coordinates>${coord(survey.track[0].lat, survey.track[0].lng)}</coordinates></Point>
      </Placemark>`
        : "";

  const points = survey.damages
    .map((d, i) => {
      const file = d.photoId ? photoName(i) : "";
      const img = file
        ? `<img src="foto/${file}" alt="Foto ${xmlEscape(JENIS_LABEL[d.jenis])}" width="360"/>`
        : `<p><i>Tidak ada foto</i></p>`;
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
    })
    .join("\n");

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

function csvCell(value: string | number) {
  const s = String(value);
  if (/[";\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export function buildCsv(survey: Survey) {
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
    "catatan",
  ];
  const rows = survey.damages.map((d, i) =>
    [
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
      d.catatan,
    ]
      .map(csvCell)
      .join(";"),
  );
  return `\uFEFF${header.join(";")}\n${rows.join("\n")}\n`;
}

export function buildReadme(surveys: Survey[]) {
  const names = surveys.map((s) => `- ${s.namaSaluran}`).join("\n");
  return `SUMBER DAYA AIR KOTA BANJAR
Hasil survey lapangan saluran

Saluran dalam arsip ini:
${names || "- (kosong)"}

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
