import { useState } from "react";

import {
  Image,
  Pressable,
  StyleSheet,
  View,
} from "react-native";

import {
  Heart,
  Plus,
  ShoppingBag,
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

const CARD_CONTENT_HEIGHT = 92;

interface ComercioProductCardProps {
  producto: Producto;

  cardWidth?: number;

  favorito?: boolean;

  onPress: () => void;

  onFavorite: () => void;

  onAddCart: () => void;
}

export function ComercioProductCard({
  producto,
  cardWidth,
  favorito = false,
  onPress,
  onFavorite,
  onAddCart,
}: ComercioProductCardProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const imageUrl = resolveCommerceImageUrl(producto.imagen_url);
  const offerPrice = getProductOfferPrice(producto);
  const regularPrice = getFinitePrice(producto.precio);
  const price = offerPrice ?? regularPrice;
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

        cardWidth
          ? {
              width: cardWidth,
              height: cardWidth + CARD_CONTENT_HEIGHT,
              flexShrink: 0,
            }
          : null,

        pressed &&
          styles.pressed,
      ]}
    >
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
              size={34}
              color={
                Theme.colors.textMuted
              }
            />
          </View>
        )}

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
              ? `Quitar ${producto.nombre} de favoritos`
              : `Agregar ${producto.nombre} a favoritos`
          }
          style={
            styles.favorite
          }
        >
          <Heart
            size={20}
            color={
              favorito
                ? Theme.colors.primary
                : "#161616"
            }
            fill={
              favorito
                ? Theme.colors.primary
                : Theme.colors.white
            }
          />
        </Pressable>

        {hasOffer ? (
          <View
            style={
              styles.badge
            }
          >
            <AppText
              weight="medium"
              style={
                styles.badgeText
              }
            >
              Oferta
            </AppText>
          </View>
        ) : null}
      </View>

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

        <View
          style={
            styles.bottom
          }
        >
          <View style={styles.priceArea}>
            <AppText
              weight="bold"
              numberOfLines={1}
              style={
                styles.price
              }
            >
              {price !== null
                ? `Bs ${price.toFixed(2)}`
                : "Precio no disponible"}
            </AppText>

            {hasOffer && regularPrice !== null ? (
              <AppText
                style={
                  styles.oldPrice
                }
                numberOfLines={1}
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
            style={
              styles.addButton
            }
          >
            <Plus
              size={23}
              color={
                Theme.colors.primary
              }
              strokeWidth={2.3}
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
        20,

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
        0.06,

      shadowRadius:
        10,

      elevation:
        2,
    },

    pressed: {
      opacity:
        0.86,
    },

    imageArea: {
      width:
        "100%",

      aspectRatio:
        1,

      position:
        "relative",

      backgroundColor:
        "#F4F4F6",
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

    favorite: {
      position:
        "absolute",

      top:
        6,

      right:
        6,

      width:
        44,

      height:
        44,

      borderRadius:
        22,

      backgroundColor:
        Theme.colors.white,

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    badge: {
      position:
        "absolute",

      left:
        10,

      bottom:
        0,

      paddingHorizontal:
        9,

      paddingVertical:
        5,

      borderRadius:
        10,

      backgroundColor:
        "#E9DEFF",
    },

    badgeText: {
      fontSize:
        9,

      color:
        Theme.colors.primary,
    },

    content: {
      padding:
        11,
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
        -15,

      minHeight:
        14,

      fontSize:
        10,

      lineHeight:
        14,

      color:
        Theme.colors.textSecondary,
    },

    bottom: {
      marginTop:
        -10,

      height:
        44,

      flexShrink:
        0,

      flexDirection:
        "row",

      alignItems:
        "center",

      justifyContent:
        "space-between",

      gap:
        8,
    },

    priceArea: {
      flex:
        1,

      minWidth:
        0,
    },

    price: {
      fontSize:
        13,

      lineHeight:
        18,

      color:
        Theme.colors.text,
    },

    oldPrice: {
      marginTop:
        0,

      lineHeight:
        11,

      fontSize:
        9,

      color:
        Theme.colors.textMuted,

      textDecorationLine:
        "line-through",
    },

    addButton: {
      width:
        44,

      height:
        44,

      borderRadius:
        22,

      backgroundColor:
        "#F1EBFF",

      alignItems:
        "center",

      justifyContent:
        "center",
    },
  });
