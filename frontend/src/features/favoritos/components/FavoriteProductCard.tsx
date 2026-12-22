import {
  Image,
  Pressable,
  StyleSheet,
  View,
} from "react-native";

import {
  ActivityIndicator,
} from "react-native";

import {
  ChevronRight,
  Heart,
  ShoppingBag,
  Trash2,
} from "lucide-react-native";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  Theme,
} from "@/theme";

import {
  FavoritoProducto,
} from "@/features/home/services/favorito.services";

interface FavoriteProductCardProps {
  producto: FavoritoProducto;

  editing: boolean;

  removing: boolean;

  onPress: (
    productoId: string
  ) => void;

  onRemove: (
    productoId: string
  ) => void;
}

export function FavoriteProductCard({
  producto,
  editing,
  removing,
  onPress,
  onRemove,
}: FavoriteProductCardProps) {
  const hasOffer =
    producto.precio_oferta !==
      null &&
    producto.precio_oferta !==
      undefined;

  const precioActual =
    hasOffer
      ? Number(
          producto.precio_oferta
        )
      : Number(
          producto.precio ?? 0
        );

  return (
    <Pressable
      onPress={() =>
        onPress(
          producto.id
        )
      }
      style={({
        pressed,
      }) => [
        styles.card,

        pressed &&
          styles.cardPressed,
      ]}
    >
      {/* ===============================================
       * IMAGEN
       * =============================================== */}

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
            resizeMode="cover"
            style={
              styles.image
            }
          />
        ) : (
          <View
            style={
              styles.imagePlaceholder
            }
          >
            <ShoppingBag
              size={36}
              color={
                Theme.colors.textMuted
              }
              strokeWidth={1.6}
            />
          </View>
        )}

        {hasOffer ? (
          <View
            style={
              styles.offerBadge
            }
          >
            <AppText
              weight="bold"
              style={
                styles.offerBadgeText
              }
            >
              Oferta
            </AppText>
          </View>
        ) : null}
      </View>

      {/* ===============================================
       * CONTENIDO
       * =============================================== */}

      <View
        style={
          styles.content
        }
      >
        <AppText
          numberOfLines={1}
          style={
            styles.store
          }
        >
          {producto.comercio}
        </AppText>

        <AppText
          weight="bold"
          numberOfLines={2}
          style={
            styles.name
          }
        >
          {producto.nombre}
        </AppText>

        <AppText
          numberOfLines={1}
          style={
            styles.category
          }
        >
          {producto.categoria}
        </AppText>

        <View
          style={
            styles.priceRow
          }
        >
          <AppText
            weight="bold"
            style={
              styles.price
            }
          >
            Bs{" "}
            {precioActual.toFixed(
              2
            )}
          </AppText>

          {hasOffer &&
          producto.precio !==
            null ? (
            <AppText
              style={
                styles.oldPrice
              }
            >
              Bs{" "}
              {Number(
                producto.precio
              ).toFixed(
                2
              )}
            </AppText>
          ) : null}
        </View>

        <Pressable
          onPress={(
            event
          ) => {
            event.stopPropagation();

            onPress(
              producto.id
            );
          }}
          style={({
            pressed,
          }) => [
            styles.viewButton,

            pressed &&
              styles.viewButtonPressed,
          ]}
        >
          <AppText
            weight="medium"
            style={
              styles.viewButtonText
            }
          >
            Ver producto
          </AppText>

          <ChevronRight
            size={17}
            color={
              Theme.colors.primary
            }
            strokeWidth={2.2}
          />
        </Pressable>
      </View>

      {/* ===============================================
       * FAVORITO / EDITAR
       * =============================================== */}

      <Pressable
        disabled={
          removing
        }
        onPress={(
          event
        ) => {
          event.stopPropagation();

          onRemove(
            producto.id
          );
        }}
        style={({
          pressed,
        }) => [
          styles.favoriteButton,

          pressed &&
            styles.favoritePressed,

          removing &&
            styles.disabled,
        ]}
        accessibilityRole="button"
        accessibilityLabel="Quitar de favoritos"
      >
        {removing ? (
          <ActivityIndicator
            size="small"
            color={
              Theme.colors.primary
            }
          />
        ) : editing ? (
          <Trash2
            size={21}
            color={
              Theme.colors.primary
            }
            strokeWidth={2}
          />
        ) : (
          <Heart
            size={25}
            color={
              Theme.colors.primary
            }
            fill={
              Theme.colors.primary
            }
            strokeWidth={2}
          />
        )}
      </Pressable>
    </Pressable>
  );
}

