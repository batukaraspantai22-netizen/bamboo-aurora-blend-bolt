import { useEffect, useRef, useState } from "react";
import type { FeatureGroup, LeafletMouseEvent, Map as LeafletMap, TileLayer } from "leaflet";
import { xmlEscape } from "@/lib/survey/geo";
import { useFieldStore } from "@/lib/survey/store";
import { BANJAR, JENIS_LABEL, type Basemap } from "@/lib/survey/types";
import { cn } from "@/lib/cn";

type LeafletNS = typeof import("leaflet");

const TILES: Record<Basemap, { url: string; attr: string; extra?: { url: string; attr: string } }> = {
  satelit: {
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    attr: "Citra © Esri",
  },
  hibrid: {
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    attr: "Citra © Esri",
    extra: {
      url: "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",
      attr: "Label © Esri",
    },
  },
  jalan: {
    url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    attr: "© OpenStreetMap",
  },
};

export function SatelliteMap() {
  const hostRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const groupRef = useRef<FeatureGroup | null>(null);
  const leafletRef = useRef<LeafletNS | null>(null);
  const tilesRef = useRef<TileLayer[]>([]);
  const followRef = useRef(true);
  const [mapEpoch, setMapEpoch] = useState(0);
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

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let cancelled = false;
    let map: LeafletMap | null = null;

    void (async () => {
      const leaflet = await import("leaflet");
      await import("leaflet/dist/leaflet.css");
      if (cancelled) return;
      const L = leaflet;
      leafletRef.current = L;
      map = L.map(host, {
        zoomControl: false,
        attributionControl: true,
        minZoom: 4,
        maxZoom: 20,
      }).setView([BANJAR.lat, BANJAR.lng], 14);
      mapRef.current = map;
      groupRef.current = L.featureGroup().addTo(map);
      map.on("dragstart", () => {
        followRef.current = false;
      });
      map.on("click", (event: LeafletMouseEvent) => {
        const state = useFieldStore.getState();
        if (state.view !== "survey" || !state.activeId) return;
        if (state.mapTool === "track") state.addManualPoint(event.latlng.lat, event.latlng.lng);
        if (state.mapTool === "damage") {
          state.openDamageAt({
            lat: event.latlng.lat,
            lng: event.latlng.lng,
            source: "peta",
          });
        }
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

  useEffect(() => {
    const map = mapRef.current;
    const group = groupRef.current;
    const L = leafletRef.current;
    if (!map || !group || !L || mapEpoch === 0) return;
    for (const tile of tilesRef.current) tile.remove();
    const spec = TILES[basemap];
    const tiles = [
      L.tileLayer(spec.url, {
        attribution: spec.attr,
        maxZoom: 20,
        maxNativeZoom: basemap === "jalan" ? 19 : 18,
      }).addTo(map),
    ];
    if (spec.extra) {
      tiles.push(
        L.tileLayer(spec.extra.url, {
          attribution: spec.extra.attr,
          maxZoom: 20,
          maxNativeZoom: 18,
        }).addTo(map),
      );
    }
    tilesRef.current = tiles;
    group.bringToFront();
  }, [basemap, mapEpoch]);

  useEffect(() => {
    const map = mapRef.current;
    const group = groupRef.current;
    const L = leafletRef.current;
    if (!map || !group || !L || mapEpoch === 0) return;
    group.clearLayers();
    const primary =
      getComputedStyle(document.documentElement).getPropertyValue("--color-primary").trim() || "#0d6b5c";
    const focusSurvey = view === "survey" ? surveys.find((survey) => survey.id === activeId) : null;
    const shown = focusSurvey ? [focusSurvey] : surveys;

    for (const survey of shown) {
      const active = survey.id === activeId;
      if (survey.track.length >= 2) {
        L.polyline(
          survey.track.map((point) => [point.lat, point.lng]),
          { color: primary, weight: active || !focusSurvey ? 4 : 3, opacity: 0.95 },
        ).addTo(group);
      }
      if (survey.track.length > 0 && survey.track.length <= 120) {
        for (const point of survey.track) {
          L.circleMarker([point.lat, point.lng], {
            radius: 3.5,
            color: primary,
            weight: 1,
            fillColor: primary,
            fillOpacity: 1,
          }).addTo(group);
        }
      }
      if (survey.track.length >= 1) {
        const start = survey.track[0];
        const end = survey.track[survey.track.length - 1];
        const caps = survey.track.length > 1 ? [{ point: start, label: "A" }, { point: end, label: "B" }] : [{ point: start, label: "A" }];
        for (const cap of caps) {
          L.marker([cap.point.lat, cap.point.lng], {
            interactive: false,
            keyboard: false,
            icon: L.divIcon({
              className: "sda-end",
              html: cap.label,
              iconSize: [18, 18],
              iconAnchor: [9, 9],
            }),
          }).addTo(group);
        }
      }
      survey.damages.forEach((damage, index) => {
        const selected = damage.id === selectedDamageId;
        const marker = L.marker([damage.lat, damage.lng], {
          icon: L.divIcon({
            className: selected ? "sda-pin is-on" : "sda-pin",
            html: String(index + 1),
            iconSize: [32, 32],
            iconAnchor: [16, 16],
            popupAnchor: [0, -18],
          }),
          zIndexOffset: selected ? 500 : 0,
        });
        marker.bindPopup(
          `<strong>${index + 1}. ${xmlEscape(JENIS_LABEL[damage.jenis])}</strong><br/>${damage.panjangM.toLocaleString("id-ID")} m<br/>${xmlEscape(survey.namaSaluran)}`,
        );
        marker.on("click", (event) => {
          if (event.originalEvent) L.DomEvent.stopPropagation(event.originalEvent);
          const state = useFieldStore.getState();
          state.selectDamage(damage.id);
          if (state.view !== "survey" || state.activeId !== survey.id) state.openSurvey(survey.id);
        });
        marker.addTo(group);
      });
    }

    if (gps) {
      L.marker([gps.lat, gps.lng], {
        interactive: false,
        keyboard: false,
        icon: L.divIcon({
          className: "sda-gps",
          iconSize: [18, 18],
          iconAnchor: [9, 9],
        }),
      }).addTo(group);
    }

    if (tracking && gps && followRef.current) {
      map.panTo([gps.lat, gps.lng], { animate: true });
    }
    group.bringToFront();
  }, [surveys, gps, selectedDamageId, view, activeId, tracking, mapEpoch]);

  useEffect(() => {
    const map = mapRef.current;
    const L = leafletRef.current;
    if (!map || !L || mapEpoch === 0) return;
    const focus = view === "survey" ? surveys.find((survey) => survey.id === activeId) : null;
    const points = (focus ? [focus] : surveys).flatMap((survey) => [
      ...survey.track.map((point) => L.latLng(point.lat, point.lng)),
      ...survey.damages.map((point) => L.latLng(point.lat, point.lng)),
    ]);
    if (points.length === 0) {
      map.setView([BANJAR.lat, BANJAR.lng], 14);
      return;
    }
    if (points.length === 1) {
      map.setView(points[0], 17);
      return;
    }
    map.fitBounds(L.latLngBounds(points), { padding: [36, 36], maxZoom: 17 });
    // Fit when the map is ready or the user switches survey / view, not on every new vertex.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fitKey, mapEpoch]);

  useEffect(() => {
    if (tracking) followRef.current = true;
  }, [tracking]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    host.classList.toggle("is-drawing", mapTool === "track" || mapTool === "damage");
  }, [mapTool]);

  return (
    <div className="relative h-full min-h-0">
      <div ref={hostRef} className="absolute inset-0" />
      <div className="absolute top-3 left-3 z-20 flex overflow-hidden rounded-xl shadow-lift">
        {(
          [
            ["satelit", "Satelit"],
            ["hibrid", "Label"],
            ["jalan", "Jalan"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setBasemap(id)}
            className={cn(
              "min-h-11 px-3 text-sm font-semibold",
              basemap === id ? "bg-primary text-primary-ink" : "bg-surface text-ink",
            )}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="absolute top-3 right-3 z-20 flex flex-col gap-2">
        <MapButton label="Perbesar" onClick={() => mapRef.current?.zoomIn()}>
          +
        </MapButton>
        <MapButton label="Perkecil" onClick={() => mapRef.current?.zoomOut()}>
          −
        </MapButton>
        <MapButton
          label="Pusatkan ke Kota Banjar"
          onClick={() => {
            followRef.current = false;
            mapRef.current?.setView([BANJAR.lat, BANJAR.lng], 14);
          }}
        >
          ⌂
        </MapButton>
      </div>
      {mapTool !== "none" && view === "survey" && (
        <p className="absolute right-3 bottom-3 left-3 z-20 rounded-xl bg-ink/92 px-3 py-2 text-center text-sm font-semibold text-primary-ink">
          {mapTool === "track"
            ? "Ketuk citra untuk menambah titik jejak saluran."
            : "Ketuk citra untuk menaruh titik kerusakan."}
        </p>
      )}
    </div>
  );
}

function MapButton({
  children,
  label,
  onClick,
}: {
  children: string;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="grid size-11 place-items-center rounded-xl bg-surface text-lg font-semibold text-ink shadow-lift"
    >
      {children}
    </button>
  );
}
