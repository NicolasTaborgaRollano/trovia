import {
  Pressable,
  StyleSheet,
  View,
} from "react-native";

import {
  Trash2,
} from "lucide-react-native";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  Theme,
} from "@/theme";

interface CartProductHeaderProps {
  cantidadTotal: number;

  vaciando: boolean;

  onVaciar: () => void;
}

export function CartProductHeader({
  cantidadTotal,
  vaciando,
  onVaciar,
}: CartProductHeaderProps) {
  return (
    <View
      style={
        styles.container
      }
    >
      {/* ===============================================
       * CANTIDAD
       * =============================================== */}

      <AppText
        style={
          styles.count
        }
      >
        {cantidadTotal}{" "}
        {cantidadTotal === 1
          ? "producto"
          : "productos"}
      </AppText>

      {/* ===============================================
       * VACIAR
       * =============================================== */}

      <Pressable
        onPress={
          onVaciar
        }
        disabled={
          vaciando ||
          cantidadTotal === 0
        }
        accessibilityRole="button"
        accessibilityLabel="Vaciar carrito"
        style={({
          pressed,
        }) => [
          styles.clearButton,

          pressed &&
            !vaciando &&
            styles.pressed,

          vaciando &&
            styles.disabled,
        ]}
      >
        <AppText
          weight="medium"
          style={
            styles.clearText
          }
        >
          {vaciando
            ? "Vaciando..."
            : "Vaciar carrito"}
        </AppText>

        <Trash2
          size={18}
          color={
            Theme.colors.primary
          }
          strokeWidth={2}
        />
      </Pressable>
    </View>
  );
}

/*
 * =======================================================
 * STYLES
 * =======================================================
 */

const styles =
  StyleSheet.create({
    container: {
      width:
        "100%",

      minHeight:
        38,

      marginBottom:
        10,

      flexDirection:
        "row",

      alignItems:
        "center",

      justifyContent:
        "space-between",
    },

    count: {
      fontSize:
        14,

      lineHeight:
        19,

      color:
        Theme.colors.textSecondary,
    },

    clearButton: {
      minHeight:
        36,

      paddingLeft:
        12,

      flexDirection:
        "row",

      alignItems:
        "center",

      justifyContent:
        "center",

      gap:
        7,
    },

    clearText: {
      fontSize:
        14,

      lineHeight:
        18,

      color:
        Theme.colors.primary,
    },

    pressed: {
      opacity:
        0.65,
    },

    disabled: {
      opacity:
        0.5,
    },
  });