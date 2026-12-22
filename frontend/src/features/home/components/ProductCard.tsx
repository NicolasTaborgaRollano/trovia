import {
  Image,
  Pressable,
  StyleSheet,
  View,
} from "react-native";

import {
  Store,
  Tag,
} from "lucide-react-native";

import { MaterialCommunityIcons } from "@expo/vector-icons";

import { AppText } from "@/components/Text/AppText";
import { Theme } from "@/theme";

interface ProductCardProps {
  name: string;
  store: string;
  category: string;

  image?: string | null;

  price:
    | number
    | string
    | null;

  offerPrice?:
    | number
    | string
    | null;

  onPress?: () => void;
}

export function ProductCard({
  name,
  store,
  category,
  image,
  price,
  offerPrice,
  onPress,
}: ProductCardProps) {
  const hasImage =
    typeof image === "string" &&
    image.trim().length > 0;

  const hasOffer =
    offerPrice !== null &&
    offerPrice !== undefined;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        pressed &&
          styles.pressed,
      ]}
    >
      <View
        style={
          styles.imageContainer
        }
      >
        {hasImage ? (
          <Image
            source={{
              uri: image,
            }}
            resizeMode="cover"
            style={styles.image}
          />
        ) : (
          <View
            style={
              styles.imageFallback
            }
          >
            <View
              style={
                styles.fallbackIcon
              }
            >
              <MaterialCommunityIcons
                name="hanger"
                size={32}
                color={
                  Theme.colors.primary
                }
              />
            </View>

            <AppText
              style={
                styles.fallbackText
              }
            >
              Sin imagen
            </AppText>
          </View>
        )}
      </View>

      <View style={styles.content}>
        <AppText
          style={styles.name}
          numberOfLines={1}
        >
          {name}
        </AppText>

        <View
          style={styles.storeRow}
        >
          <Store
            size={15}
            color={
              Theme.colors.primary
            }
          />

          <AppText
            style={styles.store}
            numberOfLines={1}
          >
            {store}
          </AppText>
        </View>

        <View
          style={
            styles.categoryRow
          }
        >
          <Tag
            size={14}
            color={
              Theme.colors
                .textSecondary
            }
          />

          <AppText
            style={
              styles.category
            }
            numberOfLines={1}
          >
            {category}
          </AppText>
        </View>

        <View
          style={
            styles.priceContainer
          }
        >
          {price !== null ? (
            hasOffer ? (
              <>
                <AppText
                  style={
                    styles.oldPrice
                  }
                >
                  Bs{" "}
                  {Number(
                    price
                  ).toFixed(2)}
                </AppText>

                <AppText
                  style={
                    styles.offerPrice
                  }
                >
                  Bs{" "}
                  {Number(
                    offerPrice
                  ).toFixed(2)}
                </AppText>
              </>
            ) : (
              <AppText
                style={
                  styles.price
                }
              >
                Bs{" "}
                {Number(
                  price
                ).toFixed(2)}
              </AppText>
            )
          ) : (
            <AppText
              style={
                styles.noPrice
              }
            >
              Sin precio
            </AppText>
          )}
        </View>
      </View>
    </Pressable>
  );
}

const styles =
  StyleSheet.create({
    card: {
      backgroundColor:
        Theme.colors.white,

      borderRadius: 22,

      overflow: "hidden",

      marginBottom: 18,

      borderWidth: 1,

      borderColor:
        Theme.colors.border,
    },

    pressed: {
      opacity: 0.85,
    },

    imageContainer: {
      width: "100%",
      height: 180,

      backgroundColor:
        Theme.colors.catback,
    },

    image: {
      width: "100%",
      height: "100%",
    },

    imageFallback: {
      flex: 1,

      justifyContent:
        "center",

      alignItems: "center",

      backgroundColor:
        Theme.colors.catback,
    },

    fallbackIcon: {
      width: 58,
      height: 58,

      borderRadius: 18,

      backgroundColor:
        Theme.colors.white,

      justifyContent:
        "center",

      alignItems: "center",

      marginBottom: 8,
    },

    fallbackText: {
      fontSize: 12,

      color:
        Theme.colors
          .textSecondary,
    },

    content: {
      padding: 16,
    },

    name: {
      fontSize: 18,

      fontWeight: "700",

      color:
        Theme.colors.text,

      marginBottom: 8,
    },

    storeRow: {
      flexDirection: "row",

      alignItems: "center",

      gap: 6,

      marginBottom: 12,
    },

    store: {
      flex: 1,

      fontSize: 14,

      color:
        Theme.colors.primary,

      fontWeight: "600",
    },

    categoryRow: {
      flexDirection: "row",

      alignItems: "center",

      gap: 5,

      marginBottom: 10,
    },

    category: {
      flex: 1,

      fontSize: 13,

      color:
        Theme.colors
          .textSecondary,
    },

    priceContainer: {
      minHeight: 24,

      flexDirection: "row",

      alignItems: "center",

      justifyContent:
        "flex-end",

      flexWrap: "wrap",

      gap: 8,
    },

    price: {
      fontSize: 17,

      fontWeight: "700",

      color:
        Theme.colors.text,
    },

    offerPrice: {
      fontSize: 17,

      fontWeight: "700",

      color:
        Theme.colors.primary,
    },

    oldPrice: {
      fontSize: 12,

      color:
        Theme.colors
          .textSecondary,

      textDecorationLine:
        "line-through",
    },

    noPrice: {
      fontSize: 13,

      color:
        Theme.colors
          .textSecondary,
    },
  });