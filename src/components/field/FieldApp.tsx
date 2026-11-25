import { useEffect, useState, type ReactNode } from "react";
import { ChevronLeft, List, Satellite } from "lucide-react";
import { DamageForm } from "@/components/field/DamageForm";
import { SatelliteMap } from "@/components/field/SatelliteMap";
import { SurveyDetail } from "@/components/field/SurveyDetail";
import { SurveyList } from "@/components/field/SurveyList";
import { activeSurvey, useFieldStore, type SyncState } from "@/lib/survey/store";
import { cn } from "@/lib/cn";

function useDesktop() {
  const [desktop, setDesktop] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");
    const apply = () => setDesktop(media.matches);
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);
  return desktop;
}

export function FieldApp({ roomId }: { roomId: string }) {
  const ready = useFieldStore((s) => s.ready);
  const boot = useFieldStore((s) => s.boot);
  const desktop = useDesktop();

  useEffect(() => {
    void boot(roomId);
  }, [boot, roomId]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      void useFieldStore.getState().refresh();
    }, 2000);
    return () => window.clearInterval(timer);
  }, [roomId]);

  if (!ready) {
    return (
      <main className="grid h-dvh place-items-center bg-paper px-6 text-center text-ink">
        <div>
          <Mark />
          <h1 className="mt-4 font-display text-3xl">Sumber Daya Air</h1>
          <p className="text-lg text-muted">Kota Banjar</p>
          <p className="mt-3 text-sm text-muted">Menyiapkan arsip lapangan…</p>
        </div>
      </main>
    );
  }

  if (desktop) {
    return (
      <main className="flex h-dvh bg-paper text-ink">
        <section className="flex w-96 shrink-0 flex-col border-r border-line">
          <Header />
          <div className="min-h-0 flex-1 overflow-y-auto">
            <Side />
          </div>
        </section>
        <section className="relative min-w-0 flex-1">
          <SatelliteMap />
        </section>
      </main>
    );
  }

  return <MobileShell />;
}

function MobileShell() {
  const view = useFieldStore((s) => s.view);
  const draft = useFieldStore((s) => s.damageDraft);
  const showMap = (view === "peta" || view === "survey") && !draft;

  return (
    <main className="flex h-dvh flex-col bg-paper text-ink">
      <Header />
      {view === "survey" && !draft && (
        <div className="relative h-80 shrink-0 border-b border-line">
          <SatelliteMap />
        </div>
      )}
      {view === "peta" && !draft && (
        <div className="relative min-h-0 flex-1">
          <SatelliteMap />
        </div>
      )}
      {!showMap || view === "survey" ? (
        <div className={cn("min-h-0 flex-1 overflow-y-auto", view === "peta" && "hidden")}>
          <Side />
        </div>
      ) : null}
      {(view === "daftar" || view === "peta") && !draft && <BottomNav />}
    </main>
  );
}

function Side() {
  const view = useFieldStore((s) => s.view);
  const draft = useFieldStore((s) => s.damageDraft);
  const activeId = useFieldStore((s) => s.activeId);
  if (draft && activeId) return <DamageForm />;
  if (view === "survey" && activeId) return <SurveyDetail />;
  return (
    <>
      <Notice />
      <SurveyList />
    </>
  );
}

function Notice() {
  const warning = useFieldStore((s) => s.warning);
  if (!warning) return null;
  return <p className="mx-4 mt-4 rounded-xl bg-clay-soft px-3 py-2 text-sm text-clay">{warning}</p>;
}

function Header() {
  const view = useFieldStore((s) => s.view);
  const survey = useFieldStore(activeSurvey);
  const closeSurvey = useFieldStore((s) => s.closeSurvey);
  const setView = useFieldStore((s) => s.setView);
  const draft = useFieldStore((s) => s.damageDraft);
  const closeDamage = useFieldStore((s) => s.closeDamage);
  const showBack = view === "survey" || view === "peta" || !!draft;

  return (
    <header className="flex items-center gap-3 border-b border-line bg-surface px-3 py-3">
      {showBack ? (
        <button
          type="button"
          aria-label="Kembali"
          className="grid size-11 shrink-0 place-items-center rounded-xl hover:bg-water"
          onClick={() => {
            if (draft) closeDamage();
            else if (view === "survey") closeSurvey();
            else setView("daftar");
          }}
        >
          <ChevronLeft className="size-6" />
        </button>
      ) : (
        <Mark />
      )}
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold tracking-wide text-primary">Sumber Daya Air</p>
        <h1 className="truncate font-display text-lg leading-tight">
          {view === "survey" && survey ? survey.namaSaluran : "Kota Banjar"}
        </h1>
      </div>
      <SyncPill />
    </header>
  );
}

function BottomNav() {
  const view = useFieldStore((s) => s.view);
  const setView = useFieldStore((s) => s.setView);
  return (
    <nav className="safe-bottom grid grid-cols-2 border-t border-line bg-surface">
      <NavButton active={view === "daftar"} label="Saluran" onClick={() => setView("daftar")}>
        <List className="size-5" />
      </NavButton>
      <NavButton active={view === "peta"} label="Citra satelit" onClick={() => setView("peta")}>
        <Satellite className="size-5" />
      </NavButton>
    </nav>
  );
}

function NavButton({
  active,
  label,
  onClick,
  children,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex min-h-14 flex-col items-center justify-center gap-1 text-xs font-semibold",
        active ? "text-primary" : "text-muted",
      )}
    >
      {children}
      {label}
    </button>
  );
}

function SyncPill() {
  const sync = useFieldStore((s) => s.sync);
  const label: Record<SyncState, string> = {
    idle: "Menghubungi",
    syncing: "Mengirim",
    live: "Langsung",
    offline: "Terputus",
  };
  return (
    <span
      className={cn(
        "ml-auto inline-flex min-h-8 shrink-0 items-center gap-2 rounded-full px-3 text-xs font-semibold",
        sync === "offline" ? "bg-clay-soft text-clay" : "bg-water text-primary",
      )}
    >
      <span
        className={cn("size-2 rounded-full", sync === "live" ? "bg-primary" : sync === "offline" ? "bg-clay" : "bg-muted")}
        aria-hidden="true"
      />
      {label[sync]}
    </span>
  );
}

function Mark() {
  return (
    <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary text-primary-ink" aria-hidden="true">
      <svg viewBox="0 0 32 32" className="size-7">
        <path
          d="M5 21c3.2-6 5.2-6.4 8.2-.4 2.2 4.4 4.2 4.6 6.4.2 2-4 4.2-5.2 7.4-.6"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <circle cx="16" cy="10" r="2.3" fill="currentColor" />
      </svg>
    </span>
  );
}
