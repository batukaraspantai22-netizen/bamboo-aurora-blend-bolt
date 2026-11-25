import { useEffect, useState } from "react";
import { Camera, Copy, Download, MapPin, Route } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatLength, formatWhen } from "@/lib/survey/geo";
import { surveyLength, useFieldStore } from "@/lib/survey/store";

export function SurveyList() {
  const surveys = useFieldStore((s) => s.surveys);
  const createSurvey = useFieldStore((s) => s.createSurvey);
  const openSurvey = useFieldStore((s) => s.openSurvey);
  const exportOne = useFieldStore((s) => s.exportOne);
  const exportAll = useFieldStore((s) => s.exportAll);
  const exporting = useFieldStore((s) => s.exporting);
  const [nama, setNama] = useState("");
  const [error, setError] = useState<string | null>(null);

  const totalLength = surveys.reduce((sum, survey) => sum + surveyLength(survey), 0);
  const totalDamage = surveys.reduce((sum, survey) => sum + survey.damages.length, 0);

  return (
    <div className="flex flex-col gap-4 px-4 py-4">
      <ShareRoom />
      <section className="rounded-2xl bg-surface p-4 shadow-card">
        <h2 className="font-display text-xl text-ink">Survey saluran baru</h2>
        <p className="mt-1 text-sm text-muted">
          Jejak, foto, dan titik kerusakan masuk ke ruang yang sama. Perangkat lain dengan tautan ini melihatnya
          langsung.
        </p>
        <form
          className="mt-3 flex flex-col gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            const trimmed = nama.trim();
            if (trimmed.length < 2) {
              setError("Isi nama saluran, minimal 2 huruf.");
              return;
            }
            setError(null);
            void createSurvey(trimmed);
            setNama("");
          }}
        >
          <label className="flex flex-col gap-1 text-sm font-semibold">
            Nama saluran
            <input
              value={nama}
              onChange={(event) => setNama(event.target.value)}
              placeholder="mis. Sekunder Cikembang"
              autoComplete="off"
              className="min-h-12 rounded-xl border border-line bg-paper px-3 text-base font-medium text-ink"
            />
          </label>
          {error && <p className="text-sm font-medium text-clay">{error}</p>}
          <Button type="submit">Mulai survey</Button>
        </form>
      </section>

      <div className="grid grid-cols-3 gap-2">
        <Stat label="Saluran" value={String(surveys.length)} />
        <Stat label="Total jejak" value={formatLength(totalLength)} />
        <Stat label="Kerusakan" value={String(totalDamage)} />
      </div>

      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-lg">Arsip lapangan</h2>
        <Button
          variant="surface"
          className="px-3"
          disabled={exporting || surveys.length === 0}
          onClick={() => void exportAll()}
        >
          <Download className="size-4" />
          {exporting ? "Menyiapkan…" : "Ekspor semua"}
        </Button>
      </div>

      {surveys.length === 0 ? (
        <p className="rounded-2xl bg-water px-4 py-6 text-sm text-ink">
          Belum ada survey. Mulai dari nama saluran di atas. Koordinat bisa dari GPS atau ketukan pada citra satelit.
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {surveys.map((survey) => {
            const photos = survey.damages.filter((damage) => damage.photoId).length;
            return (
              <li key={survey.id}>
                <article className="rounded-2xl bg-surface p-2 shadow-card">
                  <button
                    type="button"
                    onClick={() => openSurvey(survey.id)}
                    className="flex w-full flex-col gap-2 rounded-xl p-2 text-left hover:bg-water"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display text-lg leading-tight">{survey.namaSaluran}</h3>
                      <span className="shrink-0 rounded-full bg-water px-2 py-1 text-xs font-semibold text-primary">
                        {survey.status === "selesai" ? "Selesai" : "Berjalan"}
                      </span>
                    </div>
                    {survey.contoh && (
                      <p className="text-xs font-semibold tracking-wide text-clay">CONTOH — hapus sebelum survey resmi</p>
                    )}
                    <p className="flex flex-wrap gap-x-3 gap-y-1 text-sm text-muted">
                      <span className="inline-flex items-center gap-1">
                        <Route className="size-4" />
                        {formatLength(surveyLength(survey))}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="size-4" />
                        {survey.damages.length} titik
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Camera className="size-4" />
                        {photos} foto
                      </span>
                    </p>
                    <p className="text-xs text-muted">{formatWhen(survey.updatedAt)}</p>
                  </button>
                  <div className="px-2 pb-2">
                    <Button
                      variant="surface"
                      className="w-full"
                      disabled={exporting}
                      onClick={() => void exportOne(survey.id)}
                    >
                      <Download className="size-4" />
                      Ekspor ZIP
                    </Button>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      )}

      <p className="text-sm text-muted">
        Di Android, buka menu Chrome lalu pilih Tambahkan ke layar utama supaya survey bisa dibuka seperti aplikasi,
        lengkap dengan GPS dan kamera.
      </p>
    </div>
  );
}

function ShareRoom() {
  const roomId = useFieldStore((s) => s.roomId);
  const sync = useFieldStore((s) => s.sync);
  const [link, setLink] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!roomId) return;
    const url = new URL(window.location.href);
    url.searchParams.set("ruang", roomId);
    setLink(url.toString());
  }, [roomId]);

  return (
    <section className="rounded-2xl bg-primary px-4 py-4 text-primary-ink shadow-card">
      <p className="text-xs font-semibold tracking-wide">Ruang survey bersama</p>
      <p className="mt-1 font-display text-2xl tracking-wide tabular-nums">{roomId}</p>
      <p className="mt-1 text-sm">
        {sync === "live"
          ? "Tersambung. Peta dan daftar di tautan ini berubah sendiri tiap ada jejak atau titik baru."
          : sync === "offline"
            ? "Tautan belum tersambung. Coba buka lagi saat jaringan ada."
            : "Menyambungkan ruang survey…"}
      </p>
      <label className="mt-3 block text-xs font-semibold">
        Tautan untuk dibagikan
        <input
          readOnly
          value={link}
          onFocus={(event) => event.currentTarget.select()}
          className="mt-1 min-h-11 w-full rounded-xl bg-surface px-3 text-sm text-ink"
        />
      </label>
      <Button
        variant="surface"
        className="mt-3 w-full"
        onClick={() => {
          if (!link) return;
          void navigator.clipboard.writeText(link).then(
            () => {
              setCopied(true);
              window.setTimeout(() => setCopied(false), 2000);
            },
            () => setCopied(false),
          );
        }}
      >
        <Copy className="size-4" />
        {copied ? "Tautan disalin" : "Salin tautan"}
      </Button>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-surface px-2 py-3 text-center shadow-card">
      <p className="text-xs font-semibold text-muted">{label}</p>
      <p className="mt-1 text-sm font-semibold text-ink tabular-nums">{value}</p>
    </div>
  );
}
