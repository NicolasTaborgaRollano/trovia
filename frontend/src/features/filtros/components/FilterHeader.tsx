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

/*
 * =====================================================
 * PROPS
 * =====================================================
 */

interface FilterHeaderProps {
  onBack: () => void;

  onClear: () => void;
}

/*
 * =====================================================
 * COMPONENTE
 * =====================================================
 */

export function FilterHeader({
  onBack,
  onClear,
}: FilterHeaderProps) {
  return (
    <View style={styles.header}>
      {/*
       * ===============================================
       * BOTÓN VOLVER
       * ===============================================
       */}

      <Pressable
        onPress={onBack}
        hitSlop={10}
        accessibilityRole="button"
        accessibilityLabel="Volver"
        style={({ pressed }) => [
          styles.backButton,

          pressed &&
            styles.pressed,
        ]}
      >
        <ArrowLeft
          size={21}
          color={Theme.colors.text}
          strokeWidth={2}
        />
      </Pressable>

      {/*
       * ===============================================
       * TÍTULO CENTRADO
       * ===============================================
       */}

      <View
        pointerEvents="none"
        style={styles.titleContainer}
      >
        <AppText
          weight="bold"
          style={styles.title}
        >
          Filtros
        </AppText>
      </View>

      {/*
       * ===============================================
       * LIMPIAR TODO
       * ===============================================
       */}

      <Pressable
        onPress={onClear}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel="Limpiar todos los filtros"
        style={({ pressed }) => [
          styles.clearButton,

          pressed &&
            styles.pressed,
        ]}
      >
        <AppText
          weight="medium"
          style={styles.clearText}
        >
          Limpiar todo
        </AppText>
      </Pressable>
    </View>
  );
}

/*
 * =====================================================
 * ESTILOS
 * =====================================================
 */

const styles = StyleSheet.create({
  /*
   * ===================================================
   * HEADER
   * ===================================================
   */

  header: {
    width: "100%",

    height: 68,

    flexDirection: "row",

    alignItems: "center",

    justifyContent: "space-between",

    backgroundColor: Theme.colors.white,

    position: "relative",

    marginBottom: 12,
  },

  /*
   * ===================================================
   * BOTÓN VOLVER
   * ===================================================
   */

  backButton: {
    width: 42,

    height: 42,

    borderRadius: 21,

    backgroundColor: "#F7F6FA",

    justifyContent: "center",

    alignItems: "center",

    zIndex: 2,
  },

  /*
   * ===================================================
   * TÍTULO
   * ===================================================
   */

  titleContainer: {
    position: "absolute",

    top: 0,

    bottom: 0,

    left: 0,

    right: 0,

    justifyContent: "center",

    alignItems: "center",
  },

  title: {
    fontSize: 22,

    lineHeight: 29,

    color: Theme.colors.text,

    textAlign: "center",
  },

  /*
   * ===================================================
   * LIMPIAR TODO
   * ===================================================
   */

  clearButton: {
    minWidth: 90,

    minHeight: 42,

    justifyContent: "center",

    alignItems: "flex-end",

    zIndex: 2,
  },

  clearText: {
    fontSize: 12,

    lineHeight: 18,

    color: Theme.colors.primary,

    textAlign: "right",
  },

  /*
   * ===================================================
   * INTERACCIÓN
   * ===================================================
   */

  pressed: {
    opacity: 0.65,
  },
});