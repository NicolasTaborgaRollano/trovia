import React from "react";

import {
  StyleSheet,
  View,
} from "react-native";

import MapView, {
  Marker,
} from "react-native-maps";

import {
  MapPin,
} from "lucide-react-native";

import {
  Theme,
} from "@/theme";

interface ComercioMapProps {
  latitude: number;

  longitude: number;

  nombre?: string;

  direccion?: string | null;
}

export default function ComercioMap({
  latitude,
  longitude,
  nombre,
  direccion,
}: ComercioMapProps) {
  return (
    <View
      style={
        styles.container
      }
    >
      <MapView
        style={
          styles.map
        }
        initialRegion={{
          latitude,
          longitude,
          latitudeDelta:
            0.005,
          longitudeDelta:
            0.005,
        }}
        showsUserLocation={
          false
        }
        showsMyLocationButton={
          false
        }
        toolbarEnabled={
          true
        }
        zoomEnabled={
          true
        }
        scrollEnabled={
          true
        }
        rotateEnabled={
          true
        }
        pitchEnabled={
          true
        }
      >
        <Marker
          coordinate={{
            latitude,
            longitude,
          }}
          title={
            nombre ??
            "Comercio"
          }
          description={
            direccion ??
            undefined
          }
        >
          <View
            style={
              styles.marker
            }
          >
            <MapPin
              size={30}
              color={
                Theme.colors.primary
              }
              fill="#FFFFFF"
              strokeWidth={2.5}
            />
          </View>
        </Marker>
      </MapView>
    </View>
  );
}

const styles =
  StyleSheet.create({
    container: {
      flex: 1,

      overflow:
        "hidden",

      backgroundColor:
        "#EDEDED",
    },

    map: {
      width:
        "100%",

      height:
        "100%",
    },

    marker: {
      alignItems:
        "center",

      justifyContent:
        "center",

      width:
        40,

      height:
        40,
    },
  });