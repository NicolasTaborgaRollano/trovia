import {
  ActivityIndicator,
  StyleSheet,
  View,
} from "react-native";

import {
  PackageSearch,
} from "lucide-react-native";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  Theme,
} from "@/theme";

interface StoreCategoryStatusProps {
  loading: boolean;

  error: string | null;

  empty: boolean;

  emptyMessage?: string;
}

export function StoreCategoryStatus({
  loading,
  error,
  empty,
  emptyMessage,
}: StoreCategoryStatusProps) {
  if (loading) {
    return (
      <View
        style={
          styles.container
        }
      >
        <ActivityIndicator
          size="large"
          color={
            Theme.colors.primary
          }
        />

        <AppText
          style={
            styles.loadingText
          }
        >
          Cargando productos...
        </AppText>
      </View>
    );
  }

  if (error) {
    return (
      <View
        style={
          styles.container
        }
      >
        <AppText
          style={
            styles.errorText
          }
        >
          {error}
        </AppText>
      </View>
    );
  }

  if (empty) {
    return (
      <View
        style={
          styles.container
        }
      >
        <View
          style={
            styles.emptyIcon
          }
        >
          <PackageSearch
            size={31}
            color={
              Theme.colors.primary
            }
            strokeWidth={1.7}
          />
        </View>

        <AppText
          weight="bold"
          style={
            styles.emptyTitle
          }
        >
          No hay productos
        </AppText>

        <AppText
          style={
            styles.emptyText
          }
        >
          {emptyMessage ??
            "Esta tienda todavía no tiene productos disponibles en esta categoría."}
        </AppText>
      </View>
    );
  }

  return null;
}

const styles =
  StyleSheet.create({
    container: {
      width:
        "100%",

      minHeight:
        260,

      paddingHorizontal:
        20,

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    loadingText: {
      marginTop:
        11,

      color:
        Theme.colors.textSecondary,
    },

    errorText: {
      maxWidth:
        300,

      fontSize:
        13,

      lineHeight:
        19,

      textAlign:
        "center",

      color:
        Theme.colors.text,
    },

    emptyIcon: {
      width:
        64,

      height:
        64,

      marginBottom:
        14,

      borderRadius:
        32,

      backgroundColor:
        Theme.colors.catback,

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    emptyTitle: {
      fontSize:
        18,

      color:
        Theme.colors.text,
    },

    emptyText: {
      maxWidth:
        290,

      marginTop:
        7,

      fontSize:
        12,

      lineHeight:
        18,

      textAlign:
        "center",

      color:
        Theme.colors.textSecondary,
    },
  });
