import { useState } from "react";

import {
  LayoutChangeEvent,
  Pressable,
  StyleSheet,
  View,
} from "react-native";

import {
  Clock3,
  MapPin,
  Star,
} from "lucide-react-native";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  Theme,
} from "@/theme";

interface ComercioStatsProps {
  calificacion?: number | string | null;

  horarioCierre?: string | null;

  direccion?: string | null;

  ciudad?: string | null;

  ubicacionDisponible?: boolean;

  onDireccionPress?: () => void;
}

export function ComercioStats({
  calificacion,
  horarioCierre,
  direccion,
  ciudad,
  ubicacionDisponible = false,
  onDireccionPress,
}: ComercioStatsProps) {
  const [containerWidth, setContainerWidth] = useState(0);
  const rating =
    calificacion === null ||
    calificacion === undefined ||
    (typeof calificacion === "string" && !calificacion.trim())
      ? null
      : Number(calificacion);
  const validRating =
    rating !== null && Number.isFinite(rating)
      ? rating
      : null;
  const closingTime = horarioCierre?.trim() ?? "";
  const address = direccion?.trim() ?? "";
  const city = ciudad?.trim() ?? "";
  const hasLocation = Boolean(
    address || city || ubicacionDisponible
  );
  const cardCount =
    Number(validRating !== null) +
    Number(Boolean(closingTime)) +
    Number(hasLocation);
  const availableWidth = Math.max(containerWidth - 40, 0);
  const columns =
    cardCount === 3 && availableWidth < 330
      ? 2
      : cardCount;
  const cardWidth = cardCount > 0 && availableWidth > 0
    ? (availableWidth - 10 * (columns - 1)) / columns
    : undefined;

  function handleLayout(event: LayoutChangeEvent) {
    const nextWidth = event.nativeEvent.layout.width;
    setContainerWidth((currentWidth) =>
      currentWidth === nextWidth ? currentWidth : nextWidth
    );
  }

  if (validRating === null && !closingTime && !hasLocation) {
    return null;
  }

  return (
    <View
      style={
        styles.container
      }
      onLayout={handleLayout}
    >
      {validRating !== null ? (
        <View style={[styles.card, cardWidth ? { width: cardWidth } : null]}>
          <Star
            size={22}
            color={Theme.colors.primary}
            strokeWidth={2}
          />

          <View style={styles.content}>
            <AppText weight="bold" style={styles.value}>
              {validRating.toFixed(1)}
            </AppText>

            <AppText style={styles.label}>
              Calificación
            </AppText>
          </View>
        </View>
      ) : null}

      {closingTime ? (
        <View style={[styles.card, cardWidth ? { width: cardWidth } : null]}>
          <Clock3
            size={22}
            color={Theme.colors.primary}
            strokeWidth={2}
          />

          <View style={styles.content}>
            <AppText
              weight="bold"
              numberOfLines={2}
              style={styles.value}
            >
              {closingTime}
            </AppText>

            <AppText style={styles.label}>
              Cierre
            </AppText>
          </View>
        </View>
      ) : null}

      {hasLocation ? (
        <Pressable
          style={[styles.card, cardWidth ? { width: cardWidth } : null]}
          onPress={onDireccionPress}
          disabled={!onDireccionPress}
          accessibilityRole={onDireccionPress ? "button" : undefined}
          accessibilityLabel={
            onDireccionPress ? "Ver ubicación del comercio" : undefined
          }
          android_ripple={{ color: "#E8E1FF" }}
        >
          <MapPin
            size={22}
            color={Theme.colors.primary}
            strokeWidth={2}
          />

          <View style={styles.content}>
            {address ? (
              <AppText
                weight="bold"
                numberOfLines={2}
                style={styles.address}
              >
                {address}
              </AppText>
            ) : null}

            {city ? (
              <AppText numberOfLines={2} style={styles.label}>
                {city}
              </AppText>
            ) : !address && ubicacionDisponible ? (
              <AppText weight="bold" style={styles.address}>
                Ver mapa
              </AppText>
            ) : null}
            {!city && (address || ubicacionDisponible) ? (
              <AppText numberOfLines={1} style={styles.label}>
                Ubicación
              </AppText>
            ) : null}
          </View>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles =
  StyleSheet.create({
    container: {
      width:
        "100%",

      paddingHorizontal:
        20,

      flexDirection:
        "row",

      flexWrap:
        "wrap",

      gap:
        8,
    },

    card: {
      minHeight:
        64,

      flexGrow:
        0,

      flexShrink:
        1,

      paddingHorizontal:
        9,

      paddingVertical:
        7,

      borderRadius:
        16,

      backgroundColor:
        "#F8F6FF",

      flexDirection:
        "row",

      alignItems:
        "flex-start",

      gap:
        7,

      overflow:
        "hidden",
    },

    content: {
      flex:
        1,

      minWidth:
        0,
    },

    value: {
      fontSize:
        11,

      lineHeight:
        15,

      color:
        Theme.colors.text,
    },

    address: {
      fontSize:
        10,

      lineHeight:
        14,

      color:
        Theme.colors.text,
    },

    label: {
      marginTop:
        3,

      fontSize:
        9,

      lineHeight:
        13,

      color:
        Theme.colors.textSecondary,
    },
  });
