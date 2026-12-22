import { useState } from "react";

import {
  ImageBackground,
  Pressable,
  StyleSheet,
  View,
} from "react-native";

import {
  ArrowRight,
} from "lucide-react-native";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  Theme,
} from "@/theme";

import {
  resolveCommerceImageUrl,
} from "@/features/comercios/utils/catalog.utils";

interface ComercioPromoBannerProps {
  imageUrl?: string | null;

  onPress: () => void;
}

export function ComercioPromoBanner({
  imageUrl,
  onPress,
}: ComercioPromoBannerProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const resolvedImageUrl = resolveCommerceImageUrl(imageUrl);

  return (
    <View
      style={
        styles.container
      }
    >
      <ImageBackground
        source={
          resolvedImageUrl && !imageFailed
            ? {
                uri: resolvedImageUrl,
              }
            : undefined
        }
        onError={() => setImageFailed(true)}
        resizeMode="cover"
        style={
          styles.background
        }
        imageStyle={
          styles.image
        }
      >
        <View
          style={
            styles.overlay
          }
        />

        <View
          style={
            styles.content
          }
        >
          <AppText
            weight="medium"
            style={
              styles.eyebrow
            }
          >
            CATÁLOGO DE LA TIENDA
          </AppText>

          <AppText
            weight="bold"
            style={
              styles.title
            }
          >
            Explora su catálogo
          </AppText>

          <AppText
            style={
              styles.description
            }
          >
            Descubre los productos disponibles en este comercio.
          </AppText>

          <Pressable
            onPress={
              onPress
            }
            style={
              styles.button
            }
          >
            <AppText
              weight="medium"
              style={
                styles.buttonText
              }
            >
              Ver productos
            </AppText>

            <ArrowRight
              size={17}
              color="#111111"
            />
          </Pressable>
        </View>
      </ImageBackground>
    </View>
  );
}

const styles =
  StyleSheet.create({
    container: {
      marginHorizontal:
        20,

      marginTop:
        18,

      overflow:
        "hidden",

      borderRadius:
        22,

      backgroundColor:
        "#101817",
    },

    background: {
      height:
        220,

      justifyContent:
        "center",

      backgroundColor:
        "#332454",
    },

    image: {
      borderRadius:
        22,
    },

    overlay: {
      position: "absolute",

      top: 0,
      right: 0,
      bottom: 0,
      left: 0,

      backgroundColor:
        "rgba(0,0,0,0.44)",
    },

    content: {
      width:
        "100%",

      maxWidth:
        480,

      paddingHorizontal:
        20,

      paddingVertical:
        16,
    },

    eyebrow: {
      fontSize:
        9,

      letterSpacing:
        2,

      color:
        "#FFFFFF",
    },

    title: {
      marginTop:
        6,

      fontSize:
        22,

      lineHeight:
        29,

      color:
        "#FFFFFF",
    },

    description: {
      marginTop:
        5,

      fontSize:
        13,

      lineHeight:
        18,

      color:
        "#F0F0F0",
    },

    button: {
      alignSelf:
        "flex-start",

      minHeight:
        44,

      marginTop:
        12,

      paddingHorizontal:
        15,

      borderRadius:
        21,

      backgroundColor:
        Theme.colors.white,

      flexDirection:
        "row",

      alignItems:
        "center",

      gap:
        8,
    },

    buttonText: {
      fontSize:
        11,

      color:
        "#111111",
    },
  });
