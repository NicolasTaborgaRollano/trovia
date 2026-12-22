import {
  Pressable,
  StyleSheet,
} from "react-native";

import {
  ArrowRight,
  ShoppingBag,
} from "lucide-react-native";

import {
  LinearGradient,
} from "expo-linear-gradient";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  Theme,
} from "@/theme";

interface CartCheckOutButtonProps {
  disabled?: boolean;

  onPress: () => void;
}

export function CartCheckOutButton({
  disabled = false,
  onPress,
}: CartCheckOutButtonProps) {
  return (
    <Pressable
      disabled={
        disabled
      }
      onPress={
        onPress
      }
      accessibilityRole="button"
      accessibilityLabel="Continuar compra"
      style={({
        pressed,
      }) => [
        styles.container,

        pressed &&
          !disabled &&
          styles.pressed,

        disabled &&
          styles.disabled,
      ]}
    >
      <LinearGradient
        colors={[
          Theme.colors.primary,
          "#8B5CF6",
        ]}
        start={{
          x: 0,
          y: 0.5,
        }}
        end={{
          x: 1,
          y: 0.5,
        }}
        style={
          styles.gradient
        }
      >
        <ShoppingBag
          size={20}
          color={
            Theme.colors.white
          }
          strokeWidth={2}
        />

        <AppText
          weight="bold"
          style={
            styles.text
          }
        >
          Continuar compra
        </AppText>

        <ArrowRight
          size={20}
          color={
            Theme.colors.white
          }
          strokeWidth={2.2}
        />
      </LinearGradient>
    </Pressable>
  );
}

const styles =
  StyleSheet.create({
    container: {
      width:
        "100%",

      height:
        58,

      marginTop:
        14,

      borderRadius:
        18,

      overflow:
        "hidden",

      shadowColor:
        "#6D28D9",

      shadowOffset: {
        width:
          0,

        height:
          6,
      },

      shadowOpacity:
        0.18,

      shadowRadius:
        12,

      elevation:
        4,
    },

    gradient: {
      flex:
        1,

      paddingHorizontal:
        18,

      flexDirection:
        "row",

      alignItems:
        "center",

      justifyContent:
        "center",

      gap:
        10,
    },

    text: {
      fontSize:
        15,

      lineHeight:
        20,

      color:
        Theme.colors.white,
    },

    pressed: {
      opacity:
        0.82,

      transform: [
        {
          scale:
            0.992,
        },
      ],
    },

    disabled: {
      opacity:
        0.5,
    },
  });