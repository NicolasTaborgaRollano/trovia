import {
  Pressable,
  StyleSheet,
  View,
} from "react-native";

import {
  Package,
} from "lucide-react-native";

import { AppText } from "@/components/Text/AppText";
import { Theme } from "@/theme";

interface TrackingErrorProps {
  message?: string | null;

  onBack: () => void;
}

export function TrackingError({
  message,
  onBack,
}: TrackingErrorProps) {
  return (
    <View
      style={
        styles.container
      }
    >
      <Package
        size={38}
        color={
          Theme.colors.primary
        }
      />

      <AppText
        style={
          styles.title
        }
      >
        Seguimiento no disponible
      </AppText>

      <AppText
        style={
          styles.description
        }
      >
        {message ||
          "No se encontró información de seguimiento para este pedido."}
      </AppText>

      <Pressable
        onPress={
          onBack
        }
        style={
          styles.button
        }
      >
        <AppText
          style={
            styles.buttonText
          }
        >
          Volver
        </AppText>
      </Pressable>
    </View>
  );
}

const styles =
  StyleSheet.create({
    container: {
      flex: 1,

      justifyContent:
        "center",

      alignItems:
        "center",

      paddingHorizontal:
        28,

      backgroundColor:
        Theme.colors.white,
    },

    title: {
      marginTop:
        16,

      fontSize:
        20,

      fontWeight:
        "700",

      color:
        Theme.colors.text,

      textAlign:
        "center",
    },

    description: {
      marginTop:
        8,

      fontSize:
        13,

      lineHeight:
        19,

      color:
        Theme.colors.textSecondary,

      textAlign:
        "center",
    },

    button: {
      marginTop:
        20,

      height:
        46,

      paddingHorizontal:
        24,

      borderRadius:
        15,

      backgroundColor:
        Theme.colors.primary,

      justifyContent:
        "center",

      alignItems:
        "center",
    },

    buttonText: {
      color:
        Theme.colors.white,

      fontWeight:
        "700",
    },
  });