const styles =
  StyleSheet.create({
    card: {
      width:
        "100%",

      minHeight:
        190,

      marginBottom:
        14,

      padding:
        12,

      borderWidth:
        1,

      borderColor:
        "#EEEAF4",

      borderRadius:
        20,

      backgroundColor:
        Theme.colors.white,

      flexDirection:
        "row",

      shadowColor:
        "#000000",

      shadowOffset: {
        width:
          0,

        height:
          4,
      },

      shadowOpacity:
        0.05,

      shadowRadius:
        10,

      elevation:
        2,
    },

    cardPressed: {
      opacity:
        0.88,
    },

    /*
     * ===================================================
     * IMAGEN
     * ===================================================
     */

    imageContainer: {
      width:
        132,

      height:
        166,

      overflow:
        "hidden",

      borderRadius:
        16,

      backgroundColor:
        "#F4F3F6",
    },

    image: {
      width:
        "100%",

      height:
        "100%",
    },

    imagePlaceholder: {
      flex:
        1,

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    offerBadge: {
      position:
        "absolute",

      top:
        9,

      left:
        9,

      paddingHorizontal:
        9,

      paddingVertical:
        5,

      borderRadius:
        9,

      backgroundColor:
        "#FF6B7D",
    },

    offerBadgeText: {
      fontSize:
        10,

      lineHeight:
        13,

      color:
        Theme.colors.white,
    },

    /*
     * ===================================================
     * CONTENIDO
     * ===================================================
     */

    content: {
      flex:
        1,

      minWidth:
        0,

      paddingTop:
        4,

      paddingBottom:
        1,

      paddingLeft:
        14,
    },

    store: {
      paddingRight:
        34,

      fontSize:
        11,

      lineHeight:
        15,

      color:
        Theme.colors.textSecondary,
    },

    name: {
      marginTop:
        4,

      paddingRight:
        30,

      fontSize:
        17,

      lineHeight:
        21,

      color:
        Theme.colors.text,
    },

    category: {
      marginTop:
        3,

      fontSize:
        11,

      lineHeight:
        15,

      color:
        Theme.colors.textSecondary,
    },

    priceRow: {
      marginTop:
        12,

      flexDirection:
        "row",

      alignItems:
        "center",

      flexWrap:
        "wrap",

      gap:
        8,
    },

    price: {
      fontSize:
        17,

      lineHeight:
        21,

      color:
        Theme.colors.primary,
    },

    oldPrice: {
      fontSize:
        10,

      lineHeight:
        14,

      color:
        Theme.colors.textMuted,

      textDecorationLine:
        "line-through",
    },

    /*
     * ===================================================
     * VER PRODUCTO
     * ===================================================
     */

    viewButton: {
      alignSelf:
        "flex-end",

      minHeight:
        39,

      marginTop:
        "auto",

      paddingHorizontal:
        13,

      borderRadius:
        12,

      backgroundColor:
        "#F2EEFF",

      flexDirection:
        "row",

      alignItems:
        "center",

      justifyContent:
        "center",

      gap:
        4,
    },

    viewButtonPressed: {
      opacity:
        0.72,
    },

    viewButtonText: {
      fontSize:
        11,

      lineHeight:
        15,

      color:
        Theme.colors.primary,
    },

    /*
     * ===================================================
     * FAVORITO
     * ===================================================
     */

    favoriteButton: {
      position:
        "absolute",

      top:
        13,

      right:
        13,

      width:
        38,

      height:
        38,

      borderRadius:
        19,

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    favoritePressed: {
      backgroundColor:
        "#F2EEFF",
    },

    disabled: {
      opacity:
        0.45,
    },
  });