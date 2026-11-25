import { useEffect, useState } from "react";
import { Camera } from "lucide-react";
import { Button } from "@/components/ui/button";
import { compressImage } from "@/lib/survey/image";
import { formatCoord } from "@/lib/survey/geo";
import { activeSurvey, useFieldStore } from "@/lib/survey/store";
import { JENIS, type DamageJenis } from "@/lib/survey/types";

export function DamageForm() {
  const draft = useFieldStore((s) => s.damageDraft);
  const survey = useFieldStore(activeSurvey);
  const photoUrls = useFieldStore((s) => s.photoUrls);
  const closeDamage = useFieldStore((s) => s.closeDamage);
  const saveDamage = useFieldStore((s) => s.saveDamage);
  const existing = survey?.damages.find((damage) => damage.id === draft?.editingId);

  const [jenis, setJenis] = useState<DamageJenis>(existing?.jenis ?? "rusak_kiri");
  const [panjang, setPanjang] = useState(existing ? String(existing.panjangM).replace(".", ",") : "");
  const [catatan, setCatatan] = useState(existing?.catatan ?? "");
  const [blob, setBlob] = useState<Blob | null>(null);
  const [preview, setPreview] = useState<string | null>(
    existing?.photoId ? (photoUrls[existing.photoId] ?? null) : null,
  );
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    return () => {
      if (preview && preview.startsWith("blob:") && blob) URL.revokeObjectURL(preview);
    };
  }, [preview, blob]);

  if (!draft) return null;

  return (
    <form
      className="flex flex-col gap-4 px-4 py-4"
      onSubmit={(event) => {
        event.preventDefault();
        const meters = Number(panjang.replace(",", ".").trim());
        if (!Number.isFinite(meters) || meters <= 0 || meters > 10000) {
          setError("Isi panjang kerusakan dalam meter, lebih dari 0.");
          return;
        }
        setBusy(true);
        setError(null);
        void saveDamage({
          jenis,
          panjangM: Math.round(meters * 10) / 10,
          catatan,
          photoBlob: blob,
        })
          .catch((reason: unknown) => {
            setError(reason instanceof Error ? reason.message : "Titik gagal disimpan");
            setBusy(false);
          });
      }}
    >
      <div>
        <h2 className="font-display text-2xl">{existing ? "Ubah titik kerusakan" : "Titik kerusakan"}</h2>
        <p className="mt-1 text-sm text-muted tabular-nums">{formatCoord(draft.lat, draft.lng)}</p>
        <p className="text-sm text-muted">
          {draft.source === "gps"
            ? `Koordinat GPS${draft.accuracy != null ? ` · akurasi ${Math.round(draft.accuracy)} m` : ""}`
            : "Koordinat dari ketukan pada citra satelit"}
        </p>
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="text-sm font-semibold">Jenis kerusakan</legend>
        {JENIS.map((item) => {
          const on = jenis === item.id;
          return (
            <label
              key={item.id}
              className={`flex min-h-12 cursor-pointer items-center justify-between rounded-xl px-3 ${
                on ? "bg-clay text-clay-ink" : "bg-surface text-ink shadow-card"
              }`}
            >
              <span>
                <span className="block font-semibold">{item.label}</span>
                <span className={`block text-xs ${on ? "text-clay-ink" : "text-muted"}`}>{item.hint}</span>
              </span>
              <input
                type="radio"
                name="jenis"
                className="size-5 accent-current"
                checked={on}
                onChange={() => setJenis(item.id)}
              />
            </label>
          );
        })}
      </fieldset>

      <label className="flex flex-col gap-1 text-sm font-semibold">
        Panjang kerusakan (meter)
        <input
          inputMode="decimal"
          value={panjang}
          onChange={(event) => setPanjang(event.target.value)}
          placeholder="mis. 12,5"
          className="min-h-12 rounded-xl border border-line bg-paper px-3 text-base font-medium tabular-nums"
        />
      </label>
      <div className="grid grid-cols-4 gap-2">
        {[5, 10, 25, 50].map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setPanjang(String(value))}
            className="min-h-11 rounded-xl bg-water text-sm font-semibold text-ink"
          >
            {value} m
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-sm font-semibold">Foto lapangan</span>
        {preview && (
          <img src={preview} alt="Pratinjau foto kerusakan" className="thumb max-h-56 w-full rounded-xl object-cover" />
        )}
        <label className="flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl bg-surface px-3 font-semibold shadow-card">
          <Camera className="size-5" />
          {preview ? "Ambil ulang foto" : "Ambil foto"}
          <input
            type="file"
            accept="image/*"
            capture="environment"
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (!file) return;
              void compressImage(file)
                .then((next) => {
                  if (preview && blob) URL.revokeObjectURL(preview);
                  setBlob(next);
                  setPreview(URL.createObjectURL(next));
                  setError(null);
                })
                .catch((reason: unknown) => {
                  setError(reason instanceof Error ? reason.message : "Foto gagal dibaca");
                });
            }}
          />
        </label>
      </div>

      <label className="flex flex-col gap-1 text-sm font-semibold">
        Catatan
        <textarea
          value={catatan}
          onChange={(event) => setCatatan(event.target.value)}
          rows={3}
          placeholder="Kondisi yang terlihat di lapangan"
          className="rounded-xl border border-line bg-paper px-3 py-2 text-base font-medium"
        />
      </label>

      {error && <p className="text-sm font-medium text-clay">{error}</p>}

      <div className="grid grid-cols-2 gap-2 pb-6">
        <Button variant="surface" onClick={closeDamage} disabled={busy}>
          Batal
        </Button>
        <Button type="submit" variant="clay" disabled={busy}>
          {busy ? "Menyimpan…" : "Simpan titik"}
        </Button>
      </div>
    </form>
  );
}
