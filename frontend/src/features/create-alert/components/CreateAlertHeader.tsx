import {
  Image,
  Pressable,
  StyleSheet,
  View,
} from "react-native";

import {
  MaterialCommunityIcons,
} from "@expo/vector-icons";

import {
  router,
} from "expo-router";

import {
  AppText,
} from "@/components/Text";

import {
  Theme,
} from "@/theme";

const CAMPANA_IMAGE = require(
  "../../../../assets/images/Extras/campana2.png"
);

export function CreateAlertHeader() {
  function handleBack() {
    router.replace(
      "/(tabs)/notifications"
    );
  }

  return (
    <View
      style={
        styles.container
      }
    >
      {/*
       * ===============================================
       * BOTÓN ATRÁS
       * ===============================================
       */}

      <Pressable
        onPress={
          handleBack
        }
        style={({
          pressed,
        }) => [
          styles.backButton,

          pressed &&
            styles.pressed,
        ]}
        accessibilityRole="button"
        accessibilityLabel="Volver a notificaciones"
      >
        <MaterialCommunityIcons
          name="arrow-left"
          size={24}
          color={
            Theme.colors.text
          }
        />
      </Pressable>

      {/*
       * ===============================================
       * TEXTO
       * ===============================================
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
          Crear alerta
        </AppText>

        <AppText
          style={
            styles.subtitle
          }
        >
          Te avisaremos
        </AppText>
      </View>

      {/*
       * ===============================================
       * CAMPANA
       * ===============================================
       */}

      <View
        pointerEvents="none"
        style={
          styles.illustration
        }
      >
        <Image
          source={
            CAMPANA_IMAGE
          }
          resizeMode="contain"
          style={
            styles.bellImage
          }
        />
      </View>
    </View>
  );
}

const styles =
  StyleSheet.create({
    /*
     * ===================================================
     * CONTAINER
     * ===================================================
     */

    container: {
      minHeight: 82,

      marginHorizontal:
        Theme.spacing.lg,

      marginTop: 12,

      marginBottom: 10,

      flexDirection:
        "row",

      alignItems:
        "flex-start",

      position:
        "relative",
    },

    /*
     * ===================================================
     * BACK
     * ===================================================
     */

    backButton: {
      width: 46,

      height: 46,

      marginTop: 1,

      marginRight: 13,

      borderRadius: 23,

      backgroundColor:
        Theme.colors.catback,

      alignItems:
        "center",

      justifyContent:
        "center",

      zIndex: 5,
    },

    /*
     * ===================================================
     * TEXT
     * ===================================================
     */

    content: {
      flex: 1,

      minWidth: 0,

      paddingTop: 0,

      paddingRight: 54,
    },

    title: {
      fontSize: 23,

      lineHeight: 28,

      color:
        Theme.colors.text,
    },

    subtitle: {
      maxWidth: 265,

      marginTop: 2,

      fontSize: 12,

      lineHeight: 17,

      color:
        Theme.colors
          .textSecondary,
    },

    /*
     * ===================================================
     * CAMPANA
     * ===================================================
     */

    illustration: {
      width: 54,

      height: 54,

      position:
        "absolute",

      top: 1,

      right: 0,

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    bellImage: {
      width: 54,

      height: 54,
    },

    /*
     * ===================================================
     * PRESS
     * ===================================================
     */

    pressed: {
      opacity: 0.72,
    },
  });