import {
  StyleSheet,
  View,
} from "react-native";

import {
  Heart,
  Sparkles,
} from "lucide-react-native";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  Theme,
} from "@/theme";

import {
  FavoritoProducto,
} from "@/features/home/services/favorito.services";

import {
  FavoriteProductCard,
} from "./FavoriteProductCard";

import {
  FavoritesExploreButton,
} from "./FavoritesExploreButton";

interface FavoritesFullStateProps {
  favoritos: FavoritoProducto[];

  editing: boolean;

  removingId: string | null;

  onProductoPress: (
    productoId: string
  ) => void;

  onRemove: (
    productoId: string
  ) => void;

  onExplore: () => void;
}

export function FavoritesFullState({
  favoritos,
  editing,
  removingId,
  onProductoPress,
  onRemove,
  onExplore,
}: FavoritesFullStateProps) {
  return (
    <View
      style={
        styles.container
      }
    >
      {/* ===============================================
       * HERO PEQUEÑO
       * =============================================== */}

      <View
        style={
          styles.infoCard
        }
      >
        <View
          style={
            styles.infoIcon
          }
        >
          <Heart
            size={29}
            color={
              Theme.colors.primary
            }
            strokeWidth={2}
          />
        </View>

        <View
          style={
            styles.infoContent
          }
        >
          <AppText
            weight="bold"
            style={
              styles.infoTitle
            }
          >
            Productos que te gustan
          </AppText>

          <AppText
            style={
              styles.infoDescription
            }
          >
            Guárdalos para encontrarlos fácilmente y recibir alertas de ofertas.
          </AppText>
        </View>

        <View
          style={
            styles.infoDecoration
          }
        >
          <Heart
            size={28}
            color="#7357EE"
            fill="#8B6CF6"
            strokeWidth={1.3}
          />

          <View
            style={
              styles.sparkle
            }
          >
            <Sparkles
              size={18}
              color="#8B5CF6"
            />
          </View>
        </View>
      </View>

      {/* ===============================================
       * LISTA
       * =============================================== */}

      <View
        style={
          styles.products
        }
      >
        {favoritos.map(
          (
            producto
          ) => (
            <FavoriteProductCard
              key={
                producto.favorito_id
              }
              producto={
                producto
              }
              editing={
                editing
              }
              removing={
                removingId ===
                producto.id
              }
              onPress={
                onProductoPress
              }
              onRemove={
                onRemove
              }
            />
          )
        )}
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
          more
          onPress={
            onExplore
          }
        />
      </View>
    </View>
  );
}

const styles =
  StyleSheet.create({
    container: {
      width:
        "100%",
    },

    /*
     * ===================================================
     * HERO
     * ===================================================
     */

    infoCard: {
      width:
        "100%",

      minHeight:
        112,

      marginTop:
        18,

      paddingHorizontal:
        16,

      paddingVertical:
        16,

      borderRadius:
        20,

      backgroundColor:
        "#F7F4FF",

      flexDirection:
        "row",

      alignItems:
        "center",
    },

    infoIcon: {
      width:
        54,

      height:
        54,

      marginRight:
        13,

      borderRadius:
        18,

      backgroundColor:
        "#EEE8FF",

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    infoContent: {
      flex:
        1,

      minWidth:
        0,

      paddingRight:
        10,
    },

    infoTitle: {
      fontSize:
        16,

      lineHeight:
        20,

      color:
        Theme.colors.text,
    },

    infoDescription: {
      marginTop:
        5,

      fontSize:
        11,

      lineHeight:
        16,

      color:
        Theme.colors.textSecondary,
    },

    infoDecoration: {
      width:
        52,

      height:
        52,

      borderRadius:
        18,

      backgroundColor:
        Theme.colors.white,

      alignItems:
        "center",

      justifyContent:
        "center",

      position:
        "relative",
    },

    sparkle: {
      position:
        "absolute",

      right:
        -7,

      top:
        -9,
    },

    /*
     * ===================================================
     * PRODUCTOS
     * ===================================================
     */

    products: {
      marginTop:
        22,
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
        10,

      marginBottom:
        10,
    },
  });