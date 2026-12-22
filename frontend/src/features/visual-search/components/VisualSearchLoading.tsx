import {
  ActivityIndicator,
  StyleSheet,
  View,
} from "react-native";

import {
  Search,
} from "lucide-react-native";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  Theme,
} from "@/theme";

interface VisualSearchLoadingProps {
  visible: boolean;
}

export function VisualSearchLoading({
  visible,
}: VisualSearchLoadingProps) {
  if (!visible) {
    return null;
  }

  return (
    <View
      style={
        styles.overlay
      }
      pointerEvents="auto"
    >
      <View
        style={
          styles.card
        }
      >
        <View
          style={
            styles.iconContainer
          }
        >
          <Search
            size={28}
            color={
              Theme.colors.primary
            }
          />
        </View>

        <ActivityIndicator
          size="large"
          color={
            Theme.colors.primary
          }
        />

        <AppText
          style={
            styles.title
          }
        >
          Buscando productos similares
        </AppText>

        <AppText
          style={
            styles.description
          }
        >
          Trovia está analizando la imagen con IA.
        </AppText>
      </View>
    </View>
  );
}

const styles =
  StyleSheet.create({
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
        "rgba(0, 0, 0, 0.48)",

      justifyContent:
        "center",

      alignItems:
        "center",

      paddingHorizontal:
        24,

      zIndex:
        100,

      elevation:
        100,
    },

    card: {
      width:
        "100%",

      maxWidth:
        320,

      borderRadius:
        24,

      backgroundColor:
        Theme.colors.white,

      paddingHorizontal:
        24,

      paddingVertical:
        28,

      alignItems:
        "center",

      gap:
        14,
    },

    iconContainer: {
      width:
        54,

      height:
        54,

      borderRadius:
        27,

      backgroundColor:
        Theme.colors.surface,

      justifyContent:
        "center",

      alignItems:
        "center",
    },

    title: {
      fontSize:
        17,

      fontWeight:
        "700",

      color:
        Theme.colors.text,

      textAlign:
        "center",
    },

    description: {
      fontSize:
        13,

      lineHeight:
        18,

      color:
        Theme.colors.textSecondary,

      textAlign:
        "center",
    },
  });