import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  PermissionsAndroid,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import MapView, {
  Marker,
  PROVIDER_DEFAULT,
  UrlTile,
  type MapPressEvent,
  type Region,
} from "react-native-maps";

interface MapPoint {
  latitude: number;
  longitude: number;
}

interface AddressPickerMapProps {
  value?: MapPoint | null;
  onChange: (point: MapPoint) => void;
}

const EMPTY_REGION: Region = {
  latitude: 0,
  longitude: 0,
  latitudeDelta: 100,
  longitudeDelta: 100,
};

export default function AddressPickerMap({
  value,
  onChange,
}: AddressPickerMapProps) {
  const mapRef = useRef<MapView | null>(null);
  const locationTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [mapType, setMapType] = useState<"standard" | "satellite">("standard");
  const [showUserLocation, setShowUserLocation] = useState(false);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  useEffect(() => {
    if (!value) return;
    mapRef.current?.animateToRegion(
      {
        latitude: value.latitude,
        longitude: value.longitude,
        latitudeDelta: 0.015,
        longitudeDelta: 0.015,
      },
      250
    );
  }, [value?.latitude, value?.longitude]);

  useEffect(
    () => () => {
      if (locationTimeoutRef.current) {
        clearTimeout(locationTimeoutRef.current);
      }
    },
    []
  );

  async function handleUseLocation() {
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
    if (locationTimeoutRef.current) clearTimeout(locationTimeoutRef.current);
    locationTimeoutRef.current = setTimeout(() => {
      setLocating(false);
      setLocationError("No se pudo obtener tu ubicación. Comprueba el permiso y el GPS.");
    }, 12000);
  }

  function handleMapPress(event: MapPressEvent) {
    const { latitude, longitude } = event.nativeEvent.coordinate;
    onChange({ latitude, longitude });
  }

  function handleUserLocationChange(point: MapPoint) {
    setShowUserLocation(false);
    onChange(point);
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

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        provider={PROVIDER_DEFAULT}
        style={StyleSheet.absoluteFill}
        initialRegion={
          value
            ? {
                latitude: value.latitude,
                longitude: value.longitude,
                latitudeDelta: 0.015,
                longitudeDelta: 0.015,
              }
            : EMPTY_REGION
        }
        mapType={mapType}
        onPress={handleMapPress}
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

        {value ? (
          <Marker
            coordinate={{
              latitude: value.latitude,
              longitude: value.longitude,
            }}
            title="Ubicación seleccionada"
            pinColor="#7137FF"
          />
        ) : null}
      </MapView>

      <View style={styles.topControls}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            mapType === "standard" ? "Cambiar a satélite" : "Cambiar a mapa"
          }
          onPress={() =>
            setMapType((current) =>
              current === "standard" ? "satellite" : "standard"
            )
          }
          style={styles.control}
        >
          <Text style={styles.controlText}>
            {mapType === "standard" ? "Satélite" : "Mapa"}
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Usar mi ubicación"
          disabled={locating}
          onPress={() => void handleUseLocation()}
          style={[styles.control, locating && styles.disabledControl]}
        >
          <Text style={styles.controlText}>
            {locating ? "Ubicando…" : "Usar mi ubicación"}
          </Text>
        </Pressable>
      </View>

      <View style={styles.bottomNote}>
        <Text style={styles.noteText}>
          © OpenStreetMap contributors · Toca el mapa para fijar el punto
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
    position: "relative",
    width: "100%",
    height: 300,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#E5E5EA",
    borderRadius: 18,
    backgroundColor: "#F2F1FF",
  },
  topControls: {
    position: "absolute",
    top: 12,
    right: 12,
    gap: 8,
  },
  control: {
    minHeight: 40,
    justifyContent: "center",
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    shadowColor: "#000000",
    shadowOpacity: 0.15,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  controlText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#211B35",
  },
  disabledControl: { opacity: 0.65 },
  bottomNote: {
    position: "absolute",
    left: 8,
    right: 8,
    bottom: 8,
    alignItems: "center",
  },
  noteText: {
    paddingHorizontal: 6,
    paddingVertical: 3,
    overflow: "hidden",
    borderRadius: 4,
    backgroundColor: "rgba(255,255,255,0.88)",
    fontSize: 9,
    color: "#353535",
  },
  locationError: {
    position: "absolute",
    left: 10,
    right: 10,
    bottom: 38,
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
