import {
  Pressable,
  StyleSheet,
  View,
} from "react-native";

import {
  ArrowLeft,
} from "lucide-react-native";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  Theme,
} from "@/theme";

interface PedidosHeaderProps {
  onBack: () => void;
}

export function PedidosHeader({
  onBack,
}: PedidosHeaderProps) {
  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <Pressable
          onPress={onBack}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Volver"
          style={({ pressed }) => [
            styles.backButton,
            pressed && styles.pressed,
          ]}
        >
          <ArrowLeft
            size={22}
            color={Theme.colors.text}
            strokeWidth={2}
          />
        </Pressable>

        <AppText
          weight="bold"
          style={styles.title}
        >
          Mis pedidos
        </AppText>

        <View style={styles.spacer} />
      </View>

      <AppText style={styles.subtitle}>
        Revisa el estado de tus pedidos y sigue
        sus actualizaciones
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    marginBottom: 22,
  },

  topRow: {
    width: "100%",
    minHeight: 52,

    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  backButton: {
    width: 46,
    height: 46,

    borderRadius: 23,

    backgroundColor: Theme.colors.white,

    borderWidth: 1,
    borderColor: "#F0EDF6",

    alignItems: "center",
    justifyContent: "center",
  },

  spacer: {
    width: 46,
  },

  title: {
    flex: 1,

    fontSize: 24,
    lineHeight: 31,

    textAlign: "center",

    color: Theme.colors.text,
  },

  subtitle: {
    marginTop: 8,

    paddingHorizontal: 12,

    fontSize: 13,
    lineHeight: 19,

    textAlign: "center",

    color: Theme.colors.textSecondary,
  },

  pressed: {
    opacity: 0.6,
  },
});