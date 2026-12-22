import {
  Pressable,
  StyleSheet,
} from "react-native";

import {
  Search,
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

interface FavoritesExploreButtonProps {
  onPress: () => void;

  more?: boolean;
}

export function FavoritesExploreButton({
  onPress,
  more = false,
}: FavoritesExploreButtonProps) {
  return (
    <Pressable
      onPress={
        onPress
      }
      accessibilityRole="button"
      accessibilityLabel={
        more
          ? "Explorar más productos"
          : "Explorar productos"
      }
      style={({
        pressed,
      }) => [
        styles.button,

        pressed &&
          styles.buttonPressed,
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
        <Search
          size={21}
          color={
            Theme.colors.white
          }
          strokeWidth={2.2}
        />

        <AppText
          weight="bold"
          style={
            styles.text
          }
        >
          {more
            ? "Explorar más productos"
            : "Explorar productos"}
        </AppText>
      </LinearGradient>
    </Pressable>
  );
}

const styles =
  StyleSheet.create({
    button: {
      width:
        "100%",

      height:
        56,

      overflow:
        "hidden",

      borderRadius:
        17,

      shadowColor:
        "#6D28D9",

      shadowOffset: {
        width:
          0,

        height:
          6,
      },

      shadowOpacity:
        0.15,

      shadowRadius:
        12,

      elevation:
        4,
    },

    gradient: {
      flex:
        1,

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

    buttonPressed: {
      opacity:
        0.82,

      transform: [
        {
          scale:
            0.992,
        },
      ],
    },
  });