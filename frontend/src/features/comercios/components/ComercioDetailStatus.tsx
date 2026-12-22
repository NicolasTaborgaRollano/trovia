import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  View,
} from "react-native";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  Theme,
} from "@/theme";

interface ComercioDetailStatusProps {
  loading: boolean;

  error: string | null;

  onBack: () => void;
}

export function ComercioDetailStatus({
  loading,
  error,
  onBack,
}: ComercioDetailStatusProps) {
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
          Cargando tienda...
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

        <Pressable
          onPress={
            onBack
          }
        >
          <AppText
            weight="medium"
            style={
              styles.backText
            }
          >
            Volver
          </AppText>
        </Pressable>
      </View>
    );
  }

  return null;
}

const styles =
  StyleSheet.create({
    container: {
      flex:
        1,

      minHeight:
        400,

      padding:
        24,

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    loadingText: {
      marginTop:
        12,

      color:
        Theme.colors.textSecondary,
    },

    errorText: {
      maxWidth:
        300,

      fontSize:
        15,

      lineHeight:
        21,

      color:
        Theme.colors.text,

      textAlign:
        "center",
    },

    backText: {
      marginTop:
        16,

      color:
        Theme.colors.primary,
    },
  });