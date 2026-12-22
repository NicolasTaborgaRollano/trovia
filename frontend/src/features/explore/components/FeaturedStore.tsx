import {
  Image,
  Pressable,
  StyleSheet,
  View,
} from "react-native";

import {
  MapPin,
  Star,
} from "lucide-react-native";

import { AppText } from "@/components/Text/AppText";
import { Theme } from "@/theme";

interface FeaturedStoreProps {
  name: string;

  description?: string | null;

  location: string;

  image: string;

  rating?: number | null;

  ratingCount?: number | null;

  openUntil?: string | null;

  onPress?: () => void;
}

export function FeaturedStore({
  name,
  description,
  location,
  image,
  rating,
  ratingCount,
  openUntil,
  onPress,
}: FeaturedStoreProps) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.card,
        pressed && styles.cardPressed,
      ]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Ver tienda ${name}`}
    >
      {/* IMAGEN */}
      <Image
        source={{
          uri: image,
        }}
        style={styles.image}
        resizeMode="cover"
      />

      {/* CONTENIDO */}
      <View style={styles.content}>
        {/* NOMBRE */}
        <AppText
          weight="bold"
          numberOfLines={1}
          style={styles.title}
        >
          {name}
        </AppText>

        {/* DESCRIPCIÓN */}
        {description ? (
          <AppText
            numberOfLines={1}
            style={styles.description}
          >
            {description}
          </AppText>
        ) : null}

        {/* CALIFICACIÓN */}
        <View style={styles.ratingRow}>
          <Star
            size={14}
            color={Theme.colors.primary}
            fill={
              rating != null
                ? Theme.colors.primary
                : "transparent"
            }
            strokeWidth={2}
          />

          <AppText style={styles.ratingText}>
            {rating != null
              ? rating.toFixed(1)
              : "Sin calificación"}
          </AppText>

          {ratingCount != null ? (
            <AppText style={styles.ratingText}>
              ({ratingCount})
            </AppText>
          ) : null}
        </View>

        {/* UBICACIÓN */}
        <View style={styles.locationRow}>
          <MapPin
            size={14}
            color={Theme.colors.textSecondary}
            strokeWidth={2}
          />

          <AppText
            numberOfLines={1}
            style={styles.location}
          >
            {location}
          </AppText>
        </View>

        {/* HORARIO */}
        <View style={styles.bottomRow}>
          <AppText
            numberOfLines={1}
            style={styles.openUntil}
          >
            {openUntil
              ? `Abre hasta ${openUntil}`
              : "Horario no disponible"}
          </AppText>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    position: "relative",

    width: "100%",
    minHeight: 126,

    flexDirection: "row",

    backgroundColor:
      Theme.colors.white,

    borderRadius: 18,

    borderWidth: 1,
    borderColor:
      Theme.colors.border,

    overflow: "hidden",

    marginBottom: 12,
  },

  cardPressed: {
    opacity: 0.82,
  },

  /*
   * IMAGEN IZQUIERDA
   */
  image: {
    position: "absolute",

    top: 0,
    bottom: 0,
    left: 0,

    width: 138,
    height: "100%",
  },

  /*
   * CONTENIDO DERECHO
   */
  content: {
    flex: 1,

    minHeight: 126,

    marginLeft: 138,

    paddingLeft: 14,
    paddingRight: 12,

    paddingTop: 9,
    paddingBottom: 8,

    justifyContent: "center",
  },

  /*
   * NOMBRE
   */
  title: {
    fontSize: 17,
    lineHeight: 21,

    color:
      Theme.colors.text,

    marginBottom: 3,
  },

  /*
   * DESCRIPCIÓN
   */
  description: {
    fontSize: 11.5,
    lineHeight: 15,

    color:
      Theme.colors.textSecondary,

    marginBottom: 7,
  },

  /*
   * CALIFICACIÓN
   */
  ratingRow: {
    flexDirection: "row",

    alignItems: "center",

    gap: 4,

    marginBottom: 7,
  },

  ratingText: {
    fontSize: 11.5,
    lineHeight: 15,

    color:
      Theme.colors.textSecondary,
  },

  /*
   * UBICACIÓN
   */
  locationRow: {
    flexDirection: "row",

    alignItems: "center",

    gap: 5,

    marginBottom: 5,
  },

  location: {
    flex: 1,

    fontSize: 11.5,
    lineHeight: 15,

    color:
      Theme.colors.textSecondary,
  },

  /*
   * HORARIO
   */
  bottomRow: {
    flexDirection: "row",

    alignItems: "center",
  },

  openUntil: {
    fontSize: 11.5,
    lineHeight: 15,

    color: "#2E8B57",

    fontWeight: "500",
  },
});