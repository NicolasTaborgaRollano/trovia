import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import type {
  DeliveryMapPoint,
  DeliveryMapStore,
} from "./DeliveryMap.types";

export type {
  DeliveryMapPoint,
  DeliveryMapStore,
} from "./DeliveryMap.types";

interface DeliveryMapProps {
  destination?: DeliveryMapPoint | null;

  courier?: DeliveryMapPoint | null;

  stores?: DeliveryMapStore[];

  /*
   * Compatibilidad temporal.
   */
  store?: DeliveryMapPoint | null;

  destinationLabel?: string;

  courierLabel?: string;

  storeLabel?: string;

  controlsTopInset?: number;

  mapTopInset?: number;

  mapBottomInset?: number;
}

interface InternalMapPoint {
  type:
    | "store"
    | "courier"
    | "destination";

  latitude: number;

  longitude: number;

  label: string;

  id?: string;
}

interface OsrmResponse {
  code: string;

  routes?: Array<{
    geometry?: {
      type: "LineString";

      coordinates: Array<
        [number, number]
      >;
    };

    distance?: number;

    duration?: number;
  }>;
}

/*
 * =====================================================
 * SVG
 * =====================================================
 */

const STORE_ICON = `
  <svg
    viewBox="0 0 24 24"
    width="18"
    height="18"
    fill="none"
    stroke="currentColor"
    stroke-width="2.2"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <path d="M3 9l2-5h14l2 5" />
    <path d="M5 13v7h14v-7" />
    <path d="M9 20v-6h6v6" />
    <path d="M3 9a3 3 0 0 0 6 0" />
    <path d="M9 9a3 3 0 0 0 6 0" />
    <path d="M15 9a3 3 0 0 0 6 0" />
  </svg>
`;

const BIKE_ICON = `
  <svg
    viewBox="0 0 24 24"
    width="18"
    height="18"
    fill="none"
    stroke="currentColor"
    stroke-width="2.2"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <circle cx="5.5" cy="17.5" r="3.5" />
    <circle cx="18.5" cy="17.5" r="3.5" />
    <path d="M5.5 17.5 9 10h4l2 4" />
    <path d="M9 10 7.5 7.5" />
    <path d="M13 10l2-3h2" />
    <path d="M10 17.5h5" />
  </svg>
`;

const DESTINATION_ICON = `
  <svg
    viewBox="0 0 24 24"
    width="18"
    height="18"
    fill="none"
    stroke="currentColor"
    stroke-width="2.2"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <path d="M6 8.5 12 3l6 5.5" />
    <path d="M5 9v11h14V9" />
    <path d="M9 20v-6h6v6" />
  </svg>
`;

const LAYERS_ICON = `
  <svg
    viewBox="0 0 24 24"
    width="20"
    height="20"
    fill="none"
    stroke="currentColor"
    stroke-width="2.2"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <path d="m12 2 9 5-9 5-9-5 9-5Z"/>
    <path d="m3 12 9 5 9-5"/>
    <path d="m3 17 9 5 9-5"/>
  </svg>
`;

const LOCATION_ICON = `
  <svg
    viewBox="0 0 24 24"
    width="21"
    height="21"
    fill="none"
    stroke="currentColor"
    stroke-width="2.2"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <circle cx="12" cy="12" r="3" />
    <circle cx="12" cy="12" r="8" />
    <path d="M12 2v2" />
    <path d="M12 20v2" />
    <path d="M2 12h2" />
    <path d="M20 12h2" />
  </svg>
`;

/*
 * =====================================================
 * HELPERS
 * =====================================================
 */

function isValidPoint(
  point?: DeliveryMapPoint | null
): point is DeliveryMapPoint {
  if (!point) {
    return false;
  }

  return (
    Number.isFinite(
      point.latitude
    ) &&
    Number.isFinite(
      point.longitude
    ) &&
    point.latitude >= -90 &&
    point.latitude <= 90 &&
    point.longitude >= -180 &&
    point.longitude <= 180
  );
}

function sameCoordinates(
  first: DeliveryMapPoint,
  second: DeliveryMapPoint
) {
  return (
    first.latitude ===
      second.latitude &&
    first.longitude ===
      second.longitude
  );
}

function escapeHtml(
  value: string
) {
  return value
    .replace(
      /&/g,
      "&amp;"
    )
    .replace(
      /</g,
      "&lt;"
    )
    .replace(
      />/g,
      "&gt;"
    )
    .replace(
      /"/g,
      "&quot;"
    )
    .replace(
      /'/g,
      "&#039;"
    );
}

/*
 * =====================================================
 * CSS
 * =====================================================
 */

