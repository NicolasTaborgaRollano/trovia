import { useState } from "react";

import {
  Image,
  ImageSourcePropType,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";

import {
  ArrowLeft,
  ShoppingCart,
} from "lucide-react-native";

import {
  Theme,
} from "@/theme";

import {
  resolveCommerceImageUrl,
} from "@/features/comercios/utils/catalog.utils";

interface StoreCategoryHeroProps {
  imageUrl?: string | null;

  fallbackImage?: ImageSourcePropType | null;

  onBack: () => void;

  onCart: () => void;
}

export function StoreCategoryHero({
  imageUrl,
  fallbackImage,
  onBack,
  onCart,
}: StoreCategoryHeroProps) {
  const { width } = useWindowDimensions();
  const [imageFailed, setImageFailed] = useState(false);
  const resolvedImageUrl = resolveCommerceImageUrl(imageUrl);

  return (
    <View
      style={[
        styles.container,
        { height: Math.min(220, Math.max(175, width * 0.46)) },
      ]}
    >
      {resolvedImageUrl && !imageFailed ? (
        <Image
          source={{
            uri: resolvedImageUrl,
          }}
          resizeMode="cover"
          style={
            styles.image
          }
          onError={() => setImageFailed(true)}
        />
      ) : fallbackImage ? (
        <Image
          source={fallbackImage}
          resizeMode="cover"
          style={styles.image}
        />
      ) : (
        <View
          style={
            styles.placeholder
          }
        />
      )}

      <View
        style={
          styles.overlay
        }
      />

      <Pressable
        onPress={
          onBack
        }
        hitSlop={10}
        accessibilityRole="button"
        accessibilityLabel="Volver"
        style={({
          pressed,
        }) => [
          styles.backButton,

          pressed &&
            styles.pressed,
        ]}
      >
        <ArrowLeft
          size={25}
          color="#111111"
          strokeWidth={2.2}
        />
      </Pressable>

      <Pressable
        onPress={onCart}
        accessibilityRole="button"
        accessibilityLabel="Abrir carrito"
        style={({ pressed }) => [
          styles.cartButton,
          pressed && styles.pressed,
        ]}
      >
        <ShoppingCart
          size={23}
          color="#111111"
          strokeWidth={2}
        />
      </Pressable>
    </View>
  );
}

const styles =
  StyleSheet.create({
    container: {
      width:
        "100%",

      position:
        "relative",

      backgroundColor:
        "#EAEAEA",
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

      backgroundColor:
        "#E8E8E8",
    },

    overlay: {
      position:
        "absolute",

      top:
        0,

      right:
        0,

      bottom:
        0,

      left:
        0,

      backgroundColor:
        "rgba(0,0,0,0.08)",
    },

    backButton: {
      position:
        "absolute",

      top:
        20,

      left:
        20,

      width:
        50,

      height:
        50,

      borderRadius:
        25,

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
          3,
      },

      shadowOpacity:
        0.12,

      shadowRadius:
        8,

      elevation:
        4,
    },

    cartButton: {
      position: "absolute",
      top: 20,
      right: 20,
      width: 50,
      height: 50,
      borderRadius: 25,
      backgroundColor: Theme.colors.white,
      alignItems: "center",
      justifyContent: "center",
      shadowColor: "#000000",
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.12,
      shadowRadius: 8,
      elevation: 4,
    },

    pressed: {
      opacity:
        0.78,

      transform: [
        {
          scale:
            0.97,
        },
      ],
    },
  });
