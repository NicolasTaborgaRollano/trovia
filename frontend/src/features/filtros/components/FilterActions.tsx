import {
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

/*
 * =====================================================
 * PROPS
 * =====================================================
 */

interface FilterActionsProps {
  onClear: () => void;

  onApply: () => void;
}

/*
 * =====================================================
 * COMPONENTE
 * =====================================================
 */

export function FilterActions({
  onClear,
  onApply,
}: FilterActionsProps) {
  return (
    <View style={styles.actions}>
      {/*
       * ===============================================
       * LIMPIAR FILTROS
       * ===============================================
       */}

      <Pressable
        onPress={onClear}
        accessibilityRole="button"
        accessibilityLabel="Limpiar filtros"
        style={({ pressed }) => [
          styles.button,
          styles.clearButton,

          pressed &&
            styles.pressed,
        ]}
      >
        <AppText
          weight="bold"
          numberOfLines={1}
          style={styles.clearButtonText}
        >
          Limpiar filtros
        </AppText>
      </Pressable>

      {/*
       * ===============================================
       * APLICAR FILTROS
       * ===============================================
       */}

      <Pressable
        onPress={onApply}
        accessibilityRole="button"
        accessibilityLabel="Aplicar filtros"
        style={({ pressed }) => [
          styles.button,
          styles.applyButton,

          pressed &&
            styles.pressed,
        ]}
      >
        <AppText
          weight="bold"
          numberOfLines={1}
          style={styles.applyButtonText}
        >
          Aplicar filtros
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
   * CONTENEDOR
   * ===================================================
   */

  actions: {
    width: "100%",

    flexDirection: "row",

    alignItems: "center",

    gap: 12,

    paddingHorizontal: 20,

    paddingTop: 14,

    backgroundColor: Theme.colors.white,

    borderTopWidth: 1,

    borderTopColor: "#E8E6EF",
  },

  /*
   * ===================================================
   * BASE DE LOS BOTONES
   * ===================================================
   */

  button: {
    flex: 1,

    minWidth: 0,

    height: 52,

    borderRadius: 14,

    justifyContent: "center",

    alignItems: "center",

    paddingHorizontal: 8,
  },

  /*
   * ===================================================
   * LIMPIAR
   * ===================================================
   */

  clearButton: {
    borderWidth: 1.5,

    borderColor: Theme.colors.primary,

    backgroundColor: Theme.colors.white,
  },

  clearButtonText: {
    fontSize: 13,

    lineHeight: 18,

    textAlign: "center",

    color: Theme.colors.primary,
  },

  /*
   * ===================================================
   * APLICAR
   * ===================================================
   */

  applyButton: {
    backgroundColor: Theme.colors.primary,
  },

  applyButtonText: {
    fontSize: 13,

    lineHeight: 18,

    textAlign: "center",

    color: Theme.colors.white,
  },

  /*
   * ===================================================
   * INTERACCIÓN
   * ===================================================
   */

  pressed: {
    opacity: 0.75,
  },
});