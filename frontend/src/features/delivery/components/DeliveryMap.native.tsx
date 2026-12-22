import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import type {
  ComponentRef,
} from "react";

import {
  PermissionsAndroid,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import {
  Bike,
  LocateFixed,
  MapPin,
  Store,
} from "lucide-react-native";

import MapView, {
  Marker,
  Polyline,
  PROVIDER_DEFAULT,
  UrlTile,
  type Region,
} from "react-native-maps";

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
  store?: DeliveryMapPoint | null;
  destinationLabel?: string;
  courierLabel?: string;
  storeLabel?: string;
  controlsTopInset?: number;
  mapTopInset?: number;
  mapBottomInset?: number;
}

interface InternalMapPoint extends DeliveryMapPoint {
  type: "store" | "courier" | "destination";
  id?: string;
  label: string;
}

interface OsrmResponse {
  code: string;
  routes?: Array<{
    geometry?: {
      coordinates: Array<[number, number]>;
    };
  }>;
}

function isValidPoint(
  point?: DeliveryMapPoint | null
): point is DeliveryMapPoint {
  return Boolean(
    point &&
      Number.isFinite(point.latitude) &&
      Number.isFinite(point.longitude) &&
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
    first.latitude === second.latitude &&
    first.longitude === second.longitude
  );
}

