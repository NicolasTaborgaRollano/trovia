import {
  useEffect,
  useRef,
  useState,
} from "react";

interface MapPoint {
  latitude: number;
  longitude: number;
}

interface AddressPickerMapProps {
  value?: MapPoint | null;

  onChange: (
    point: MapPoint
  ) => void;
}

function ensureLeafletCss() {
  if (
    typeof document === "undefined"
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

export default function AddressPickerMap({
  value,
  onChange,
}: AddressPickerMapProps) {
  const mapElementRef =
    useRef<HTMLDivElement | null>(
      null
    );

  const mapRef =
    useRef<
      import("leaflet").Map | null
    >(null);

  const markerRef =
    useRef<
      import("leaflet").CircleMarker | null
    >(null);

  const onChangeRef =
    useRef(onChange);

  const [
    locating,
    setLocating,
  ] = useState(false);

  const [
    locationError,
    setLocationError,
  ] = useState<string | null>(
    null
  );

  useEffect(() => {
    onChangeRef.current =
      onChange;
  }, [onChange]);

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      typeof document === "undefined"
    ) {
      return;
    }

    let cancelled = false;

    async function createMap() {
      ensureLeafletCss();

      const L =
        await import(
          "leaflet"
        );

      if (
        cancelled ||
        !mapElementRef.current
      ) {
        return;
      }

      if (mapRef.current) {
        mapRef.current.remove();

        mapRef.current =
          null;
      }

      const initialCenter:
        [number, number] =
        value
          ? [
              value.latitude,
              value.longitude,
            ]
          : [0, 0];

      const initialZoom =
        value
          ? 17
          : 2;

      const map =
        L.map(
          mapElementRef.current,
          {
            zoomControl: true,
            attributionControl:
              true,
          }
        );

      mapRef.current =
        map;

      map.setView(
        initialCenter,
        initialZoom
      );

      L.tileLayer(
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
          attribution:
            "&copy; OpenStreetMap contributors",

          maxZoom: 19,
        }
      ).addTo(map);

      map.on(
        "click",
        (event: import("leaflet").LeafletMouseEvent) => {
          const point = {
            latitude:
              event.latlng.lat,

            longitude:
              event.latlng.lng,
          };

          onChangeRef.current(
            point
          );
        }
      );

      window.setTimeout(
        () => {
          if (
            !cancelled &&
            mapRef.current
          ) {
            mapRef.current.invalidateSize();
          }
        },
        0
      );
    }

    createMap();

    return () => {
      cancelled = true;

      markerRef.current =
        null;

      if (mapRef.current) {
        mapRef.current.remove();

        mapRef.current =
          null;
      }
    };
  }, []);

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      !mapRef.current
    ) {
      return;
    }

    let cancelled = false;

    async function updateMarker() {
      const map =
        mapRef.current;

      if (!map) {
        return;
      }

      const L =
        await import(
          "leaflet"
        );

      if (
        cancelled ||
        !mapRef.current
      ) {
        return;
      }

      if (markerRef.current) {
        markerRef.current.remove();

        markerRef.current =
          null;
      }

      if (!value) {
        return;
      }

      const marker =
        L.circleMarker(
          [
            value.latitude,
            value.longitude,
          ],
          {
            radius: 11,

            color:
              "#7137FF",

            weight: 4,

            fillColor:
              "#FFFFFF",

            fillOpacity: 1,
          }
        );

      marker.addTo(
        mapRef.current
      );

      markerRef.current =
        marker;

      mapRef.current.setView(
        [
          value.latitude,
          value.longitude,
        ],
        17
      );
    }

    updateMarker();

    return () => {
      cancelled = true;
    };
  }, [
    value?.latitude,
    value?.longitude,
  ]);

  function handleUseLocation() {
    if (
      typeof navigator ===
        "undefined" ||
      !navigator.geolocation
    ) {
      setLocationError(
        "La ubicación no está disponible en este dispositivo."
      );

      return;
    }

    setLocating(true);
    setLocationError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        onChange({
          latitude:
            position.coords.latitude,

          longitude:
            position.coords.longitude,
        });

        setLocating(false);
      },

      (error) => {
        console.error(
          "Error obteniendo ubicación:",
          error
        );

        setLocationError(
          "No se pudo obtener tu ubicación. Puedes marcarla manualmente en el mapa."
        );

        setLocating(false);
      },

      {
        enableHighAccuracy: true,

        timeout: 10000,

        maximumAge: 30000,
      }
    );
  }

  return (
    <div
      style={{
        width: "100%",
      }}
    >
      <div
        style={{
          position: "relative",

          width: "100%",

          height: 300,

          overflow: "hidden",

          borderRadius: 18,

          border:
            "1px solid #E5E5EA",

          background:
            "#F2F1FF",
        }}
      >
        <div
          ref={mapElementRef}
          style={{
            width: "100%",

            height: "100%",
          }}
        />

        <button
          type="button"
          disabled={locating}
          onClick={
            handleUseLocation
          }
          style={{
            position: "absolute",

            zIndex: 1000,

            right: 12,
            top: 12,

            minHeight: 40,

            padding:
              "0 14px",

            border: "none",

            borderRadius: 12,

            background:
              "#FFFFFF",

            boxShadow:
              "0 3px 12px rgba(0,0,0,0.15)",

            fontSize: 12,

            fontWeight: 700,

            cursor: locating
              ? "default"
              : "pointer",

            opacity: locating
              ? 0.65
              : 1,
          }}
        >
          {locating
            ? "Ubicando..."
            : "Usar mi ubicación"}
        </button>
      </div>

      <div
        style={{
          marginTop: 8,

          fontSize: 11,

          lineHeight:
            "16px",

          opacity: 0.65,
        }}
      >
        {value
          ? "Ubicación seleccionada. Puedes tocar otro punto del mapa para cambiarla."
          : "Toca el mapa para marcar el punto exacto de entrega."}
      </div>

      {locationError ? (
        <div
          style={{
            marginTop: 7,

            fontSize: 11,

            lineHeight:
              "16px",

            color:
              "#B42318",
          }}
        >
          {locationError}
        </div>
      ) : null}
    </div>
  );
}