import { useState } from "react";
import { Camera, Download, LocateFixed, MapPin, PenLine, Trash2, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatCoord, formatLength, formatWhen } from "@/lib/survey/geo";
import { activeSurvey, surveyLength, useFieldStore } from "@/lib/survey/store";
import { JENIS_LABEL } from "@/lib/survey/types";

export function SurveyDetail() {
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
  const [confirmClear, setConfirmClear] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (!survey) return null;
  const length = surveyLength(survey);

  return (
    <div className="flex flex-col gap-4 px-4 py-4">
      {survey.contoh && (
        <p className="rounded-xl bg-clay-soft px-3 py-2 text-sm font-medium text-clay">
          Data contoh di sekitar Kota Banjar. Hapus sebelum dipakai untuk survey resmi.
        </p>
      )}

      <section className="rounded-2xl bg-surface p-4 shadow-card">
        <p className="text-xs font-semibold tracking-wide text-primary">Panjang jejak saluran</p>
        <p className="mt-1 font-display text-4xl text-ink tabular-nums">{formatLength(length)}</p>
        <p className="mt-1 text-sm text-muted">{survey.track.length} titik jejak</p>
        <p className="mt-3 text-sm">
          {tracking ? (
            <span className="font-semibold text-primary">
              GPS merekam
              {gps?.accuracy != null ? ` · akurasi ${Math.round(gps.accuracy)} m` : ""}
            </span>
          ) : gps ? (
            <span className="text-muted">
              GPS {formatCoord(gps.lat, gps.lng)}
              {gps.accuracy != null ? ` · ±${Math.round(gps.accuracy)} m` : ""}
            </span>
          ) : (
            <span className="text-muted">GPS belum aktif. Bisa menggambar jejak di citra satelit.</span>
          )}
        </p>
        {gpsError && <p className="mt-2 text-sm font-medium text-clay">{gpsError}</p>}
        <div className="mt-4 flex flex-col gap-2">
          {tracking ? (
            <Button variant="surface" onClick={stopTracking}>
              Jeda jejak GPS
            </Button>
          ) : (
            <Button onClick={startTracking}>
              <LocateFixed className="size-4" />
              Mulai jejak GPS
            </Button>
          )}
          <Button
            variant={mapTool === "track" ? "primary" : "surface"}
            onClick={() => setMapTool(mapTool === "track" ? "none" : "track")}
          >
            <PenLine className="size-4" />
            {mapTool === "track" ? "Selesai menggambar" : "Gambar jejak di peta"}
          </Button>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="ghost" disabled={survey.track.length === 0} onClick={undoPoint}>
              <Undo2 className="size-4" />
              Urungkan
            </Button>
            {confirmClear ? (
              <Button
                variant="danger"
                onClick={() => {
                  clearTrack();
                  setConfirmClear(false);
                }}
              >
                Hapus jejak
              </Button>
            ) : (
              <Button variant="ghost" disabled={survey.track.length === 0} onClick={() => setConfirmClear(true)}>
                Hapus jejak
              </Button>
            )}
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex items-end justify-between gap-3">
          <h2 className="font-display text-xl">Titik kerusakan</h2>
          <p className="text-sm text-muted tabular-nums">{survey.damages.length} titik</p>
        </div>
        <Button variant="clay" onClick={useGpsForDamage}>
          <MapPin className="size-4" />
          Titik kerusakan di GPS
        </Button>
        <Button
          variant={mapTool === "damage" ? "clay" : "surface"}
          onClick={() => setMapTool(mapTool === "damage" ? "none" : "damage")}
        >
          Tandai kerusakan di peta
        </Button>

        {survey.damages.length === 0 ? (
          <p className="rounded-xl bg-water px-3 py-4 text-sm">
            Belum ada titik. Setiap titik menyimpan koordinat, foto, jenis kerusakan, dan panjang kerusakan.
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {survey.damages.map((damage, index) => {
              const photo = damage.photoId ? photoUrls[damage.photoId] : undefined;
              const selected = selectedDamageId === damage.id;
              return (
                <li
                  key={damage.id}
                  className={`rounded-2xl bg-surface p-3 shadow-card ${selected ? "ring-2 ring-primary" : ""}`}
                >
                  <button
                    type="button"
                    className="flex w-full gap-3 text-left"
                    onClick={() => selectDamage(damage.id)}
                  >
                    {photo ? (
                      <img
                        src={photo}
                        alt={`Foto ${JENIS_LABEL[damage.jenis]}`}
                        className="thumb size-16 shrink-0 rounded-lg object-cover"
                      />
                    ) : (
                      <span className="grid size-16 shrink-0 place-items-center rounded-lg bg-clay-soft text-clay">
                        <Camera className="size-5" />
                      </span>
                    )}
                    <span className="min-w-0">
                      <span className="block font-semibold">
                        {index + 1}. {JENIS_LABEL[damage.jenis]}
                      </span>
                      <span className="block text-sm text-muted tabular-nums">
                        Panjang {damage.panjangM.toLocaleString("id-ID")} m ·{" "}
                        {damage.source === "gps" ? "GPS" : "peta"}
                      </span>
                      <span className="block truncate text-xs text-muted">{formatCoord(damage.lat, damage.lng)}</span>
                    </span>
                  </button>
                  {damage.catatan && <p className="mt-2 text-sm text-muted">{damage.catatan}</p>}
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <Button
                      variant="surface"
                      onClick={() =>
                        openDamageAt({
                          lat: damage.lat,
                          lng: damage.lng,
                          accuracy: damage.accuracy,
                          source: damage.source,
                          editingId: damage.id,
                        })
                      }
                    >
                      Ubah
                    </Button>
                    <Button variant="danger" onClick={() => void removeDamage(damage.id)}>
                      <Trash2 className="size-4" />
                      Hapus
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="flex flex-col gap-2 pb-4">
        <Button variant="surface" disabled={exporting} onClick={() => void exportOne(survey.id)}>
          <Download className="size-4" />
          {exporting ? "Menyiapkan ZIP…" : "Ekspor ZIP (KML + foto)"}
        </Button>
        <Button
          variant="ghost"
          onClick={() => setStatus(survey.id, survey.status === "selesai" ? "berjalan" : "selesai")}
        >
          {survey.status === "selesai" ? "Buka kembali survey" : "Tandai survey selesai"}
        </Button>
        {confirmDelete ? (
          <div className="grid grid-cols-2 gap-2">
            <Button variant="ghost" onClick={() => setConfirmDelete(false)}>
              Batal
            </Button>
            <Button variant="danger" onClick={() => void removeSurvey(survey.id)}>
              Ya, hapus
            </Button>
          </div>
        ) : (
          <Button variant="danger" onClick={() => setConfirmDelete(true)}>
            Hapus survey ini
          </Button>
        )}
        <p className="text-xs text-muted">Diperbarui {formatWhen(survey.updatedAt)}</p>
      </section>
    </div>
  );
}