export default function DeliveryMap({
  destination,
  courier,
  stores = [],
  store,
  destinationLabel = "Dirección de entrega",
  courierLabel = "Repartidor",
  storeLabel = "Tienda",
  controlsTopInset = 12,
  mapTopInset = 100,
  mapBottomInset = 150,
}: DeliveryMapProps) {
  const mapRef = useRef<MapView | null>(null);
  const initialViewAppliedRef = useRef(false);
  const routeViewAppliedRef = useRef(false);
  const courierRouteViewAppliedRef = useRef(false);
  const locationTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const courierMarkerRef = useRef<ComponentRef<typeof Marker> | null>(null);
  const previousCourierPointRef = useRef<DeliveryMapPoint | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const [mapType, setMapType] = useState<"standard" | "satellite">("standard");
  const [region, setRegion] = useState<Region | null>(null);
  const [showUserLocation, setShowUserLocation] = useState(false);
  const [userLocation, setUserLocation] = useState<DeliveryMapPoint | null>(null);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [roadRoute, setRoadRoute] = useState<DeliveryMapPoint[] | null>(null);

  const validDestination = isValidPoint(destination) ? destination : null;
  const validCourier = isValidPoint(courier) ? courier : null;
  const validLegacyStore = isValidPoint(store) ? store : null;
  useEffect(() => {
    if (!validCourier) {
      previousCourierPointRef.current = null;
      return;
    }

    const previousPoint = previousCourierPointRef.current;
    previousCourierPointRef.current = validCourier;

    if (previousPoint && !sameCoordinates(previousPoint, validCourier)) {
      courierMarkerRef.current?.animateMarkerToCoordinate(validCourier, 850);
    }
  }, [validCourier?.latitude, validCourier?.longitude]);

  const validStores = useMemo(() => {
    const result: DeliveryMapStore[] = [];

    for (const candidate of stores) {
      if (!isValidPoint(candidate)) continue;

      const duplicate = result.some(
        (current) =>
          (candidate.id && current.id === candidate.id) ||
          sameCoordinates(current, candidate)
      );

      if (!duplicate) result.push(candidate);
    }

    if (
      validLegacyStore &&
      !result.some((current) => sameCoordinates(current, validLegacyStore))
    ) {
      result.push({
        ...validLegacyStore,
        label: storeLabel,
      });
    }

    return result;
  }, [stores, validLegacyStore, storeLabel]);

  const points = useMemo<InternalMapPoint[]>(() => {
    const result: InternalMapPoint[] = validStores.map((currentStore) => ({
      type: "store",
      id: currentStore.id,
      latitude: currentStore.latitude,
      longitude: currentStore.longitude,
      label: currentStore.label || storeLabel,
    }));

    if (validCourier) {
      result.push({
        type: "courier",
        ...validCourier,
        label: courierLabel,
      });
    }

    if (validDestination) {
      result.push({
        type: "destination",
        ...validDestination,
        label: destinationLabel,
      });
    }

    return result;
  }, [
    validStores,
    validCourier,
    validDestination,
    storeLabel,
    courierLabel,
    destinationLabel,
  ]);

  const routeEndpoints = useMemo(() => {
    if (!validDestination) return null;
    if (validCourier) {
      return { origin: validCourier, destination: validDestination };
    }
    if (validStores.length === 1) {
      return { origin: validStores[0], destination: validDestination };
    }
    return null;
  }, [validCourier, validDestination, validStores]);

  const routeKey = routeEndpoints
    ? `${routeEndpoints.origin.latitude},${routeEndpoints.origin.longitude};${routeEndpoints.destination.latitude},${routeEndpoints.destination.longitude}`
    : "no-route";

  const initialRegion = useMemo<Region>(() => {
    const firstPoint = points[0];
    return {
      latitude: firstPoint?.latitude ?? 0,
      longitude: firstPoint?.longitude ?? 0,
      latitudeDelta: 0.04,
      longitudeDelta: 0.04,
    };
  }, [points]);

  const fitPoints = useCallback(() => {
    const map = mapRef.current;
    if (!map || points.length === 0) return;

    const visiblePoints = routeEndpoints
      ? [routeEndpoints.origin, routeEndpoints.destination]
      : points;
    const coordinates = visiblePoints.map(({ latitude, longitude }) => ({
      latitude,
      longitude,
    }));

    if (coordinates.length === 1) {
      map.animateToRegion(
        {
          latitude: coordinates[0].latitude,
          longitude: coordinates[0].longitude,
          latitudeDelta: 0.015,
          longitudeDelta: 0.015,
        },
        250
      );
    } else {
      map.fitToCoordinates(coordinates, {
        edgePadding: {
          top: mapTopInset,
          right: 44,
          bottom: mapBottomInset,
          left: 44,
        },
        animated: true,
      });
    }

    initialViewAppliedRef.current = true;
    if (routeEndpoints) routeViewAppliedRef.current = true;
    if (validCourier) courierRouteViewAppliedRef.current = true;
  }, [mapBottomInset, mapTopInset, points, routeEndpoints]);

  useEffect(() => {
    if (!routeEndpoints) {
      setRoadRoute(null);
      return;
    }

    const endpoints = routeEndpoints;
    let cancelled = false;

    async function loadRoute() {
      const { origin, destination: routeDestination } = endpoints;
      const coordinates =
        `${origin.longitude},${origin.latitude};` +
        `${routeDestination.longitude},${routeDestination.latitude}`;

      try {
        const response = await fetch(
          `https://router.project-osrm.org/route/v1/driving/${coordinates}?overview=full&geometries=geojson&steps=false`
        );
        if (!response.ok) return;

        const data = (await response.json()) as OsrmResponse;
        const route = data.routes?.[0]?.geometry?.coordinates;
        if (cancelled) return;

        if (data.code === "Ok" && route && route.length >= 2) {
          setRoadRoute(
            route.map(([longitude, latitude]) => ({ latitude, longitude }))
          );
        } else {
          setRoadRoute(null);
        }
      } catch (error) {
        if (!cancelled) {
          setRoadRoute(null);
          console.warn("No se pudo obtener la ruta real:", error);
        }
      }
    }

    void loadRoute();
    return () => {
      cancelled = true;
    };
  }, [routeKey]);

  useEffect(() => {
    if (mapReady && points.length > 0 && !initialViewAppliedRef.current) {
      fitPoints();
    }
  }, [mapReady, points, fitPoints]);

  useEffect(() => {
    if (
      mapReady &&
      routeEndpoints &&
      (!routeViewAppliedRef.current ||
        (validCourier && !courierRouteViewAppliedRef.current))
    ) {
      fitPoints();
    }
  }, [fitPoints, mapReady, routeEndpoints, validCourier]);

  useEffect(
    () => () => {
      if (locationTimeoutRef.current) {
        clearTimeout(locationTimeoutRef.current);
      }
    },
    []
  );

  function zoom(factor: number) {
    if (!region || !mapRef.current) return;
    const nextRegion = {
      ...region,
      latitudeDelta: Math.max(0.001, Math.min(90, region.latitudeDelta * factor)),
      longitudeDelta: Math.max(0.001, Math.min(180, region.longitudeDelta * factor)),
    };
    mapRef.current.animateToRegion(nextRegion, 180);
    setRegion(nextRegion);
  }

  async function handleLocate() {
    setLocationError(null);

    if (Platform.OS === "android") {
      try {
        const permissions = await PermissionsAndroid.requestMultiple([
          PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION,
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        ]);
        const granted = Object.values(permissions).some(
          (status) => status === PermissionsAndroid.RESULTS.GRANTED
        );
        if (!granted) {
          setLocationError("Permite el acceso a la ubicación para usar este control.");
          return;
        }
      } catch (error) {
        setLocationError("No se pudo solicitar el permiso de ubicación.");
        console.warn("Error solicitando permiso de ubicación:", error);
        return;
      }
    }

    setLocating(true);
    setShowUserLocation(true);

    if (userLocation && mapRef.current) {
      mapRef.current.animateToRegion(
        {
          latitude: userLocation.latitude,
          longitude: userLocation.longitude,
          latitudeDelta: 0.015,
          longitudeDelta: 0.015,
        },
        250
      );
    }

    if (locationTimeoutRef.current) clearTimeout(locationTimeoutRef.current);
    locationTimeoutRef.current = setTimeout(() => {
      setLocating(false);
      if (!userLocation) {
        setLocationError("No se pudo obtener tu ubicación. Comprueba el permiso y el GPS.");
      }
    }, 12000);
  }

  function handleUserLocationChange(point: DeliveryMapPoint) {
    setUserLocation(point);
    if (locating) {
      setLocating(false);
      setLocationError(null);
      if (locationTimeoutRef.current) clearTimeout(locationTimeoutRef.current);
      mapRef.current?.animateToRegion(
        {
          latitude: point.latitude,
          longitude: point.longitude,
          latitudeDelta: 0.015,
          longitudeDelta: 0.015,
        },
        250
      );
    }
  }

  if (points.length === 0) {
    return (
      <View style={styles.emptyState}>
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>Ubicación pendiente</Text>
          <Text style={styles.emptyDescription}>
            El mapa aparecerá cuando exista una ubicación real para la tienda,
            entrega o repartidor.
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        provider={PROVIDER_DEFAULT}
        style={StyleSheet.absoluteFill}
        initialRegion={initialRegion}
        mapType={mapType}
        onMapReady={() => setMapReady(true)}
        onRegionChangeComplete={setRegion}
        showsCompass
        showsScale
        showsUserLocation={showUserLocation}
        showsMyLocationButton={false}
        onUserLocationChange={(event) => {
          const coordinate = event.nativeEvent.coordinate;
          if (coordinate) {
            handleUserLocationChange({
              latitude: coordinate.latitude,
              longitude: coordinate.longitude,
            });
          }
        }}
      >
        {mapType === "standard" ? (
          <UrlTile
            urlTemplate="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            maximumZ={19}
          />
        ) : null}

        {roadRoute && roadRoute.length >= 2 ? (
          <>
            <Polyline
              coordinates={roadRoute}
              strokeColor="#FFFFFF"
              strokeWidth={9}
              lineCap="round"
              lineJoin="round"
              zIndex={1}
            />
            <Polyline
              coordinates={roadRoute}
              strokeColor="#5A19E6"
              strokeWidth={5}
              lineCap="round"
              lineJoin="round"
              zIndex={2}
            />
          </>
        ) : null}

        {points.map((point) => {
          const color =
            point.type === "courier"
              ? "#5A19E6"
              : point.type === "destination"
                ? "#7137FF"
                : "#EF8D32";
          const MarkerIcon =
            point.type === "courier"
              ? Bike
              : point.type === "destination"
                ? MapPin
                : Store;

          const markerProps = {
            key: `${point.type}-${point.id ?? `${point.latitude},${point.longitude}`}`,
            title: point.label,
            description:
                point.type === "courier"
                  ? "Ubicación actual del repartidor"
                  : point.type === "destination"
                    ? "Dirección de entrega"
                    : "Punto de recogida",
            tracksViewChanges: false,
            ref: point.type === "courier" ? courierMarkerRef : undefined,
          };

          const markerContent = (
            <View style={styles.marker}>
                <View style={[styles.markerIconContainer, { backgroundColor: `${color}14` }]}>
                  <MarkerIcon size={17} color={color} strokeWidth={2.4} />
                </View>
                <Text numberOfLines={1} style={styles.markerLabel}>
                  {point.label}
                </Text>
            </View>
          );

          return (
            <Marker
              {...markerProps}
              coordinate={{ latitude: point.latitude, longitude: point.longitude }}
              pinColor={color}
            >
              {markerContent}
            </Marker>
          );
        })}
      </MapView>

      <View style={[styles.topControls, { top: controlsTopInset }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            mapType === "standard" ? "Cambiar a satélite" : "Cambiar a mapa"
          }
          onPress={() => setMapType((current) =>
            current === "standard" ? "satellite" : "standard"
          )}
          style={styles.layerControl}
        >
          <Text style={styles.layerControlText}>
            {mapType === "standard" ? "Satélite" : "Mapa"}
          </Text>
        </Pressable>
      </View>

      <View style={[styles.rightControls, { top: controlsTopInset + 52 }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Acercar mapa"
          onPress={() => zoom(0.5)}
          style={styles.zoomControl}
        >
          <Text style={styles.zoomControlText}>+</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Alejar mapa"
          onPress={() => zoom(2)}
          style={styles.zoomControl}
        >
          <Text style={styles.zoomControlText}>−</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Centrar la ruta"
          onPress={fitPoints}
          style={styles.zoomControl}
        >
          <LocateFixed size={19} color="#5A19E6" strokeWidth={2.2} />
        </Pressable>
      </View>

      <View style={styles.bottomControls}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Usar mi ubicación"
          disabled={locating}
          onPress={() => void handleLocate()}
          style={[styles.locationControl, locating && styles.disabledControl]}
        >
          <Text style={styles.locationControlText}>
            {locating ? "Ubicando…" : "◎"}
          </Text>
        </Pressable>
        <Text style={styles.attribution}>
          © OpenStreetMap contributors
        </Text>
      </View>

      {locationError ? (
        <View style={styles.locationError}>
          <Text style={styles.locationErrorText}>{locationError}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    height: "100%",
    minHeight: 280,
    backgroundColor: "#F2F1FF",
    overflow: "hidden",
  },
  emptyState: {
    width: "100%",
    height: "100%",
    minHeight: 280,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    backgroundColor: "#F2F1FF",
  },
  emptyCard: {
    maxWidth: 280,
    padding: 16,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.96)",
    alignItems: "center",
    shadowColor: "#1B1432",
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  emptyTitle: {
    marginBottom: 5,
    fontSize: 14,
    fontWeight: "700",
    color: "#211B35",
  },
  emptyDescription: {
    fontSize: 11,
    lineHeight: 16,
    textAlign: "center",
    color: "#6E687C",
  },
  marker: {
    minHeight: 42,
    maxWidth: 196,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 7,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#EEEAF5",
    backgroundColor: "#FFFFFF",
    shadowColor: "#1B1432",
    shadowOpacity: 0.14,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  markerIconContainer: {
    width: 30,
    height: 30,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
  },
  markerLabel: {
    flexShrink: 1,
    fontSize: 11,
    fontWeight: "700",
    color: "#211B35",
  },
  topControls: {
    position: "absolute",
    right: 12,
  },
  layerControl: {
    minHeight: 40,
    justifyContent: "center",
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    shadowColor: "#1B1432",
    shadowOpacity: 0.15,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  layerControlText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#211B35",
  },
  rightControls: {
    position: "absolute",
    right: 12,
    gap: 7,
  },
  zoomControl: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    shadowColor: "#1B1432",
    shadowOpacity: 0.15,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  zoomControlText: {
    fontSize: 24,
    fontWeight: "600",
    lineHeight: 28,
    color: "#211B35",
  },
  bottomControls: {
    position: "absolute",
    left: 12,
    right: 12,
    bottom: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  locationControl: {
    minWidth: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 10,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    shadowColor: "#1B1432",
    shadowOpacity: 0.15,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  disabledControl: { opacity: 0.65 },
  locationControlText: {
    fontSize: 20,
    fontWeight: "700",
    color: "#3478F6",
  },
  attribution: {
    paddingHorizontal: 6,
    paddingVertical: 3,
    overflow: "hidden",
    borderRadius: 4,
    backgroundColor: "rgba(255,255,255,0.85)",
    fontSize: 9,
    color: "#353535",
  },
  locationError: {
    position: "absolute",
    left: 12,
    right: 12,
    bottom: 62,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
    elevation: 4,
  },
  locationErrorText: {
    fontSize: 11,
    lineHeight: 16,
    color: "#B42318",
  },
});
