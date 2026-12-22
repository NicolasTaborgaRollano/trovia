import {
  useEffect,
  useRef,
} from "react";

interface ComercioMapProps {
  latitude: number;

  longitude: number;

  nombre?: string;

  direccion?: string | null;
}

interface LeafletMap {
  setView(
    center: [number, number],
    zoom: number
  ): LeafletMap;

  remove(): void;

  invalidateSize(): void;
}

interface LeafletCircleMarker {
  addTo(
    map: LeafletMap
  ): LeafletCircleMarker;

  remove(): void;

  bindPopup(
    content: string
  ): LeafletCircleMarker;

  openPopup(): LeafletCircleMarker;
}

interface LeafletModule {
  map(
    element: HTMLElement,
    options?: {
      zoomControl?: boolean;

      attributionControl?: boolean;
    }
  ): LeafletMap;

  tileLayer(
    url: string,
    options?: {
      attribution?: string;

      maxZoom?: number;
    }
  ): {
    addTo(
      map: LeafletMap
    ): void;
  };

  circleMarker(
    center: [number, number],
    options?: {
      radius?: number;

      color?: string;

      weight?: number;

      fillColor?: string;

      fillOpacity?: number;
    }
  ): LeafletCircleMarker;
}

function ensureLeafletCss() {
  if (
    typeof document ===
    "undefined"
  ) {
    return;
  }

  const existing =
    document.getElementById(
      "trovia-leaflet-css"
    );

  if (existing) {
    return;
  }

  const link =
    document.createElement(
      "link"
    );

  link.id =
    "trovia-leaflet-css";

  link.rel =
    "stylesheet";

  link.href =
    "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";

  document.head.appendChild(
    link
  );
}

export default function ComercioMap({
  latitude,
  longitude,
  nombre,
  direccion,
}: ComercioMapProps) {
  const mapElementRef =
    useRef<HTMLDivElement | null>(
      null
    );

  const mapRef =
    useRef<LeafletMap | null>(
      null
    );

  const markerRef =
    useRef<
      LeafletCircleMarker | null
    >(null);

  useEffect(() => {
    if (
      typeof window ===
      "undefined" ||
      typeof document ===
      "undefined"
    ) {
      return;
    }

    if (
      !mapElementRef.current
    ) {
      return;
    }

    let cancelled =
      false;

    async function createMap() {
      ensureLeafletCss();

      const leaflet =
        (await import(
          "leaflet"
        )) as unknown as LeafletModule;

      if (
        cancelled ||
        !mapElementRef.current
      ) {
        return;
      }

      if (
        mapRef.current
      ) {
        mapRef.current.remove();

        mapRef.current =
          null;
      }

      markerRef.current =
        null;

      const map =
        leaflet.map(
          mapElementRef.current,
          {
            zoomControl:
              true,

            attributionControl:
              true,
          }
        );

      mapRef.current =
        map;

      map.setView(
        [
          latitude,
          longitude,
        ],
        17
      );

      leaflet
        .tileLayer(
          "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
          {
            attribution:
              "&copy; OpenStreetMap contributors",

            maxZoom:
              19,
          }
        )
        .addTo(map);

      const marker =
        leaflet.circleMarker(
          [
            latitude,
            longitude,
          ],
          {
            radius:
              11,

            color:
              "#7137FF",

            weight:
              4,

            fillColor:
              "#FFFFFF",

            fillOpacity:
              1,
          }
        );

      const popupTitle =
        nombre ??
        "Comercio";

      const popupAddress =
        direccion
          ? `<br/><span style="font-size:12px;color:#666;">${direccion}</span>`
          : "";

      marker
        .bindPopup(
          `<strong>${popupTitle}</strong>${popupAddress}`
        )
        .addTo(map)
        .openPopup();

      markerRef.current =
        marker;

      window.setTimeout(
        () => {
          if (
            !cancelled &&
            mapRef.current
          ) {
            mapRef.current.invalidateSize();
          }
        },
        100
      );
    }

    createMap();

    return () => {
      cancelled = true;

      markerRef.current =
        null;

      if (
        mapRef.current
      ) {
        mapRef.current.remove();

        mapRef.current =
          null;
      }
    };
  }, [
    latitude,
    longitude,
    nombre,
    direccion,
  ]);

  return (
    <div
      style={{
        width:
          "100%",

        height:
          "100%",

        overflow:
          "hidden",
      }}
    >
      <div
        ref={
          mapElementRef
        }
        style={{
          width:
            "100%",

          height:
            "100%",
        }}
      />
    </div>
  );
}