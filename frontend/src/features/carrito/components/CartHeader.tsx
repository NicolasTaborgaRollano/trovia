import {
  Pressable,
  StyleSheet,
  View,
} from "react-native";

import {
  ArrowLeft,
  ShoppingBag,
} from "lucide-react-native";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  Theme,
} from "@/theme";

interface CartHeaderProps {
  cantidadTotal: number;

  onBack: () => void;
}

export function CartHeader({
  cantidadTotal,
  onBack,
}: CartHeaderProps) {
  return (
    <View
      style={
        styles.container
      }
    >
      {/* ===============================================
       * VOLVER
       * =============================================== */}

      <Pressable
        onPress={
          onBack
        }
        hitSlop={10}
        accessibilityRole="button"
        accessibilityLabel="Volver"
        style={({
          pressed,
        }) => [
          styles.backButton,

          pressed &&
            styles.pressed,
        ]}
      >
        <ArrowLeft
          size={24}
          color={
            Theme.colors.text
          }
          strokeWidth={2.2}
        />
      </Pressable>

      {/* ===============================================
       * CENTRO
       * =============================================== */}

      <View
        style={
          styles.center
        }
      >
        <AppText
          weight="bold"
          style={
            styles.title
          }
        >
          Carrito
        </AppText>

        <AppText
          numberOfLines={1}
          style={
            styles.subtitle
          }
        >
          Revisa tus productos antes de continuar
        </AppText>
      </View>

      {/* ===============================================
       * CARRITO
       * =============================================== */}

      <View
        style={
          styles.cartButton
        }
      >
        <ShoppingBag
          size={25}
          color={
            Theme.colors.text
          }
          strokeWidth={2}
        />

        {cantidadTotal >
          0 && (
          <View
            style={
              styles.badge
            }
          >
            <AppText
              weight="bold"
              style={
                styles.badgeText
              }
            >
              {cantidadTotal >
              99
                ? "99+"
                : cantidadTotal}
            </AppText>
          </View>
        )}
      </View>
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
        72,

      marginBottom:
        10,

      flexDirection:
        "row",

      alignItems:
        "flex-start",

      justifyContent:
        "space-between",
    },

    /*
     * ===================================================
     * VOLVER
     * ===================================================
     */

    backButton: {
      width:
        46,

      height:
        46,

      marginTop:
        2,

      borderRadius:
        23,

      backgroundColor:
        Theme.colors.catback,

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    /*
     * ===================================================
     * CENTRO
     * ===================================================
     */

    center: {
      flex:
        1,

      minWidth:
        0,

      paddingHorizontal:
        8,

      alignItems:
        "center",
    },

    title: {
      fontSize:
        27,

      lineHeight:
        33,

      color:
        Theme.colors.text,

      textAlign:
        "center",
    },

    subtitle: {
      maxWidth:
        290,

      marginTop:
        3,

      fontSize:
        12,

      lineHeight:
        17,

      color:
        Theme.colors.textSecondary,

      textAlign:
        "center",
    },

    /*
     * ===================================================
     * BOLSA
     * ===================================================
     */

    cartButton: {
      width:
        46,

      height:
        46,

      marginTop:
        2,

      position:
        "relative",

      borderRadius:
        23,

      backgroundColor:
        Theme.colors.catback,

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    /*
     * ===================================================
     * BADGE
     * ===================================================
     */

    badge: {
      position:
        "absolute",

      top:
        -3,

      right:
        -3,

      minWidth:
        20,

      height:
        20,

      paddingHorizontal:
        5,

      borderRadius:
        10,

      backgroundColor:
        Theme.colors.primary,

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    badgeText: {
      fontSize:
        9,

      lineHeight:
        11,

      color:
        Theme.colors.white,
    },

    pressed: {
      opacity:
        0.7,
    },
  });