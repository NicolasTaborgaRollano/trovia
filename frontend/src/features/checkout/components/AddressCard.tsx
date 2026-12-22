import {
  Pressable,
  StyleSheet,
  View,
} from "react-native";

import {
  MapPin,
} from "lucide-react-native";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  Theme,
} from "@/theme";

import type {
  Direccion,
} from "@/features/home/services/direccion.services";

interface AddressCardProps {
  direccion: Direccion;

  selected: boolean;

  onPress: () => void;
}

export function AddressCard({
  direccion,
  selected,
  onPress,
}: AddressCardProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Seleccionar dirección ${direccion.nombre}`}
      style={({
        pressed,
      }) => [
        styles.container,

        selected &&
          styles.containerSelected,

        pressed &&
          styles.pressed,
      ]}
    >
      {/*
       * =================================================
       * RADIO
       * =================================================
       */}

      <View
        style={
          styles.radioArea
        }
      >
        <View
          style={[
            styles.radio,

            selected &&
              styles.radioSelected,
          ]}
        >
          {selected && (
            <View
              style={
                styles.radioDot
              }
            />
          )}
        </View>
      </View>

      {/*
       * =================================================
       * INFORMACIÓN
       * =================================================
       */}

      <View
        style={
          styles.content
        }
      >
        <View
          style={
            styles.titleRow
          }
        >
          <AppText
            weight="bold"
            numberOfLines={1}
            style={
              styles.name
            }
          >
            {direccion.nombre}
          </AppText>

          {direccion.principal && (
            <View
              style={
                styles.principalBadge
              }
            >
              <AppText
                weight="bold"
                style={
                  styles.principalText
                }
              >
                Principal
              </AppText>
            </View>
          )}
        </View>

        <AppText
          numberOfLines={2}
          style={
            styles.address
          }
        >
          {direccion.direccion}
        </AppText>

        {!!direccion.referencia && (
          <AppText
            numberOfLines={2}
            style={
              styles.reference
            }
          >
            {direccion.referencia}
          </AppText>
        )}
      </View>

      {/*
       * =================================================
       * ICONO
       * =================================================
       */}

      <View
        style={
          styles.locationIcon
        }
      >
        <MapPin
          size={20}
          color={
            selected
              ? Theme.colors.primary
              : Theme.colors.textMuted
          }
          strokeWidth={2}
        />
      </View>
    </Pressable>
  );
}

const styles =
  StyleSheet.create({
    container: {
      width: "100%",

      minHeight: 96,

      paddingHorizontal: 14,

      paddingVertical: 14,

      borderWidth: 1,

      borderColor:
        "#E7E4EC",

      borderRadius: 18,

      backgroundColor:
        Theme.colors.white,

      flexDirection:
        "row",

      alignItems:
        "center",
    },

    containerSelected: {
      borderWidth: 2,

      borderColor:
        Theme.colors.primary,

      backgroundColor:
        "#FCFBFF",
    },

    /*
     * ===================================================
     * RADIO
     * ===================================================
     */

    radioArea: {
      width: 31,

      alignItems:
        "flex-start",

      justifyContent:
        "center",
    },

    radio: {
      width: 20,

      height: 20,

      borderRadius: 10,

      borderWidth: 2,

      borderColor:
        "#D5D1DE",

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    radioSelected: {
      borderColor:
        Theme.colors.primary,
    },

    radioDot: {
      width: 10,

      height: 10,

      borderRadius: 5,

      backgroundColor:
        Theme.colors.primary,
    },

    /*
     * ===================================================
     * CONTENIDO
     * ===================================================
     */

    content: {
      flex: 1,

      minWidth: 0,

      paddingRight: 10,
    },

    titleRow: {
      flexDirection:
        "row",

      alignItems:
        "center",

      flexWrap:
        "wrap",

      gap: 7,

      marginBottom: 4,
    },

    name: {
      maxWidth: "70%",

      fontSize: 14,

      lineHeight: 18,

      color:
        Theme.colors.text,
    },

    principalBadge: {
      minHeight: 22,

      paddingHorizontal: 8,

      borderRadius: 8,

      backgroundColor:
        Theme.colors.catback,

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    principalText: {
      fontSize: 9,

      lineHeight: 11,

      color:
        Theme.colors.primary,
    },

    address: {
      fontSize: 12.5,

      lineHeight: 18,

      color:
        Theme.colors
          .textSecondary,
    },

    reference: {
      marginTop: 3,

      fontSize: 10.5,

      lineHeight: 15,

      color:
        Theme.colors.textMuted,
    },

    /*
     * ===================================================
     * ICONO DERECHA
     * ===================================================
     */

    locationIcon: {
      width: 28,

      height: 28,

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    pressed: {
      opacity: 0.82,
    },
  });