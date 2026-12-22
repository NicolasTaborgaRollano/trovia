import {
  ActivityIndicator,
  StyleSheet,
  View,
} from "react-native";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  Theme,
} from "@/theme";

interface FavoritesStatusStateProps {
  loading: boolean;

  error: string | null;
}

export function FavoritesStatusState({
  loading,
  error,
}: FavoritesStatusStateProps) {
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
          Cargando favoritos...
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

  return null;
}

const styles =
  StyleSheet.create({
    container: {
      width:
        "100%",

      minHeight:
        220,

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    loadingText: {
      marginTop:
        12,

      fontSize:
        13,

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

      color:
        Theme.colors.text,

      textAlign:
        "center",
    },
  });