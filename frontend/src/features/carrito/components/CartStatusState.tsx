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

interface CartStatusStateProps {
  loading?: boolean;
  error?: string | null;
}

export function CartStatusState({
  loading = false,
  error = null,
}: CartStatusStateProps) {
  if (!loading && !error) {
    return null;
  }

  return (
    <View
      style={
        styles.container
      }
    >
      {loading ? (
        <>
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
            Cargando carrito...
          </AppText>
        </>
      ) : (
        <AppText
          style={
            styles.errorText
          }
        >
          {error}
        </AppText>
      )}
    </View>
  );
}

const styles =
  StyleSheet.create({
    container: {
      minHeight:
        300,

      paddingVertical:
        60,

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

      lineHeight:
        18,

      color:
        Theme.colors.textSecondary,

      textAlign:
        "center",
    },

    errorText: {
      maxWidth:
        290,

      fontSize:
        14,

      lineHeight:
        20,

      color:
        Theme.colors.text,

      textAlign:
        "center",
    },
  });