import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { FieldApp } from "@/components/field/FieldApp";
import { makeRoomId } from "@/lib/survey/room";

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>) => {
    const ruang = search.ruang;
    return {
      ruang: typeof ruang === "string" && /^[a-z0-9]{10}$/.test(ruang) ? ruang : undefined,
    };
  },
  component: Home,
});

function Home() {
  const { ruang } = Route.useSearch();
  const navigate = useNavigate();

  useEffect(() => {
    if (ruang) return;
    void navigate({ to: "/", search: { ruang: makeRoomId() }, replace: true });
  }, [ruang, navigate]);

  if (!ruang) {
    return (
      <main className="grid h-dvh place-items-center bg-paper px-6 text-center text-ink">
        <div>
          <h1 className="font-display text-3xl">Sumber Daya Air</h1>
          <p className="text-lg text-muted">Kota Banjar</p>
          <p className="mt-3 text-sm text-muted">Menyiapkan tautan ruang survey…</p>
        </div>
      </main>
    );
  }

  return <FieldApp roomId={ruang} />;
}
