import {
  Image,
  StyleSheet,
  View,
} from "react-native";

import {
  Bell,
  Heart,
  ShoppingCart,
} from "lucide-react-native";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  Theme,
} from "@/theme";

import {
  FavoritesExploreButton,
} from "./FavoritesExploreButton";

interface EmptyFavoritesStateProps {
  onExplore: () => void;
}

export function EmptyFavoritesState({
  onExplore,
}: EmptyFavoritesStateProps) {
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
        <Image
          source={require(
            "../../../../assets/images/Extras/favorito.png"
          )}
          resizeMode="contain"
          style={
            styles.emptyImage
          }
        />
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
        Todavía no tienes favoritos
      </AppText>

      <AppText
        style={
          styles.description
        }
      >
        Guarda los productos que te gusten para encontrarlos aquí más fácilmente.
      </AppText>

      {/* ===============================================
       * BENEFICIOS
       * =============================================== */}

      <View
        style={
          styles.benefits
        }
      >
        {/* =============================================
         * GUARDA
         * ============================================= */}

        <View
          style={
            styles.benefit
          }
        >
          <View
            style={
              styles.iconContainer
            }
          >
            <Heart
              size={25}
              color={
                Theme.colors.primary
              }
              strokeWidth={2}
            />
          </View>

          <AppText
            weight="bold"
            style={
              styles.benefitTitle
            }
          >
            Guarda
          </AppText>

          <AppText
            style={
              styles.benefitText
            }
          >
            Tus productos favoritos
          </AppText>
        </View>

        {/* =============================================
         * ALERTAS
         * ============================================= */}

        <View
          style={
            styles.benefit
          }
        >
          <View
            style={
              styles.iconContainer
            }
          >
            <Bell
              size={25}
              color={
                Theme.colors.primary
              }
              strokeWidth={2}
            />
          </View>

          <AppText
            weight="bold"
            style={
              styles.benefitTitle
            }
          >
            Recibe alertas
          </AppText>

          <AppText
            style={
              styles.benefitText
            }
          >
            Te avisaremos de ofertas y cambios de precio
          </AppText>
        </View>

        {/* =============================================
         * COMPRA
         * ============================================= */}

        <View
          style={
            styles.benefit
          }
        >
          <View
            style={
              styles.iconContainer
            }
          >
            <ShoppingCart
              size={25}
              color={
                Theme.colors.primary
              }
              strokeWidth={2}
            />
          </View>

          <AppText
            weight="bold"
            style={
              styles.benefitTitle
            }
          >
            Compra fácil
          </AppText>

          <AppText
            style={
              styles.benefitText
            }
          >
            Encuéntralos rápidamente en un solo lugar
          </AppText>
        </View>
      </View>

      {/* ===============================================
       * EXPLORAR
       * =============================================== */}

      <View
        style={
          styles.explore
        }
      >
        <FavoritesExploreButton
          onPress={
            onExplore
          }
        />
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
        330,

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    emptyImage: {
      width:
        285,

      height:
        285,
    },

    /*
     * ===================================================
     * TEXTO
     * ===================================================
     */

    title: {
      marginTop:
        -5,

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
        10,

      paddingHorizontal:
        8,

      fontSize:
        14,

      lineHeight:
        21,

      color:
        Theme.colors.textSecondary,

      textAlign:
        "center",
    },

    /*
     * ===================================================
     * BENEFICIOS
     * ===================================================
     */

    benefits: {
      width:
        "100%",

      marginTop:
        34,

      paddingHorizontal:
        10,

      paddingVertical:
        22,

      borderRadius:
        22,

      backgroundColor:
        "#F7F4FF",

      flexDirection:
        "row",

      alignItems:
        "flex-start",

      gap:
        8,
    },

    benefit: {
      flex:
        1,

      minWidth:
        0,

      alignItems:
        "center",
    },

    iconContainer: {
      width:
        50,

      height:
        50,

      borderRadius:
        16,

      backgroundColor:
        "#EEE8FF",

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    benefitTitle: {
      marginTop:
        10,

      fontSize:
        12.5,

      lineHeight:
        17,

      color:
        Theme.colors.text,

      textAlign:
        "center",
    },

    benefitText: {
      maxWidth:
        105,

      marginTop:
        5,

      fontSize:
        9.5,

      lineHeight:
        14,

      color:
        Theme.colors.textSecondary,

      textAlign:
        "center",
    },

    /*
     * ===================================================
     * EXPLORAR
     * ===================================================
     */

    explore: {
      width:
        "100%",

      marginTop:
        40,

      marginBottom:
        10,
    },
  });