import {
  Image,
  Pressable,
  StyleSheet,
  View,
} from "react-native";

import {
  ShoppingBag,
} from "lucide-react-native";

import {
  router,
} from "expo-router";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  Theme,
} from "@/theme";

import {
  VisualSearchProduct,
} from "../types";

interface SimilarProductCardProps {
  producto: VisualSearchProduct;
}

export function SimilarProductCard({
  producto,
}: SimilarProductCardProps) {
  const precioNormal =
    producto.precio !== null
      ? Number(
          producto.precio
        )
      : null;

  const precioOferta =
    producto.precio_oferta !== null
      ? Number(
          producto.precio_oferta
        )
      : null;

  const precioFinal =
    precioOferta ??
    precioNormal;

  function handlePress() {
    router.push({
      pathname:
        "/producto/[id]",

      params: {
        id:
          producto.id,
      },
    });
  }

  return (
    <Pressable
      onPress={
        handlePress
      }
      style={({
        pressed,
      }) => [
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
        {producto.imagen_url ? (
          <Image
            source={{
              uri:
                producto.imagen_url,
            }}
            style={
              styles.image
            }
            resizeMode="cover"
          />
        ) : (
          <View
            style={
              styles.imageFallback
            }
          >
            <ShoppingBag
              size={28}
              color={
                Theme.colors.textMuted
              }
            />
          </View>
        )}

        <View
          style={
            styles.similarityBadge
          }
        >
          <AppText
            style={
              styles.similarityText
            }
          >
            {Math.round(
              producto.porcentaje
            )}
            %
          </AppText>
        </View>
      </View>

      <View
        style={
          styles.content
        }
      >
        <AppText
          style={
            styles.store
          }
          numberOfLines={
            1
          }
        >
          {
            producto.comercio
          }
        </AppText>

        <AppText
          style={
            styles.name
          }
          numberOfLines={
            2
          }
        >
          {
            producto.nombre
          }
        </AppText>

        <AppText
          style={
            styles.category
          }
          numberOfLines={
            1
          }
        >
          {
            producto.categoria
          }
        </AppText>

        <View
          style={
            styles.priceRow
          }
        >
          {precioFinal !==
          null ? (
            <AppText
              style={
                styles.price
              }
            >
              Bs{" "}
              {precioFinal.toFixed(
                2
              )}
            </AppText>
          ) : (
            <AppText
              style={
                styles.priceUnavailable
              }
            >
              Precio no disponible
            </AppText>
          )}

          {precioOferta !==
            null &&
            precioNormal !==
              null && (
              <AppText
                style={
                  styles.oldPrice
                }
              >
                Bs{" "}
                {precioNormal.toFixed(
                  2
                )}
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
      flexDirection:
        "row",

      backgroundColor:
        Theme.colors.white,

      borderRadius:
        18,

      padding:
        10,

      marginBottom:
        12,

      borderWidth:
        1,

      borderColor:
        Theme.colors.border,

      gap:
        12,
    },

    imageContainer: {
      width:
        104,

      height:
        104,

      borderRadius:
        14,

      overflow:
        "hidden",

      backgroundColor:
        Theme.colors.surface,

      position:
        "relative",
    },

    image: {
      width:
        "100%",

      height:
        "100%",
    },

    imageFallback: {
      flex:
        1,

      justifyContent:
        "center",

      alignItems:
        "center",
    },

    similarityBadge: {
      position:
        "absolute",

      top:
        7,

      right:
        7,

      backgroundColor:
        "rgba(0, 0, 0, 0.72)",

      borderRadius:
        10,

      paddingHorizontal:
        7,

      paddingVertical:
        4,
    },

    similarityText: {
      fontSize:
        11,

      fontWeight:
        "700",

      color:
        Theme.colors.white,
    },

    content: {
      flex:
        1,

      justifyContent:
        "center",

      minWidth:
        0,
    },

    store: {
      fontSize:
        11,

      fontWeight:
        "600",

      color:
        Theme.colors.primary,

      marginBottom:
        3,
    },

    name: {
      fontSize:
        15,

      lineHeight:
        19,

      fontWeight:
        "700",

      color:
        Theme.colors.text,
    },

    category: {
      fontSize:
        12,

      color:
        Theme.colors.textSecondary,

      marginTop:
        3,
    },

    priceRow: {
      flexDirection:
        "row",

      alignItems:
        "center",

      flexWrap:
        "wrap",

      gap:
        7,

      marginTop:
        7,
    },

    price: {
      fontSize:
        15,

      fontWeight:
        "700",

      color:
        Theme.colors.text,
    },

    oldPrice: {
      fontSize:
        12,

      color:
        Theme.colors.textMuted,

      textDecorationLine:
        "line-through",
    },

    priceUnavailable: {
      fontSize:
        12,

      color:
        Theme.colors.textMuted,
    },

    pressed: {
      opacity:
        0.8,
    },
  });