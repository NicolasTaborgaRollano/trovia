import {
  StyleSheet,
  View,
} from "react-native";

import {
  Heart,
  Search,
  ShoppingBag,
} from "lucide-react-native";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  Theme,
} from "@/theme";

export function CartExploreBenefits() {
  return (
    <View
      style={
        styles.container
      }
    >
      {/* ===============================================
       * EXPLORAR
       * =============================================== */}

      <View
        style={
          styles.item
        }
      >
        <View
          style={
            styles.iconContainer
          }
        >
          <Search
            size={20}
            color={
              Theme.colors.primary
            }
            strokeWidth={2}
          />
        </View>

        <AppText
          weight="bold"
          style={
            styles.title
          }
        >
          Explora
          {"\n"}
          productos
        </AppText>

        <AppText
          style={
            styles.description
          }
        >
          Descubre miles
          {"\n"}
          de productos
        </AppText>
      </View>

      {/* ===============================================
       * FAVORITOS
       * =============================================== */}

      <View
        style={
          styles.item
        }
      >
        <View
          style={
            styles.iconContainer
          }
        >
          <Heart
            size={20}
            color={
              Theme.colors.primary
            }
            strokeWidth={2}
          />
        </View>

        <AppText
          weight="bold"
          style={
            styles.title
          }
        >
          Guarda tus
          {"\n"}
          favoritos
        </AppText>

        <AppText
          style={
            styles.description
          }
        >
          Todo lo que te
          {"\n"}
          gusta en un lugar
        </AppText>
      </View>

      {/* ===============================================
       * COMPRA
       * =============================================== */}

      <View
        style={
          styles.item
        }
      >
        <View
          style={
            styles.iconContainer
          }
        >
          <ShoppingBag
            size={20}
            color={
              Theme.colors.primary
            }
            strokeWidth={2}
          />
        </View>

        <AppText
          weight="bold"
          style={
            styles.title
          }
        >
          Compra fácil
          {"\n"}
          y segura
        </AppText>

        <AppText
          style={
            styles.description
          }
        >
          Disfruta una compra
          {"\n"}
          simple y rápida
        </AppText>
      </View>
    </View>
  );
}

const styles =
  StyleSheet.create({
    container: {
      width:
        "100%",

      marginTop:
        18,

      marginBottom:
        18,

      paddingHorizontal:
        16,

      paddingVertical:
        16,

      borderRadius:
        18,

      backgroundColor:
        "#F7F3FF",

      flexDirection:
        "row",

      alignItems:
        "flex-start",

      justifyContent:
        "space-between",

      gap:
        8,
    },

    item: {
      flex:
        1,

      minWidth:
        0,

      alignItems:
        "center",
    },

    iconContainer: {
      width:
        34,

      height:
        34,

      borderRadius:
        17,

      backgroundColor:
        "#EFE8FF",

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    title: {
      marginTop:
        7,

      fontSize:
        10.5,

      lineHeight:
        13,

      color:
        Theme.colors.primary,

      textAlign:
        "center",
    },

    description: {
      marginTop:
        4,

      fontSize:
        8,

      lineHeight:
        11,

      color:
        Theme.colors.textSecondary,

      textAlign:
        "center",
    },
  });