function ensureLeafletCss() {
  if (
    typeof document ===
    "undefined"
  ) {
    return;
  }

  /*
   * CSS oficial Leaflet.
   */
  const existingCss =
    document.getElementById(
      "trovia-leaflet-css"
    );

  if (!existingCss) {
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

  /*
   * CSS Trovia.
   */
  const existingOverrides =
    document.getElementById(
      "trovia-delivery-map-css"
    );

  if (
    existingOverrides
  ) {
    return;
  }

  const style =
    document.createElement(
      "style"
    );

  style.id =
    "trovia-delivery-map-css";

  style.textContent = `
    /*
     * =============================================
     * MAPA
     * =============================================
     */

    .trovia-delivery-map {
      width: 100%;
      height: 100%;

      position: relative;

      overflow: hidden;

      background: #F2F1FF;
    }

    /*
     * =============================================
     * POSICIÓN DE CONTROLES
     * =============================================
     *
     * IMPORTANTE:
     *
     * selector:
     * debajo de Pedido recibido
     *
     * ubicación y zoom:
     * arriba del TrackingBottomSheet
     */

    .trovia-delivery-map
    .leaflet-top.leaflet-right {
      top: 155px !important;
    }

    .trovia-delivery-map
    .leaflet-bottom.leaflet-left {
      bottom: 245px !important;
    }

    .trovia-delivery-map
    .leaflet-bottom.leaflet-right {
      bottom: 245px !important;
    }

    /*
     * =============================================
     * ATRIBUCIÓN
     * =============================================
     */

    .trovia-delivery-map
    .leaflet-control-attribution {
      margin-right: 5px !important;
      margin-bottom: 5px !important;

      padding: 2px 5px !important;

      font-size: 7px !important;
      line-height: 10px !important;

      border-radius: 6px !important;

      color: #777782 !important;

      background:
        rgba(
          255,
          255,
          255,
          0.80
        ) !important;

      box-shadow:
        0 1px 4px
        rgba(
          0,
          0,
          0,
          0.08
        ) !important;

      white-space: nowrap !important;

      max-width:
        calc(
          100vw - 90px
        ) !important;
    }

    .trovia-delivery-map
    .leaflet-control-attribution a {
      color: #666670 !important;

      text-decoration:
        none !important;
    }

    /*
     * La atribución NO debe subir 245px
     * junto al control de zoom.
     */
    .trovia-delivery-map
    .leaflet-control-attribution {
      position: fixed !important;

      right: 0 !important;
      bottom: 0 !important;
    }

    /*
     * =============================================
     * CONTROL BASE
     * =============================================
     */

    .trovia-map-control {
      border: 0 !important;

      background:
        rgba(
          255,
          255,
          255,
          0.97
        );

      border-radius: 14px;

      box-shadow:
        0 4px 16px
        rgba(
          27,
          20,
          50,
          0.14
        );

      overflow: hidden;

      -webkit-backdrop-filter:
        blur(12px);

      backdrop-filter:
        blur(12px);
    }

    /*
     * =============================================
     * ZOOM
     * =============================================
     */

    .trovia-zoom-control {
      width: 42px;

      display: flex;

      flex-direction: column;
    }

    .trovia-zoom-button {
      width: 42px;
      height: 42px;

      border: 0;

      outline: none;

      display: flex;

      align-items: center;

      justify-content: center;

      cursor: pointer;

      font-size: 25px;

      font-weight: 500;

      line-height: 1;

      color: #181721;

      background:
        rgba(
          255,
          255,
          255,
          0.98
        );

      -webkit-tap-highlight-color:
        transparent;
    }

    .trovia-zoom-button +
    .trovia-zoom-button {
      border-top:
        1px solid
        #EBE9F0;
    }

    .trovia-zoom-button:active {
      background:
        #F2F1FF;
    }

    /*
     * =============================================
     * UBICACIÓN
     * =============================================
     */

    .trovia-location-button {
      width: 44px;
      height: 44px;

      border: 0;

      outline: none;

      border-radius: 50%;

      display: flex;

      align-items: center;

      justify-content: center;

      cursor: pointer;

      color: #171620;

      background:
        rgba(
          255,
          255,
          255,
          0.98
        );

      box-shadow:
        0 4px 16px
        rgba(
          27,
          20,
          50,
          0.14
        );

      -webkit-tap-highlight-color:
        transparent;
    }

    .trovia-location-button:active {
      transform:
        scale(
          0.96
        );
    }

    .trovia-location-button.loading {
      opacity:
        0.55;
    }

    /*
     * =============================================
     * CAPAS
     * =============================================
     */

    .trovia-layers-wrapper {
      display: flex;

      flex-direction: column;

      align-items: flex-end;

      gap: 7px;
    }

    .trovia-layers-toggle {
      width: 42px;
      height: 42px;

      border: 0;

      outline: none;

      border-radius: 14px;

      display: flex;

      align-items: center;

      justify-content: center;

      cursor: pointer;

      color: #181721;

      background:
        rgba(
          255,
          255,
          255,
          0.97
        );

      box-shadow:
        0 4px 16px
        rgba(
          27,
          20,
          50,
          0.14
        );

      -webkit-tap-highlight-color:
        transparent;
    }

    .trovia-layers-panel {
      min-width: 116px;

      padding: 6px;

      display: none;

      flex-direction: column;

      border-radius: 14px;

      background:
        rgba(
          255,
          255,
          255,
          0.97
        );

      box-shadow:
        0 4px 18px
        rgba(
          27,
          20,
          50,
          0.15
        );

      -webkit-backdrop-filter:
        blur(12px);

      backdrop-filter:
        blur(12px);
    }

    .trovia-layers-panel.open {
      display: flex;
    }

    .trovia-layer-button {
      min-height: 35px;

      padding:
        0 11px;

      border: 0;

      outline: none;

      border-radius: 10px;

      cursor: pointer;

      font-size: 11px;

      font-weight: 600;

      text-align: left;

      color: #73717F;

      background:
        transparent;

      -webkit-tap-highlight-color:
        transparent;
    }

    .trovia-layer-button.active {
      color: #5A19E6;

      background:
        #F0EDFF;
    }

    /*
     * =============================================
     * MARKER CON TARJETA
     * =============================================
     */

    .trovia-marker {
      position: relative;

      width: 180px;
      height: 82px;

      display: flex;

      flex-direction: column;

      align-items: center;

      pointer-events: none;
    }

    .trovia-marker-card {
      max-width: 175px;

      min-width: 120px;

      height: 48px;

      padding:
        0 11px;

      display: flex;

      align-items: center;

      border-radius: 13px;

      color: #171620;

      background:
        rgba(
          255,
          255,
          255,
          0.97
        );

      box-shadow:
        0 4px 15px
        rgba(
          27,
          20,
          50,
          0.16
        );

      -webkit-backdrop-filter:
        blur(10px);

      backdrop-filter:
        blur(10px);
    }

    .trovia-marker-card-icon {
      width: 30px;
      height: 30px;

      flex-shrink: 0;

      border-radius: 9px;

      display: flex;

      align-items: center;

      justify-content: center;

      margin-right: 8px;

      color: #5A19E6;

      background:
        #F0EDFF;
    }

    .trovia-marker-card-content {
      min-width: 0;

      flex: 1;
    }

    .trovia-marker-title {
      overflow: hidden;

      font-size: 11px;

      line-height: 14px;

      font-weight: 700;

      color: #171620;

      white-space: nowrap;

      text-overflow: ellipsis;
    }

    .trovia-marker-subtitle {
      margin-top: 1px;

      font-size: 8px;

      line-height: 11px;

      color: #767480;
    }

    /*
     * PIN
     */

    .trovia-marker-pin {
      width: 28px;
      height: 28px;

      margin-top: -1px;

      border:
        5px solid white;

      border-radius:
        50%;

      display: flex;

      align-items: center;

      justify-content: center;

      background:
        #5A19E6;

      box-shadow:
        0 3px 10px
        rgba(
          51,
          20,
          132,
          0.25
        );
    }

    .trovia-marker-pin-inner {
      width: 7px;
      height: 7px;

      border-radius:
        50%;

      background:
        white;
    }

    /*
     * DESTINO CUADRADO
     */

    .trovia-marker.destination
    .trovia-marker-pin {
      border-radius: 50%;

      border: 4px solid #FFFFFF
      
      background: #5A19E6;
    }

    .trovia-marker.destination
    .trovia-marker-pin-inner {
      display: none;
    }

    /*
     * =============================================
     * MARCADOR COMPACTO
     * =============================================
     */

    .trovia-compact-marker {
      width: 34px;
      height: 34px;

      border-radius:
        50%;

      border:
        4px solid white;

      display: flex;

      align-items: center;

      justify-content: center;

      color: white;

      background:
        #171717;

      box-shadow:
        0 3px 10px
        rgba(
          0,
          0,
          0,
          0.24
        );
    }

    /*
     * =============================================
     * UBICACIÓN USUARIO
     * =============================================
     */

    .trovia-user-location {
      width: 18px;
      height: 18px;

      border:
        4px solid white;

      border-radius:
        50%;

      background:
        #3478F6;

      box-shadow:
        0 2px 9px
        rgba(
          52,
          120,
          246,
          0.45
        );
    }

    /*
     * =============================================
     * POPUP
     * =============================================
     */

    .trovia-delivery-map
    .leaflet-popup-content-wrapper {
      border-radius:
        12px;

      box-shadow:
        0 4px 18px
        rgba(
          27,
          20,
          50,
          0.16
        );
    }

    .trovia-delivery-map
    .leaflet-popup-content {
      margin:
        10px 12px;

      font-size:
        11px;

      line-height:
        15px;
    }

    /*
     * =============================================
     * MÁRGENES
     * =============================================
     */

    .trovia-delivery-map
    .leaflet-top
    .leaflet-control {
      margin-top:
        10px;
    }

    .trovia-delivery-map
    .leaflet-right
    .leaflet-control {
      margin-right:
        10px;
    }

    .trovia-delivery-map
    .leaflet-bottom
    .leaflet-control {
      margin-bottom:
        10px;
    }

    .trovia-delivery-map
    .leaflet-left
    .leaflet-control {
      margin-left:
        10px;
    }
  `;

  document.head.appendChild(
    style
  );
}

/*
 * =====================================================
 * POPUP
 * =====================================================
 */

function createPopupElement(
  text: string
) {
  const element =
    document.createElement(
      "strong"
    );

  element.textContent =
    text;

  return element;
}

/*
 * =====================================================
 * MARKERS
 * =====================================================
 */

function getPointIcon(
  point: InternalMapPoint
) {
  if (
    point.type ===
    "courier"
  ) {
    return BIKE_ICON;
  }

  if (
    point.type ===
    "destination"
  ) {
    return DESTINATION_ICON;
  }

  return STORE_ICON;
}

function getPointSubtitle(
  point: InternalMapPoint,
  primaryStore: boolean
) {
  if (
    point.type ===
    "courier"
  ) {
    return "Repartidor";
  }

  if (
    point.type ===
    "destination"
  ) {
    return "Destino";
  }

  if (
    primaryStore
  ) {
    return "Origen";
  }

  return "Tienda";
}

function createCardMarkerHtml(
  point: InternalMapPoint,
  primaryStore: boolean
) {
  const safeLabel =
    escapeHtml(
      point.label
    );

  const subtitle =
    getPointSubtitle(
      point,
      primaryStore
    );

  const icon =
    getPointIcon(
      point
    );

  return `
    <div
      class="
        trovia-marker
        ${point.type}
      "
    >
      <div
        class="
          trovia-marker-card
        "
      >
        <div
          class="
            trovia-marker-card-icon
          "
        >
          ${icon}
        </div>

        <div
          class="
            trovia-marker-card-content
          "
        >
          <div
            class="
              trovia-marker-title
            "
          >
            ${safeLabel}
          </div>

          <div
            class="
              trovia-marker-subtitle
            "
          >
            ${subtitle}
          </div>
        </div>
      </div>

      <div
        class="
          trovia-marker-pin
        "
      >
        <div
          class="
            trovia-marker-pin-inner
          "
        ></div>
      </div>
    </div>
  `;
}

function createCompactMarkerHtml() {
  return `
    <div
      class="
        trovia-compact-marker
      "
    >
      ${STORE_ICON}
    </div>
  `;
}

/*
 * =====================================================
 * OSRM
 * =====================================================
 */

async function getRoadRoute(
  origin: DeliveryMapPoint,
  destination: DeliveryMapPoint
): Promise<
  [number, number][] | null
> {
  try {
    const coordinates =
      `${origin.longitude},${origin.latitude};` +
      `${destination.longitude},${destination.latitude}`;

    const url =
      `https://router.project-osrm.org/route/v1/driving/${coordinates}` +
      "?overview=full&geometries=geojson&steps=false";

    const response =
      await fetch(
        url
      );

    if (
      !response.ok
    ) {
      console.warn(
        "OSRM respondió:",
        response.status
      );

      return null;
    }

    const data =
      (await response.json()) as OsrmResponse;

    const geometry =
      data.routes?.[0]
        ?.geometry;

    if (
      data.code !==
        "Ok" ||
      !geometry ||
      geometry.coordinates
        .length < 2
    ) {
      return null;
    }

    return geometry.coordinates.map(
      ([
        longitude,
        latitude,
      ]) => [
        latitude,
        longitude,
      ]
    );
  } catch (error) {
    console.warn(
      "No se pudo obtener la ruta real:",
      error
    );

    return null;
  }
}

/*
 * =====================================================
 * COMPONENTE
 * =====================================================
 */

export default function DeliveryMap({
  destination,

  courier,

  stores = [],

  store,

  destinationLabel =
    "Dirección de entrega",

  courierLabel =
    "Repartidor",

  storeLabel =
    "Tienda",

  mapTopInset = 100,

  mapBottomInset = 190,
}: DeliveryMapProps) {
  const mapElementRef =
    useRef<HTMLDivElement | null>(
      null
    );

  const mapRef =
    useRef<
      import("leaflet").Map | null
    >(null);

  const overlayGroupRef =
    useRef<
      import("leaflet").LayerGroup | null
    >(null);

  /*
   * Evita que polling resetee cámara.
   */
  const initialViewAppliedRef =
    useRef(
      false
    );

  const routeViewAppliedRef =
    useRef(
      false
    );

  const courierRouteViewAppliedRef =
    useRef(
      false
    );

  const [
    mapReady,
    setMapReady,
  ] =
    useState(
      false
    );

  /*
   * ===================================================
   * VALIDACIÓN
   * ===================================================
   */

  const validDestination =
    isValidPoint(
      destination
    )
      ? destination
      : null;

  const validCourier =
    isValidPoint(
      courier
    )
      ? courier
      : null;

  const validLegacyStore =
    isValidPoint(
      store
    )
      ? store
      : null;

  /*
   * ===================================================
   * TIENDAS
   * ===================================================
   */

  const validStores =
    useMemo(
      () => {
        const result:
          DeliveryMapStore[] = [];

        for (
          const candidate of
            stores
        ) {
          if (
            !isValidPoint(
              candidate
            )
          ) {
            continue;
          }

          const duplicated =
            result.some(
              (
                current
              ) =>
                (
                  candidate.id &&
                  current.id ===
                    candidate.id
                ) ||
                sameCoordinates(
                  current,
                  candidate
                )
            );

          if (
            !duplicated
          ) {
            result.push(
              candidate
            );
          }
        }

        if (
          validLegacyStore
        ) {
          const duplicated =
            result.some(
              (
                current
              ) =>
                sameCoordinates(
                  current,
                  validLegacyStore
                )
            );

          if (
            !duplicated
          ) {
            result.push({
              latitude:
                validLegacyStore.latitude,

              longitude:
                validLegacyStore.longitude,

              label:
                storeLabel,
            });
          }
        }

        return result;
      },
      [
        stores,
        validLegacyStore,
        storeLabel,
      ]
    );

  /*
   * ===================================================
   * PUNTOS
   * ===================================================
   */

  const points =
    useMemo(
      () => {
        const result:
          InternalMapPoint[] = [];

        for (
          const currentStore of
            validStores
        ) {
          result.push({
            type:
              "store",

            id:
              currentStore.id,

            latitude:
              currentStore.latitude,

            longitude:
              currentStore.longitude,

            label:
              currentStore.label ||
              storeLabel,
          });
        }

        if (
          validCourier
        ) {
          result.push({
            type:
              "courier",

            latitude:
              validCourier.latitude,

            longitude:
              validCourier.longitude,

            label:
              courierLabel,
          });
        }

        if (
          validDestination
        ) {
          result.push({
            type:
              "destination",

            latitude:
              validDestination.latitude,

            longitude:
              validDestination.longitude,

            label:
              destinationLabel,
          });
        }

        return result;
      },
      [
        validStores,
        validCourier,
        validDestination,
        storeLabel,
        courierLabel,
        destinationLabel,
      ]
    );

  /*
   * ===================================================
   * RUTA
   * ===================================================
   */

  const routeEndpoints =
    useMemo(
      () => {
        if (
          !validDestination
        ) {
          return null;
        }

        /*
         * Repartidor real:
         * repartidor -> cliente.
         */
        if (
          validCourier
        ) {
          return {
            origin:
              validCourier,

            destination:
              validDestination,
          };
        }

        /*
         * Sin repartidor:
         * una sola tienda -> cliente.
         */
        if (
          validStores.length ===
            1
        ) {
          return {
            origin:
              validStores[0],

            destination:
              validDestination,
          };
        }

        /*
         * Varias tiendas:
         * no inventamos recorrido.
         */
        return null;
      },
      [
        validCourier,
        validDestination,
        validStores,
      ]
    );

  const hasPoints =
    points.length > 0;

  /*
   * ===================================================
   * KEYS
   * ===================================================
   */

  const pointsKey =
    useMemo(
      () =>
        JSON.stringify(
          points.map(
            (
              point
            ) => ({
              type:
                point.type,

              id:
                point.id ??
                null,

              latitude:
                point.latitude,

              longitude:
                point.longitude,

              label:
                point.label,
            })
          )
        ),
      [
        points,
      ]
    );

  const routeKey =
    useMemo(
      () => {
        if (
          !routeEndpoints
        ) {
          return "no-route";
        }

        return [
          routeEndpoints
            .origin
            .latitude,

          routeEndpoints
            .origin
            .longitude,

          routeEndpoints
            .destination
            .latitude,

          routeEndpoints
            .destination
            .longitude,
        ].join(
          ":"
        );
      },
      [
        routeEndpoints,
      ]
    );

  /*
   * ===================================================
   * REFS
   * ===================================================
   */

  const pointsRef =
    useRef(
      points
    );

  pointsRef.current =
    points;

  const routeEndpointsRef =
    useRef(
      routeEndpoints
    );

  routeEndpointsRef.current =
    routeEndpoints;

  /*
   * ===================================================
   * CREAR MAPA
   * ===================================================
   */

  useEffect(
    () => {
      if (
        !hasPoints ||
        typeof window ===
          "undefined" ||
        typeof document ===
          "undefined"
      ) {
        return;
      }

      let cancelled =
        false;

      let resizeTimer:
        number | null =
        null;

      async function createMap() {
        ensureLeafletCss();

        /*
         * IMPORT DINÁMICO.
         *
         * No cambiar por import
         * estático.
         */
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

        if (
          mapRef.current
        ) {
          return;
        }

        const map =
          L.map(
            mapElementRef.current,
            {
              /*
               * Controles propios.
               */
              zoomControl:
                false,

              attributionControl:
                true,

              /*
               * Safari / Expo Web.
               */
              zoomAnimation:
                false,

              fadeAnimation:
                false,

              markerZoomAnimation:
                false,

              dragging:
                true,

              touchZoom:
                true,

              doubleClickZoom:
                true,

              scrollWheelZoom:
                true,

              boxZoom:
                true,

              keyboard:
                true,

              preferCanvas:
                true,
            }
          );

        /*
         * =================================================
         * CENTRO INMEDIATO
         * =================================================
         *
         * Evita:
         *
         * Set map center and zoom first.
         */

        const initialPoints =
          pointsRef.current;

        if (
          initialPoints.length ===
            1
        ) {
          map.setView(
            [
              initialPoints[0]
                .latitude,

              initialPoints[0]
                .longitude,
            ],
            16,
            {
              animate:
                false,
            }
          );
        } else if (
          initialPoints.length >
            1
        ) {
          const initialBounds =
            L.latLngBounds(
              initialPoints.map(
                (
                  point
                ) => [
                  point.latitude,
                  point.longitude,
                ]
              )
            );

          map.fitBounds(
            initialBounds,
            {
              padding: [
                55,
                55,
              ],

              maxZoom:
                16,

              animate:
                false,
            }
          );
        }

        if (
          cancelled
        ) {
          map.remove();

          return;
        }

        mapRef.current =
          map;

        /*
         * =================================================
         * BASE MAPS
         * =================================================
         */

        const standardLayer =
          L.tileLayer(
            "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
            {
              attribution:
                "&copy; OpenStreetMap contributors",

              maxZoom:
                19,
            }
          );

        const satelliteLayer =
          L.tileLayer(
            "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
            {
              attribution:
                "Tiles &copy; Esri",

              maxZoom:
                19,
            }
          );

        standardLayer.addTo(
          map
        );

        let activeLayer:
          | "standard"
          | "satellite" =
          "standard";

        /*
         * =================================================
         * CAPAS TROVIA
         * =================================================
         */

        const overlayGroup =
          L.layerGroup().addTo(
            map
          );

        overlayGroupRef.current =
          overlayGroup;

        const userLocationGroup =
          L.layerGroup().addTo(
            map
          );

        /*
         * =================================================
         * SELECTOR MAPA
         * =================================================
         */

        const layersControl =
          new L.Control({
            position:
              "topright",
          });

        layersControl.onAdd =
          () => {
            const wrapper =
              L.DomUtil.create(
                "div",
                "trovia-layers-wrapper"
              );

            const toggle =
              L.DomUtil.create(
                "button",
                "trovia-layers-toggle",
                wrapper
              ) as HTMLButtonElement;

            toggle.type =
              "button";

            toggle.title =
              "Cambiar tipo de mapa";

            toggle.innerHTML =
              LAYERS_ICON;

            const panel =
              L.DomUtil.create(
                "div",
                "trovia-layers-panel",
                wrapper
              );

            const standardButton =
              L.DomUtil.create(
                "button",
                "trovia-layer-button active",
                panel
              ) as HTMLButtonElement;

            standardButton.type =
              "button";

            standardButton.textContent =
              "Estándar";

            const satelliteButton =
              L.DomUtil.create(
                "button",
                "trovia-layer-button",
                panel
              ) as HTMLButtonElement;

            satelliteButton.type =
              "button";

            satelliteButton.textContent =
              "Satélite";

            /*
             * El control no debe
             * mover el mapa.
             */
            L.DomEvent.disableClickPropagation(
              wrapper
            );

            L.DomEvent.disableScrollPropagation(
              wrapper
            );

            function updateButtons() {
              standardButton.classList.toggle(
                "active",
                activeLayer ===
                  "standard"
              );

              satelliteButton.classList.toggle(
                "active",
                activeLayer ===
                  "satellite"
              );
            }

            function setBaseLayer(
              layer:
                | "standard"
                | "satellite"
            ) {
              if (
                activeLayer ===
                layer
              ) {
                panel.classList.remove(
                  "open"
                );

                return;
              }

              if (
                layer ===
                "standard"
              ) {
                if (
                  map.hasLayer(
                    satelliteLayer
                  )
                ) {
                  map.removeLayer(
                    satelliteLayer
                  );
                }

                standardLayer.addTo(
                  map
                );
              } else {
                if (
                  map.hasLayer(
                    standardLayer
                  )
                ) {
                  map.removeLayer(
                    standardLayer
                  );
                }

                satelliteLayer.addTo(
                  map
                );
              }

              activeLayer =
                layer;

              updateButtons();

              panel.classList.remove(
                "open"
              );
            }

            toggle.addEventListener(
              "click",
              () => {
                panel.classList.toggle(
                  "open"
                );
              }
            );

            standardButton.addEventListener(
              "click",
              () => {
                setBaseLayer(
                  "standard"
                );
              }
            );

            satelliteButton.addEventListener(
              "click",
              () => {
                setBaseLayer(
                  "satellite"
                );
              }
            );

            return wrapper;
          };

        layersControl.addTo(
          map
        );

        /*
         * =================================================
         * ZOOM
         * =================================================
         */

        const zoomControl =
          new L.Control({
            position:
              "bottomright",
          });

        zoomControl.onAdd =
          () => {
            const container =
              L.DomUtil.create(
                "div",
                "trovia-map-control trovia-zoom-control"
              );

            const zoomIn =
              L.DomUtil.create(
                "button",
                "trovia-zoom-button",
                container
              ) as HTMLButtonElement;

            zoomIn.type =
              "button";

            zoomIn.title =
              "Acercar";

            zoomIn.textContent =
              "+";

            const zoomOut =
              L.DomUtil.create(
                "button",
                "trovia-zoom-button",
                container
              ) as HTMLButtonElement;

            zoomOut.type =
              "button";

            zoomOut.title =
              "Alejar";

            zoomOut.textContent =
              "−";

            L.DomEvent.disableClickPropagation(
              container
            );

            L.DomEvent.disableScrollPropagation(
              container
            );

            zoomIn.addEventListener(
              "click",
              () => {
                map.setZoom(
                  Math.min(
                    map.getZoom() +
                      1,

                    map.getMaxZoom()
                  ),
                  {
                    animate:
                      false,
                  }
                );
              }
            );

            zoomOut.addEventListener(
              "click",
              () => {
                map.setZoom(
                  Math.max(
                    map.getZoom() -
                      1,

                    map.getMinZoom()
                  ),
                  {
                    animate:
                      false,
                  }
                );
              }
            );

            return container;
          };

        zoomControl.addTo(
          map
        );

        /*
         * =================================================
         * MI UBICACIÓN
         * =================================================
         */

        const locationControl =
          new L.Control({
            position:
              "bottomleft",
          });

        locationControl.onAdd =
          () => {
            const button =
              L.DomUtil.create(
                "button",
                "trovia-location-button"
              ) as HTMLButtonElement;

            button.type =
              "button";

            button.title =
              "Mi ubicación";

            button.innerHTML =
              LOCATION_ICON;

            L.DomEvent.disableClickPropagation(
              button
            );

            L.DomEvent.disableScrollPropagation(
              button
            );

            button.addEventListener(
              "click",
              () => {
                if (
                  !navigator.geolocation
                ) {
                  console.warn(
                    "Geolocalización no disponible."
                  );

                  return;
                }

                if (
                  button.classList.contains(
                    "loading"
                  )
                ) {
                  return;
                }

                button.classList.add(
                  "loading"
                );

                navigator.geolocation.getCurrentPosition(
                  (
                    position
                  ) => {
                    button.classList.remove(
                      "loading"
                    );

                    const latitude =
                      position.coords
                        .latitude;

                    const longitude =
                      position.coords
                        .longitude;

                    const accuracy =
                      position.coords
                        .accuracy;

                    userLocationGroup.clearLayers();

                    /*
                     * Área de precisión.
                     */
                    if (
                      Number.isFinite(
                        accuracy
                      ) &&
                      accuracy >
                        0
                    ) {
                      L.circle(
                        [
                          latitude,
                          longitude,
                        ],
                        {
                          radius:
                            accuracy,

                          color:
                            "#3478F6",

                          weight:
                            1,

                          fillColor:
                            "#3478F6",

                          fillOpacity:
                            0.08,

                          opacity:
                            0.35,
                        }
                      ).addTo(
                        userLocationGroup
                      );
                    }

                    /*
                     * Punto azul.
                     */
                    const icon =
                      L.divIcon({
                        className:
                          "",

                        html: `
                          <div
                            class="
                              trovia-user-location
                            "
                          ></div>
                        `,

                        iconSize: [
                          18,
                          18,
                        ],

                        iconAnchor: [
                          9,
                          9,
                        ],
                      });

                    L.marker(
                      [
                        latitude,
                        longitude,
                      ],
                      {
                        icon,
                      }
                    )
                      .bindPopup(
                        createPopupElement(
                          "Tu ubicación"
                        )
                      )
                      .addTo(
                        userLocationGroup
                      );

                    map.setView(
                      [
                        latitude,
                        longitude,
                      ],
                      Math.max(
                        map.getZoom(),
                        16
                      ),
                      {
                        animate:
                          false,
                      }
                    );
                  },

                  (
                    error
                  ) => {
                    button.classList.remove(
                      "loading"
                    );

                    console.warn(
                      "No se pudo obtener la ubicación:",
                      error.message
                    );
                  },

                  {
                    enableHighAccuracy:
                      true,

                    timeout:
                      10000,

                    maximumAge:
                      30000,
                  }
                );
              }
            );

            return button;
          };

        locationControl.addTo(
          map
        );

        /*
         * =================================================
         * READY
         * =================================================
         */

        initialViewAppliedRef.current =
          false;

        setMapReady(
          true
        );

        resizeTimer =
          window.setTimeout(
            () => {
              if (
                cancelled ||
                mapRef.current !==
                  map
              ) {
                return;
              }

              map.invalidateSize(
                false
              );
            },
            0
          );
      }

      void createMap();

      return () => {
        cancelled =
          true;

        if (
          resizeTimer !==
          null
        ) {
          window.clearTimeout(
            resizeTimer
          );
        }

        const map =
          mapRef.current;

        setMapReady(
          false
        );

        overlayGroupRef.current =
          null;

        initialViewAppliedRef.current =
          false;

        if (
          map
        ) {
          map.stop();

          map.off();

          map.remove();

          mapRef.current =
            null;
        }
      };
    },
    [
      hasPoints,
    ]
  );

  /*
   * ===================================================
   * ACTUALIZAR RUTA Y MARCADORES
   * ===================================================
   */

  useEffect(
    () => {
      if (
        !mapReady ||
        !hasPoints
      ) {
        return;
      }

      let cancelled =
        false;

      async function updateLayers() {
        const map =
          mapRef.current;

        const group =
          overlayGroupRef.current;

        if (
          !map ||
          !group
        ) {
          return;
        }

        const L =
          await import(
            "leaflet"
          );

        if (
          cancelled ||
          mapRef.current !==
            map ||
          overlayGroupRef.current !==
            group
        ) {
          return;
        }

        const currentPoints =
          pointsRef.current;

        const currentRouteEndpoints =
          routeEndpointsRef.current;

        /*
         * =================================================
         * RUTA
         * =================================================
         */

        let roadRoute:
          | [number, number][]
          | null =
          null;

        if (
          currentRouteEndpoints
        ) {
          roadRoute =
            await getRoadRoute(
              currentRouteEndpoints
                .origin,

              currentRouteEndpoints
                .destination
            );
        }

        if (
          cancelled ||
          mapRef.current !==
            map ||
          overlayGroupRef.current !==
            group
        ) {
          return;
        }

        group.clearLayers();

        /*
         * =================================================
         * POLYLINE
         * =================================================
         */

        if (
          roadRoute &&
          roadRoute.length >=
            2
        ) {
          /*
           * Borde blanco.
           */
          const routeBorder =
            L.polyline(
              roadRoute,
              {
                color:
                  "#FFFFFF",

                weight:
                  10,

                opacity:
                  0.9,

                lineCap:
                  "round",

                lineJoin:
                  "round",
              }
            ).addTo(
              group
            );

          /*
           * Línea Trovia.
           */
          const routeLine =
            L.polyline(
              roadRoute,
              {
                color:
                  "#5A19E6",

                weight:
                  6,

                opacity:
                  0.98,

                lineCap:
                  "round",

                lineJoin:
                  "round",
              }
            ).addTo(
              group
            );

          routeLine.bringToBack();

          routeBorder.bringToBack();
        }

        /*
         * =================================================
         * MARKERS
         * =================================================
         */

        for (
          const point of
            currentPoints
        ) {
          const primaryStore =
            point.type ===
              "store" &&
            !validCourier &&
            validStores.length ===
              1;

          /*
           * Tarjeta grande:
           *
           * destino
           * courier
           * tienda principal
           */
          const showCard =
            point.type ===
              "destination" ||
            point.type ===
              "courier" ||
            primaryStore;

          let icon:
            import("leaflet").DivIcon;

          if (
            showCard
          ) {
            icon =
              L.divIcon({
                className:
                  "",

                html:
                  createCardMarkerHtml(
                    point,
                    primaryStore
                  ),

                iconSize: [
                  180,
                  82,
                ],

                iconAnchor: [
                  90,
                  76,
                ],

                popupAnchor: [
                  0,
                  -70,
                ],
              });
          } else {
            icon =
              L.divIcon({
                className:
                  "",

                html:
                  createCompactMarkerHtml(),

                iconSize: [
                  34,
                  34,
                ],

                iconAnchor: [
                  17,
                  17,
                ],

                popupAnchor: [
                  0,
                  -20,
                ],
              });
          }

          const marker =
            L.marker(
              [
                point.latitude,
                point.longitude,
              ],
              {
                icon,

                zIndexOffset:
                  point.type ===
                  "courier"
                    ? 700
                    : point.type ===
                        "destination"
                      ? 600
                      : 500,
              }
            );

          marker
            .bindPopup(
              createPopupElement(
                point.label
              )
            )
            .addTo(
              group
            );
        }

        /*
         * =================================================
         * ENCUADRE INICIAL
         * =================================================
         */

        if (
          !initialViewAppliedRef.current ||
          (currentRouteEndpoints &&
            (!routeViewAppliedRef.current ||
              (validCourier && !courierRouteViewAppliedRef.current)))
        ) {
          const size =
            map.getSize();

          /*
           * Espacio para Pedido recibido.
           */
          const topPadding =
            Math.min(mapTopInset, Math.max(80, size.y * 0.4));

          /*
           * Espacio para TrackingBottom.
           */
          const bottomPadding =
            Math.min(mapBottomInset, Math.max(100, size.y * 0.48));

          /*
           * Ruta real disponible.
           */
          if (
            roadRoute &&
            roadRoute.length >=
              2
          ) {
            const bounds =
              L.latLngBounds(
                roadRoute
              );

            map.fitBounds(
              bounds,
              {
                paddingTopLeft: [
                  48,
                  topPadding,
                ],

                paddingBottomRight: [
                  48,
                  bottomPadding,
                ],

                maxZoom:
                  16,

                animate:
                  false,
              }
            );
          }

          /*
           * Solo un punto.
           */
          else if (
            currentRouteEndpoints
          ) {
            const bounds =
              L.latLngBounds([
                [
                  currentRouteEndpoints.origin.latitude,
                  currentRouteEndpoints.origin.longitude,
                ],
                [
                  currentRouteEndpoints.destination.latitude,
                  currentRouteEndpoints.destination.longitude,
                ],
              ]);

            map.fitBounds(
              bounds,
              {
                paddingTopLeft: [48, topPadding],
                paddingBottomRight: [48, bottomPadding],
                maxZoom: 16,
                animate: false,
              }
            );
          }

          else if (
            currentPoints.length === 1
          ) {
            map.setView(
              [currentPoints[0].latitude, currentPoints[0].longitude],
              16,
              { animate: false }
            );
          }

          /*
           * Varios puntos sin ruta.
           */
          else if (
            currentPoints.length >
              1
          ) {
            const bounds =
              L.latLngBounds(
                currentPoints.map(
                  (
                    point
                  ) => [
                    point.latitude,
                    point.longitude,
                  ]
                )
              );

            map.fitBounds(
              bounds,
              {
                paddingTopLeft: [
                  48,
                  topPadding,
                ],

                paddingBottomRight: [
                  48,
                  bottomPadding,
                ],

                maxZoom:
                  16,

                animate:
                  false,
              }
            );
          }

          initialViewAppliedRef.current =
            true;

          if (currentRouteEndpoints) {
            routeViewAppliedRef.current = true;
          }

          if (validCourier) {
            courierRouteViewAppliedRef.current = true;
          }
        }

        /*
         * Expo Web.
         */
        window.setTimeout(
          () => {
            if (
              cancelled ||
              mapRef.current !==
                map
            ) {
              return;
            }

            map.invalidateSize(
              false
            );
          },
          0
        );
      }

      void updateLayers();

      return () => {
        cancelled =
          true;
      };
    },
    [
      mapReady,
      hasPoints,
      pointsKey,
      routeKey,
      validCourier,
      validStores.length,
    ]
  );

  /*
   * ===================================================
   * SIN PUNTOS
   * ===================================================
   */

  if (
    !hasPoints
  ) {
    return (
      <div
        style={{
          width:
            "100%",

          height:
            "100%",

          minHeight:
            280,

          display:
            "flex",

          alignItems:
            "center",

          justifyContent:
            "center",

          padding:
            24,

          boxSizing:
            "border-box",

          background:
            "#F2F1FF",
        }}
      >
        <div
          style={{
            maxWidth:
              280,

            padding:
              16,

            borderRadius:
              16,

            background:
              "rgba(255,255,255,0.96)",

            textAlign:
              "center",

            boxShadow:
              "0 4px 16px rgba(27,20,50,0.10)",
          }}
        >
          <div
            style={{
              fontSize:
                14,

              fontWeight:
                700,

              marginBottom:
                5,
            }}
          >
            Ubicación pendiente
          </div>

          <div
            style={{
              fontSize:
                11,

              lineHeight:
                "16px",

              opacity:
                0.65,
            }}
          >
            El mapa aparecerá cuando
            exista una ubicación real
            para la tienda, entrega o
            repartidor.
          </div>
        </div>
      </div>
    );
  }

  /*
   * ===================================================
   * MAPA
   * ===================================================
   */

  return (
    <div
      className="trovia-delivery-map"
      ref={
        mapElementRef
      }
      style={{
        width:
          "100%",

        height:
          "100%",

        minHeight:
          280,

        background:
          "#F2F1FF",
      }}
    />
  );
}
