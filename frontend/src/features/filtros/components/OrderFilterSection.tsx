import {
  Pressable,
  StyleSheet,
  View,
} from "react-native";

import {
  ArrowDownUp,
} from "lucide-react-native";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  Theme,
} from "@/theme";

import type {
  Orden,
} from "../types";

/*
 * =====================================================
 * PROPS
 * =====================================================
 */

interface OrderFilterSectionProps {
  selected: Orden;

  onSelect: (
    orden: Orden
  ) => void;
}

/*
 * =====================================================
 * OPCIONES
 * =====================================================
 *
 * Solo utilizamos los ordenamientos que ya
 * están implementados en useFiltros.ts.
 * =====================================================
 */

const options: {
  value: Orden;
  label: string;
}[] = [
  {
    value: "relevancia",
    label: "Relevancia",
  },
  {
    value: "precio_asc",
    label: "Precio: menor a mayor",
  },
  {
    value: "precio_desc",
    label: "Precio: mayor a menor",
  },
];

/*
 * =====================================================
 * COMPONENTE
 * =====================================================
 */

export function OrderFilterSection({
  selected,
  onSelect,
}: OrderFilterSectionProps) {
  return (
    <View style={styles.section}>
      {/*
       * ===============================================
       * ENCABEZADO
       * ===============================================
       */}

      <View style={styles.header}>
        <ArrowDownUp
          size={22}
          strokeWidth={1.9}
          color={Theme.colors.text}
        />

        <AppText
          weight="bold"
          style={styles.title}
        >
          Ordenar por
        </AppText>
      </View>

      {/*
       * ===============================================
       * OPCIONES
       * ===============================================
       */}

      <View style={styles.chipsContainer}>
        {options.map((option) => {
          const active =
            selected === option.value;

          return (
            <Pressable
              key={option.value}
              onPress={() =>
                onSelect(option.value)
              }
              accessibilityRole="button"
              accessibilityLabel={
                option.label
              }
              accessibilityState={{
                selected: active,
              }}
              style={({ pressed }) => [
                styles.chip,

                active &&
                  styles.chipActive,

                pressed &&
                  styles.pressed,
              ]}
            >
              <AppText
                weight={
                  active
                    ? "bold"
                    : "medium"
                }
                style={[
                  styles.chipText,

                  active &&
                    styles.chipTextActive,
                ]}
              >
                {option.label}
              </AppText>
            </Pressable>
          );
        })}
      </View>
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
   * SECCIÓN
   * ===================================================
   */

  section: {
    width: "100%",

    marginBottom: 28,
  },

  /*
   * ===================================================
   * ENCABEZADO
   * ===================================================
   */

  header: {
    flexDirection: "row",

    alignItems: "center",

    gap: 11,

    marginBottom: 15,
  },

  title: {
    fontSize: 19,

    lineHeight: 25,

    color: Theme.colors.text,
  },

  /*
   * ===================================================
   * CONTENEDOR DE CHIPS
   * ===================================================
   */

  chipsContainer: {
    flexDirection: "row",

    flexWrap: "wrap",

    alignItems: "center",

    gap: 9,
  },

  /*
   * ===================================================
   * CHIP
   * ===================================================
   */

  chip: {
    minHeight: 43,

    paddingHorizontal: 16,

    paddingVertical: 10,

    borderRadius: 24,

    borderWidth: 1,

    borderColor: "#E8E6EF",

    backgroundColor:
      Theme.colors.white,

    justifyContent: "center",

    alignItems: "center",
  },

  /*
   * ===================================================
   * CHIP SELECCIONADO
   * ===================================================
   */

  chipActive: {
    borderColor: "#E4D9FF",

    backgroundColor: "#F1E9FF",
  },

  /*
   * ===================================================
   * TEXTO
   * ===================================================
   */

  chipText: {
    fontSize: 12,

    lineHeight: 18,

    color: Theme.colors.text,

    textAlign: "center",
  },

  chipTextActive: {
    color: Theme.colors.primary,
  },

  /*
   * ===================================================
   * INTERACCIÓN
   * ===================================================
   */

  pressed: {
    opacity: 0.7,
  },
});