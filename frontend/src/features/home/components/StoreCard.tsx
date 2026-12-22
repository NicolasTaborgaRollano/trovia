import {
  Image,
  Pressable,
  StyleSheet,
  View,
} from "react-native";

import {
  Heart,
} from "lucide-react-native";

import { AppText } from "@/components/Text/AppText";
import { Theme } from "@/theme";

interface StoreCardProps {
  name: string;
  category: string;
  image: string;

  /*
   * Temporales para no romper
   * el StoreSection actual.
   *
   * Ya no los mostramos.
   */
  rating?: number;
  distance?: string;
  time?: string;

  favorite?: boolean;

  onPress?: () => void;
  onFavoritePress?: () => void;
}

export function StoreCard({
  name,
  category,
  image,
  distance,
  favorite = false,
  onPress,
  onFavoritePress,
}: StoreCardProps) {
  /*
   * Solo mostramos distancia
   * cuando realmente exista.
   *
   * El valor "—" que tienes ahora
   * no aparecerá.
   */
  const showDistance =
    distance &&
    distance.trim() !== "" &&
    distance !== "—";

  function handleFavoritePress() {
    onFavoritePress?.();
  }

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,

        pressed &&
          styles.cardPressed,
      ]}
      accessibilityRole="button"
      accessibilityLabel={`Abrir ${name}`}
    >
      {/* Imagen */}
      <View
        style={
          styles.imageContainer
        }
      >
        <Image
          source={{
            uri: image,
          }}
          resizeMode="cover"
          style={
            styles.image
          }
        />

        {onFavoritePress ? (
          <Pressable
            onPress={
              handleFavoritePress
            }
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={
              favorite
                ? `Quitar ${name} de favoritos`
                : `Agregar ${name} a favoritos`
            }
            style={({
              pressed,
            }) => [
              styles.favoriteButton,

              pressed &&
                styles.favoriteButtonPressed,
            ]}
          >
            <Heart
              size={22}
              color={
                Theme.colors.primary
              }
              strokeWidth={2.2}
              fill={
                favorite
                  ? Theme.colors.primary
                  : "transparent"
              }
            />
          </Pressable>
        ) : null}
      </View>

      {/* Información */}
      <View
        style={
          styles.content
        }
      >
        <AppText
          weight="bold"
          style={
            styles.name
          }
          numberOfLines={1}
        >
          {name}
        </AppText>

        <AppText
          style={
            styles.category
          }
          numberOfLines={1}
        >
          {category}
        </AppText>

        {showDistance ? (
          <AppText
            style={
              styles.distance
            }
            numberOfLines={1}
          >
            {distance}
          </AppText>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles =
  StyleSheet.create({
    /*
     * TARJETA
     *
     * Sin fondo ni borde.
     * Similar a la referencia.
     */
    card: {
      width: 150,
    },

    cardPressed: {
      opacity: 0.78,
    },

    /*
     * IMAGEN
     */
    imageContainer: {
      width: "100%",

      height: 145,

      borderRadius: 16,

      overflow: "hidden",

      backgroundColor:
        Theme.colors.surface,
    },

    image: {
      width: "100%",
      height: "100%",
    },

    /*
     * FAVORITO
     */
    favoriteButton: {
      position: "absolute",

      top: 8,
      right: 8,

      width: 36,
      height: 36,

      borderRadius: 18,

      backgroundColor:
        Theme.colors.white,

      justifyContent:
        "center",

      alignItems:
        "center",
    },

    favoriteButtonPressed: {
      opacity: 0.72,
    },

    /*
     * TEXTO
     */
    content: {
      paddingTop: 9,
    },

    name: {
      fontSize: 16,

      lineHeight: 21,

      color:
        Theme.colors.text,
    },

    category: {
      marginTop: 3,

      fontSize: 13,

      lineHeight: 18,

      color:
        Theme.colors.textSecondary,
    },

    distance: {
      marginTop: 4,

      fontSize: 13,

      lineHeight: 18,

      color:
        Theme.colors.textSecondary,
    },
  });