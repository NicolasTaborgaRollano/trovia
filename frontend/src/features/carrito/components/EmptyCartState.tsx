import {
  Pressable,
  StyleSheet,
  View,
} from "react-native";

import {
  Search,
  ShoppingBag,
  Sparkles,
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

import {
  CartExploreBenefits,
} from "@/features/carrito/components/CartExploreBenefits";

interface EmptyCartStateProps {
  onExplore: () => void;
}

export function EmptyCartState({
  onExplore,
}: EmptyCartStateProps) {
  return (
    <View
      style={
        styles.container
      }
    >
      {/* ===============================================
       * ILUSTRACIÓN
       * =============================================== */}

      <View
        style={
          styles.illustration
        }
      >
        <View
          style={
            styles.blobLeft
          }
        />

        <View
          style={
            styles.blobRight
          }
        />

        <View
          style={
            styles.floor
          }
        />

        <View
          style={
            styles.bagContainer
          }
        >
          <ShoppingBag
            size={74}
            color={
              Theme.colors.primary
            }
            strokeWidth={1.6}
          />
        </View>

        <View
          style={
            styles.sparkleLeft
          }
        >
          <Sparkles
            size={23}
            color="#A78BFA"
            strokeWidth={1.7}
          />
        </View>

        <View
          style={
            styles.sparkleRight
          }
        >
          <Sparkles
            size={18}
            color="#C4B5FD"
            strokeWidth={1.6}
          />
        </View>
      </View>

      {/* ===============================================
       * TEXTO
       * =============================================== */}

      <AppText
        weight="bold"
        style={
          styles.title
        }
      >
        Tu carrito está vacío
      </AppText>

      <AppText
        style={
          styles.description
        }
      >
        Agrega productos para encontrarlos aquí y continúa con tu compra.
      </AppText>

      {/* ===============================================
       * BENEFICIOS / EXPLORAR
       * =============================================== */}

      <CartExploreBenefits />

      {/* ===============================================
       * BOTÓN
       * =============================================== */}

      <Pressable
        onPress={
          onExplore
        }
        accessibilityRole="button"
        accessibilityLabel="Explorar productos"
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
            styles.buttonGradient
          }
        >
          <Search
            size={20}
            color={
              Theme.colors.white
            }
            strokeWidth={2.2}
          />

          <AppText
            weight="bold"
            style={
              styles.buttonText
            }
          >
            Explorar productos
          </AppText>
        </LinearGradient>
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

      paddingTop:
        4,

      alignItems:
        "center",
    },

    /*
     * ===================================================
     * ILUSTRACIÓN
     * ===================================================
     */

    illustration: {
      width:
        "100%",

      height:
        228,

      position:
        "relative",

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    blobLeft: {
      position:
        "absolute",

      left:
        "17%",

      top:
        54,

      width:
        92,

      height:
        92,

      borderRadius:
        46,

      backgroundColor:
        "#F2EDFF",
    },

    blobRight: {
      position:
        "absolute",

      right:
        "17%",

      top:
        36,

      width:
        72,

      height:
        72,

      borderRadius:
        36,

      backgroundColor:
        "#F7F3FF",
    },

    floor: {
      position:
        "absolute",

      bottom:
        34,

      width:
        178,

      height:
        24,

      borderRadius:
        90,

      backgroundColor:
        "#EEE8FF",
    },

    bagContainer: {
      width:
        134,

      height:
        134,

      borderRadius:
        42,

      backgroundColor:
        "#F3EEFF",

      borderWidth:
        1,

      borderColor:
        "#E5DCFF",

      alignItems:
        "center",

      justifyContent:
        "center",

      shadowColor:
        "#6D28D9",

      shadowOffset: {
        width:
          0,

        height:
          9,
      },

      shadowOpacity:
        0.08,

      shadowRadius:
        18,

      elevation:
        3,
    },

    sparkleLeft: {
      position:
        "absolute",

      left:
        "21%",

      top:
        49,
    },

    sparkleRight: {
      position:
        "absolute",

      right:
        "22%",

      bottom:
        54,
    },

    /*
     * ===================================================
     * TEXTO
     * ===================================================
     */

    title: {
      marginTop:
        -3,

      fontSize:
        24,

      lineHeight:
        30,

      color:
        Theme.colors.text,

      textAlign:
        "center",
    },

    description: {
      maxWidth:
        330,

      marginTop:
        8,

      paddingHorizontal:
        12,

      fontSize:
        13,

      lineHeight:
        19,

      color:
        Theme.colors.textSecondary,

      textAlign:
        "center",
    },

    /*
     * ===================================================
     * BOTÓN
     * ===================================================
     */

    button: {
      width:
        "100%",

      height:
        56,

      marginTop:
        0,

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
        0.16,

      shadowRadius:
        12,

      elevation:
        4,
    },

    buttonGradient: {
      flex:
        1,

      flexDirection:
        "row",

      alignItems:
        "center",

      justifyContent:
        "center",

      gap:
        9,
    },

    buttonText: {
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