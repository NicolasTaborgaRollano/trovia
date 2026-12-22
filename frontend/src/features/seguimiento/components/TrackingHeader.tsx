import {
  Pressable,
  StyleSheet,
  View,
} from "react-native";

import { ArrowLeft } from "lucide-react-native";

import { AppText } from "@/components/Text/AppText";
import { Theme } from "@/theme";

interface TrackingHeaderProps {
  pedidoId: string;

  onBack: () => void;
}

export function TrackingHeader({
  pedidoId,
  onBack,
}: TrackingHeaderProps) {
  return (
    <View style={styles.header}>
      <Pressable
        onPress={onBack}
        hitSlop={10}
        style={styles.backButton}
        accessibilityRole="button"
        accessibilityLabel="Volver"
      >
        <ArrowLeft
          size={22}
          color={Theme.colors.text}
        />
      </Pressable>

      <View style={styles.headerContent}>
        <AppText style={styles.headerTitle}>
          Tu pedido
        </AppText>

        <AppText style={styles.headerSubtitle}>
          Pedido #{pedidoId.slice(0, 8)}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 72,

    flexDirection: "row",

    alignItems: "center",

    paddingHorizontal: 18,

    backgroundColor:
      Theme.colors.white,

    zIndex: 30,
  },

  backButton: {
    width: 42,

    height: 42,

    justifyContent: "center",

    alignItems: "center",

    marginRight: 10,

    backgroundColor:
      "transparent",
  },

  headerContent: {
    flex: 1,
  },

  headerTitle: {
    fontSize: 21,

    lineHeight: 25,

    fontWeight: "700",

    color:
      Theme.colors.text,
  },

  headerSubtitle: {
    marginTop: 1,

    fontSize: 10,

    color:
      Theme.colors.textMuted,
  },
});