import JSZip from "jszip";
import { buildCsv, buildKml, buildReadme, damagePhotoName } from "./kml";
import { dateStamp, slug } from "./geo";
import type { Survey } from "./types";

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export async function exportSurveysZip(
  surveys: Survey[],
  getPhoto: (id: string) => Promise<Blob | undefined>,
) {
  if (surveys.length === 0) throw new Error("Tidak ada survey untuk diekspor.");
  const zip = new JSZip();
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
  const blob = await zip.generateAsync({ type: "blob" });
  const namePart =
    surveys.length === 1 ? slug(surveys[0].namaSaluran) : `${surveys.length}-saluran`;
  downloadBlob(blob, `SDA-KotaBanjar_${namePart}_${dateStamp()}.zip`);
}
