import {
  StyleSheet,
  View,
} from "react-native";

import {
  MapPin,
} from "lucide-react-native";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  Theme,
} from "@/theme";

export function CheckoutIntroCard() {
  return (
    <View
      style={
        styles.container
      }
    >
      <View
        style={
          styles.iconContainer
        }
      >
        <MapPin
          size={27}
          color={
            Theme.colors.primary
          }
          strokeWidth={2}
        />
      </View>

      <View
        style={
          styles.content
        }
      >
        <AppText
          weight="bold"
          style={
            styles.title
          }
        >
          Datos de entrega
        </AppText>

        <AppText
          style={
            styles.description
          }
        >
          Confirma quién recibe y selecciona dónde entregar tu pedido.
        </AppText>
      </View>
    </View>
  );
}

const styles =
  StyleSheet.create({
    container: {
      width: "100%",

      minHeight: 104,

      paddingHorizontal: 16,

      paddingVertical: 17,

      borderRadius: 20,

      backgroundColor:
        Theme.colors.catback,

      flexDirection:
        "row",

      alignItems:
        "center",

      marginBottom: 14,
    },

    iconContainer: {
      width: 56,

      height: 56,

      borderRadius: 28,

      marginRight: 14,

      backgroundColor:
        "#EEE9FF",

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    content: {
      flex: 1,

      minWidth: 0,
    },

    title: {
      fontSize: 18,

      lineHeight: 23,

      color:
        Theme.colors.text,

      marginBottom: 4,
    },

    description: {
      maxWidth: 280,

      fontSize: 13,

      lineHeight: 19,

      color:
        Theme.colors
          .textSecondary,
    },
  });