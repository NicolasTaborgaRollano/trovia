import { useState } from "react";

import {
  Image,
  Pressable,
  StyleSheet,
  View,
} from "react-native";

import {
  Heart,
  ShoppingBag,
  ShoppingCart,
} from "lucide-react-native";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  Theme,
} from "@/theme";

import {
  Producto,
} from "@/features/home/services/producto.services";

import {
  getFinitePrice,
  getProductOfferPrice,
  resolveCommerceImageUrl,
} from "@/features/comercios/utils/catalog.utils";

interface StoreCategoryProductCardProps {
  producto: Producto;

  cardWidth?: number;

  favorito: boolean;

  onPress: () => void;

  onFavorite: () => void;

  onAddCart: () => void;
}

export function StoreCategoryProductCard({
  producto,
  cardWidth,
  favorito,
  onPress,
  onFavorite,
  onAddCart,
}: StoreCategoryProductCardProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const imageUrl = resolveCommerceImageUrl(producto.imagen_url);
  const offerPrice = getProductOfferPrice(producto);
  const regularPrice = getFinitePrice(producto.precio);
  const currentPrice = offerPrice ?? regularPrice;
  const hasOffer = offerPrice !== null;

  return (
    <Pressable
      onPress={
        onPress
      }
      style={({
        pressed,
      }) => [
        styles.card,

        cardWidth ? { width: cardWidth } : null,

        pressed &&
          styles.cardPressed,
      ]}
    >
      {/* ===============================================
       * IMAGEN
       * =============================================== */}

      <View
        style={
          styles.imageArea
        }
      >
        {imageUrl && !imageFailed ? (
          <Image
            source={{
              uri: imageUrl,
            }}
            resizeMode="cover"
            style={
              styles.image
            }
            onError={() => setImageFailed(true)}
          />
        ) : (
          <View
            style={
              styles.placeholder
            }
          >
            <ShoppingBag
              size={38}
              color={
                Theme.colors.textMuted
              }
              strokeWidth={1.5}
            />
          </View>
        )}

        {/* =============================================
         * FAVORITO
         * ============================================= */}

        <Pressable
          onPress={(
            event
          ) => {
            event.stopPropagation();

            onFavorite();
          }}
          accessibilityRole="button"
          accessibilityLabel={
            favorito
              ? "Quitar de favoritos"
              : "Agregar a favoritos"
          }
          style={({
            pressed,
          }) => [
            styles.favorite,

            pressed &&
              styles.favoritePressed,
          ]}
        >
          <Heart
            size={21}
            color={
              favorito
                ? Theme.colors.primary
                : "#171717"
            }
            fill={
              favorito
                ? Theme.colors.primary
                : "transparent"
            }
            strokeWidth={2}
          />
        </Pressable>

        {/* =============================================
         * OFERTA
         * ============================================= */}

        {hasOffer ? (
          <View
            style={
              styles.offerBadge
            }
          >
            <AppText
              weight="bold"
              style={
                styles.offerText
              }
            >
              Oferta
            </AppText>
          </View>
        ) : null}
      </View>

      {/* ===============================================
       * INFORMACIÓN
       * =============================================== */}

      <View
        style={
          styles.content
        }
      >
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
            styles.store
          }
        >
          {producto.comercio}
        </AppText>

        {/* =============================================
         * PRECIO + CARRITO
         * ============================================= */}

        <View
          style={
            styles.bottom
          }
        >
          <View
            style={
              styles.priceArea
            }
          >
            <AppText
              weight="bold"
              numberOfLines={1}
              style={
                styles.price
              }
            >
              {currentPrice !== null
                ? `Bs ${currentPrice.toFixed(2)}`
                : "Precio no disponible"}
            </AppText>

            {hasOffer && regularPrice !== null ? (
              <AppText
                style={
                  styles.oldPrice
                }
              >
                Bs {regularPrice.toFixed(2)}
              </AppText>
            ) : null}
          </View>

          <Pressable
            onPress={(
              event
            ) => {
              event.stopPropagation();

              onAddCart();
            }}
            accessibilityRole="button"
            accessibilityLabel={`Agregar ${producto.nombre} al carrito`}
            style={({
              pressed,
            }) => [
              styles.cartButton,

              pressed &&
                styles.cartPressed,
            ]}
          >
            <ShoppingCart
              size={22}
              color={
                Theme.colors.primary
              }
              strokeWidth={2}
            />
          </Pressable>
        </View>
      </View>
    </Pressable>
  );
}

const styles =
  StyleSheet.create({
    card: {
      overflow:
        "hidden",

      borderWidth:
        1,

      borderColor:
        "#F0EDF5",

      borderRadius:
        19,

      flexGrow:
        0,

      flexShrink:
        1,

      backgroundColor:
        Theme.colors.white,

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
        9,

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

    imageArea: {
      width:
        "100%",

      aspectRatio:
        1,

      position:
        "relative",

      backgroundColor:
        "#F2F2F4",
    },

    image: {
      width:
        "100%",

      height:
        "100%",
    },

    placeholder: {
      flex:
        1,

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    /*
     * ===================================================
     * FAVORITO
     * ===================================================
     */

    favorite: {
      position:
        "absolute",

      top:
        10,

      right:
        10,

      width:
        36,

      height:
        36,

      borderRadius:
        18,

      backgroundColor:
        Theme.colors.white,

      alignItems:
        "center",

      justifyContent:
        "center",

      shadowColor:
        "#000000",

      shadowOffset: {
        width:
          0,

        height:
          2,
      },

      shadowOpacity:
        0.08,

      shadowRadius:
        5,

      elevation:
        2,
    },

    favoritePressed: {
      opacity:
        0.7,
    },

    /*
     * ===================================================
     * OFERTA
     * ===================================================
     */

    offerBadge: {
      position:
        "absolute",

      left:
        10,

      bottom:
        9,

      paddingHorizontal:
        10,

      paddingVertical:
        5,

      borderRadius:
        10,

      backgroundColor:
        "#FFD8DE",
    },

    offerText: {
      fontSize:
        10,

      lineHeight:
        13,

      color:
        "#D9334C",
    },

    /*
     * ===================================================
     * CONTENIDO
     * ===================================================
     */

    content: {
      paddingHorizontal:
        11,

      paddingTop:
        10,

      paddingBottom:
        10,
    },

    name: {
      fontSize:
        13,

      lineHeight:
        17,

      minHeight:
        34,

      color:
        Theme.colors.text,
    },

    store: {
      marginTop:
        3,

      fontSize:
        10,

      lineHeight:
        14,

      color:
        Theme.colors.textSecondary,
    },

    /*
     * ===================================================
     * PRECIO
     * ===================================================
     */

    bottom: {
      marginTop:
        10,

      flexDirection:
        "row",

      alignItems:
        "center",

      justifyContent:
        "space-between",

      gap:
        6,
    },

    priceArea: {
      flex:
        1,

      minWidth:
        0,
    },

    price: {
      fontSize:
        14,

      lineHeight:
        18,

      color:
        Theme.colors.text,
    },

    oldPrice: {
      marginTop:
        2,

      fontSize:
        9,

      lineHeight:
        12,

      color:
        Theme.colors.textMuted,

      textDecorationLine:
        "line-through",
    },

    /*
     * ===================================================
     * CARRITO
     * ===================================================
     */

    cartButton: {
      width:
        38,

      height:
        38,

      borderRadius:
        19,

      backgroundColor:
        "#F1EBFF",

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    cartPressed: {
      opacity:
        0.72,

      transform: [
        {
          scale:
            0.96,
        },
      ],
    },
  });
