import {
  ActivityIndicator,
  StyleSheet,
  View,
} from "react-native";

import { AppText } from "@/components/Text/AppText";
import { Theme } from "@/theme";

export function TrackingLoading() {
  return (
    <View style={styles.container}>
      <ActivityIndicator
        size="large"
        color={Theme.colors.primary}
      />

      <AppText style={styles.text}>
        Cargando seguimiento...
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,

    justifyContent: "center",

    alignItems: "center",

    paddingHorizontal: 28,

    backgroundColor:
      Theme.colors.white,
  },

  text: {
    marginTop: 12,

    color:
      Theme.colors.textSecondary,
  },
});