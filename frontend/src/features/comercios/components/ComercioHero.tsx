import { useState } from "react";

import {
  Image,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";

import {
  ArrowLeft,
  Heart,
  Store,
  ShoppingCart,
} from "lucide-react-native";

import {
  Theme,
} from "@/theme";

import {
  resolveCommerceImageUrl,
} from "@/features/comercios/utils/catalog.utils";

interface ComercioHeroProps {
  imageUrl?: string | null;

  onBack: () => void;

  onFavoritesPress: () => void;

  onCart: () => void;
}

export function ComercioHero({
  imageUrl,
  onBack,
  onFavoritesPress,
  onCart,
}: ComercioHeroProps) {
  const { width } = useWindowDimensions();
  const [imageFailed, setImageFailed] = useState(false);
  const resolvedImageUrl = resolveCommerceImageUrl(imageUrl);

  return (
    <View
      style={
        [
          styles.container,
          { height: Math.min(320, Math.max(220, width * 0.68)) },
        ]
      }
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
      ) : (
        <View
          style={
            styles.placeholder
          }>
          <Store size={56} color={Theme.colors.primary} strokeWidth={1.4} />
        </View>
      )}

      <View
        style={
          styles.overlay
        }
      />

      <Pressable
        onPress={onBack}
        accessibilityRole="button"
        accessibilityLabel="Volver a la tienda anterior"
        hitSlop={10}
        style={({
          pressed,
        }) => [
          styles.circleButton,
          styles.backButton,

          pressed &&
            styles.pressed,
        ]}
      >
        <ArrowLeft
          size={24}
          color="#111111"
          strokeWidth={2.2}
        />
      </Pressable>

      <View
        style={
          styles.actions
        }
      >
        <Pressable
          onPress={onFavoritesPress}
          accessibilityRole="button"
          accessibilityLabel="Ver productos favoritos"
          style={({
            pressed,
          }) => [
            styles.circleButton,

            pressed &&
              styles.pressed,
          ]}
        >
          <Heart
            size={24}
            color="#111111"
            fill="transparent"
            strokeWidth={2}
          />
        </Pressable>

        <Pressable
          onPress={onCart}
          accessibilityRole="button"
          accessibilityLabel="Abrir carrito"
          style={({
            pressed,
          }) => [
            styles.circleButton,

            pressed &&
              styles.pressed,
          ]}
        >
          <ShoppingCart
            size={24}
            color="#111111"
            strokeWidth={2}
          />
        </Pressable>
      </View>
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
        "#ECECEC",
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

      backgroundColor: "#EFEAFF",
      alignItems: "center",
      justifyContent: "center",
    },

    overlay: {
        position: "absolute",

        top: 0,
        right: 0,
        bottom: 0,
        left: 0,


      backgroundColor:
        "rgba(0,0,0,0.08)",
    },

    circleButton: {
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

    backButton: {
      position:
        "absolute",

      top:
        22,

      left:
        20,
    },

    actions: {
      position:
        "absolute",

      top:
        22,

      right:
        20,

      flexDirection:
        "row",

      gap:
        12,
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
