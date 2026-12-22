import {
  Image,
  Pressable,
  StyleSheet,
  View,
} from "react-native";

import {
  router,
} from "expo-router";

import {
  ChevronRight,
} from "lucide-react-native";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  Theme,
} from "@/theme";

export function HeroBanner() {
  function handleExplore() {
    router.push(
      "/(tabs)/explore"
    );
  }

  return (
    <View
      style={
        styles.container
      }
    >
      {/* IMAGEN */}
      <Image
        source={require(
          "../../../../assets/images/Extras/hero-banner.png"
        )}
        resizeMode="cover"
        style={
          styles.heroImage
        }
      />

      {/* CAPA CLARA PARA EL TEXTO */}
      <View
        style={
          styles.leftOverlay
        }
      />

      {/* CONTENIDO */}
      <View
        style={
          styles.content
        }
      >
        <View
          style={
            styles.titleContainer
          }
        >
          <AppText
            weight="medium"
            style={
              styles.title
            }
          >
            Inspírate
          </AppText>

          <AppText
            weight="medium"
            style={
              styles.title
            }
          >
            Descubre
          </AppText>

          <AppText
            weight="medium"
            style={
              styles.titlePrimary
            }
          >
            Compra Local
          </AppText>
        </View>

        <AppText
          style={
            styles.subtitle
          }
        >
          Miles de productos,{"\n"}
          una sola app.
        </AppText>

        <Pressable
          onPress={
            handleExplore
          }
          style={({
            pressed,
          }) => [
            styles.button,

            pressed &&
              styles.buttonPressed,
          ]}
        >
          <AppText
            weight="medium"
            style={
              styles.buttonText
            }
          >
            Explorar
          </AppText>

          <ChevronRight
            size={19}
            color="#FFFFFF"
            strokeWidth={2}
          />
        </Pressable>
      </View>
    </View>
  );
}

const styles =
  StyleSheet.create({
    /*
     * ===================================================
     * BANNER
     * ===================================================
     */
    container: {
      height:
        190,

      /*
       * Antes estaba más separado.
       * Bajamos el espacio blanco lateral.
       */
      marginHorizontal:
        -5,

      marginBottom:
        22,

      /*
       * Más cuadrado, menos redondeado.
       */
      borderRadius:
        18,

      overflow:
        "hidden",

      position:
        "relative",

      backgroundColor:
        "#EFECE9",
    },

    /*
     * ===================================================
     * IMAGEN
     * ===================================================
     */
    heroImage: {
      position:
        "absolute",

      top:
        0,

      bottom:
        0,

      /*
       * La movemos un poco para que la pareja
       * siga viéndose bien dentro del banner.
       */
      right:
        -50,

      width:
        "100%",

      height:
        "100%",
    },

    /*
     * ===================================================
     * OVERLAY IZQUIERDO
     * ===================================================
     */
    leftOverlay: {
      position:
        "absolute",

      top:
        0,

      bottom:
        0,

      left:
        0,

      width:
        "0%",

      backgroundColor:
        "rgba(244, 241, 238, 0.88)",
    },

    /*
     * ===================================================
     * CONTENIDO
     * ===================================================
     */
    content: {
      position:
        "absolute",

      top:
        0,

      bottom:
        0,

      left:
        0,

      width:
        "50%",

      paddingLeft:
        18,

      paddingRight:
        8,

      paddingTop:
        18,

      paddingBottom:
        18,

      justifyContent:
        "center",

      alignItems:
        "flex-start",
    },

    /*
     * ===================================================
     * TÍTULO
     * ===================================================
     */
    titleContainer: {
      marginBottom:
        10,
    },

    title: {
      fontSize:
        22,

      lineHeight:
        24,

      color:
        "#151515",

      letterSpacing:
        -0.4,
    },

    titlePrimary: {
      fontSize:
        22,

      lineHeight:
        24,

      color:
        Theme.colors.primary,

      letterSpacing:
        -0.4,
    },

    /*
     * ===================================================
     * SUBTÍTULO
     * ===================================================
     */
    subtitle: {
      fontSize:
        12,

      lineHeight:
        16,

      color:
        "#716C73",

      marginBottom:
        16,
    },

    /*
     * ===================================================
     * BOTÓN
     * ===================================================
     */
    button: {
      height:
        40,

      paddingHorizontal:
        16,

      borderRadius:
        13,

      backgroundColor:
        "#151515",

      flexDirection:
        "row",

      alignItems:
        "center",

      justifyContent:
        "center",

      gap:
        7,
    },

    buttonPressed: {
      opacity:
        0.82,

      transform: [
        {
          scale:
            0.98,
        },
      ],
    },

    buttonText: {
      fontSize:
        13,

      lineHeight:
        17,

      color:
        "#FFFFFF",
    },
  });