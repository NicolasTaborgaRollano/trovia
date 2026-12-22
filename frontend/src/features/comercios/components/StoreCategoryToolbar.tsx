import {
  Pressable,
  StyleSheet,
  View,
} from "react-native";

import {
  ArrowUpDown,
  ChevronDown,
} from "lucide-react-native";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  Theme,
} from "@/theme";

interface StoreCategoryToolbarProps {
  cantidad: number;

  orden: string;

  onOrderPress: () => void;
}

export function StoreCategoryToolbar({
  cantidad,
  orden,
  onOrderPress,
}: StoreCategoryToolbarProps) {
  return (
    <View
      style={
        styles.container
      }
    >
      <AppText
        style={
          styles.count
        }
      >
        {cantidad}{" "}
        {cantidad === 1
          ? "producto"
          : "productos"}
      </AppText>

      <Pressable
        onPress={
          onOrderPress
        }
        accessibilityRole="button"
        accessibilityLabel="Cambiar orden de productos"
        style={({
          pressed,
        }) => [
          styles.orderButton,

          pressed &&
            styles.pressed,
        ]}
      >
        <ArrowUpDown
          size={19}
          color={
            Theme.colors.text
          }
          strokeWidth={1.8}
        />

        <AppText
          style={
            styles.orderText
          }
        >
          {orden}
        </AppText>

        <ChevronDown
          size={18}
          color={
            Theme.colors.text
          }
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

      minHeight:
        58,

      paddingHorizontal:
        20,

      flexDirection:
        "row",

      alignItems:
        "center",

      justifyContent:
        "space-between",

      gap:
        12,
    },

    count: {
      fontSize:
        13,

      lineHeight:
        19,

      color:
        Theme.colors.textSecondary,
    },

    orderButton: {
      minHeight:
        40,

      paddingHorizontal:
        12,

      borderWidth:
        1,

      borderColor:
        "#ECEAF2",

      borderRadius:
        22,

      backgroundColor:
        Theme.colors.white,

      flexDirection:
        "row",

      alignItems:
        "center",

      justifyContent:
        "center",

      gap:
        7,
    },

    orderText: {
      fontSize:
        12,

      lineHeight:
        16,

      color:
        Theme.colors.text,
    },

    pressed: {
      opacity:
        0.7,
    },
  });
