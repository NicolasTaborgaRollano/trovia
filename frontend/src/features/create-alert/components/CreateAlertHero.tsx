import {
  StyleSheet,
  View,
} from "react-native";

import {
  BellPlus,
} from "lucide-react-native";

import {
  AppText,
} from "@/components/Text";

import {
  Theme,
} from "@/theme";

export function CreateAlertHero() {
  return (
    <View
      style={
        styles.container
      }
    >
      {/*
       * DECORACIÓN
       */}

      <View
        pointerEvents="none"
        style={
          styles.circleBig
        }
      />

      <View
        pointerEvents="none"
        style={
          styles.circleSmall
        }
      />

      {/*
       * ICONO
       */}

      <View
        style={
          styles.iconContainer
        }
      >
        <BellPlus
          size={29}
          color={
            Theme.colors.primary
          }
          strokeWidth={2}
        />
      </View>

      {/*
       * TEXTO
       */}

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
          ¿Qué estás buscando?
        </AppText>

        <AppText
          style={
            styles.description
          }
        >
          Crea una alerta y Trovia buscará coincidencias por ti.
        </AppText>
      </View>
    </View>
  );
}

const styles =
  StyleSheet.create({
    container: {
      minHeight: 112,

      marginHorizontal:
        Theme.spacing.lg,

      marginBottom: 22,

      paddingHorizontal: 18,

      paddingVertical: 17,

      position: "relative",

      overflow: "hidden",

      borderRadius: 20,

      backgroundColor:
        "#F3EEFF",

      flexDirection: "row",

      alignItems: "center",
    },

    /*
     * ICONO
     */

    iconContainer: {
      width: 58,

      height: 58,

      marginRight: 16,

      borderRadius: 17,

      backgroundColor:
        "#E8DFFF",

      alignItems: "center",

      justifyContent: "center",

      zIndex: 2,
    },

    /*
     * TEXTO
     */

    content: {
      flex: 1,

      minWidth: 0,

      zIndex: 2,
    },

    title: {
      fontSize: 17,

      lineHeight: 22,

      color:
        Theme.colors.text,
    },

    description: {
      maxWidth: 245,

      marginTop: 4,

      fontSize: 12,

      lineHeight: 17,

      color:
        Theme.colors
          .textSecondary,
    },

    /*
     * DECORACIÓN DERECHA
     */

    circleBig: {
      width: 126,

      height: 126,

      position: "absolute",

      right: -49,

      bottom: -63,

      borderRadius: 63,

      backgroundColor:
        "#E4DAFF",
    },

    circleSmall: {
      width: 82,

      height: 82,

      position: "absolute",

      right: -24,

      top: -39,

      borderRadius: 41,

      backgroundColor:
        "#EEE8FF",

      opacity: 0.85,
    },
  });