import {
  StyleSheet,
  View,
} from "react-native";

import {
  UsersRound,
} from "lucide-react-native";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  Theme,
} from "@/theme";

/*
 * =====================================================
 * OPCIONES
 * =====================================================
 *
 * Estas opciones son únicamente visuales.
 *
 * Todavía no se conectan al hook ni al backend.
 * =====================================================
 */

const genderOptions = [
  "Todos",
  "Mujer",
  "Hombre",
  "Niños",
];

/*
 * =====================================================
 * COMPONENTE
 * =====================================================
 */

export function GenderFilterSection() {
  return (
    <View style={styles.section}>
      {/*
       * ===============================================
       * ENCABEZADO
       * ===============================================
       */}

      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <UsersRound
            size={22}
            strokeWidth={1.9}
            color={Theme.colors.text}
          />

          <AppText
            weight="bold"
            style={styles.title}
          >
            Género
          </AppText>
        </View>

        <View style={styles.pendingBadge}>
          <AppText
            style={styles.pendingBadgeText}
          >
            Próximamente
          </AppText>
        </View>
      </View>

      {/*
       * ===============================================
       * OPCIONES VISUALES
       * ===============================================
       *
       * Usamos View en lugar de Pressable para que
       * ninguna opción simule aplicar un filtro.
       * ===============================================
       */}

      <View style={styles.chipsContainer}>
        {genderOptions.map((option) => {
          const isDefault =
            option === "Todos";

          return (
            <View
              key={option}
              style={[
                styles.chip,

                isDefault &&
                  styles.defaultChip,
              ]}
              accessibilityLabel={
                `${option}. Filtro disponible próximamente.`
              }
            >
              <AppText
                weight={
                  isDefault
                    ? "medium"
                    : "regular"
                }
                style={[
                  styles.chipText,

                  isDefault &&
                    styles.defaultChipText,
                ]}
              >
                {option}
              </AppText>
            </View>
          );
        })}
      </View>

      {/*
       * ===============================================
       * MENSAJE INFORMATIVO
       * ===============================================
       */}

      <AppText
        style={styles.description}
      >
        Este filtro estará disponible cuando
        agreguemos el género a los productos.
      </AppText>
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

    justifyContent: "space-between",

    gap: 10,

    marginBottom: 15,
  },

  headerLeft: {
    flexDirection: "row",

    alignItems: "center",

    flexShrink: 1,

    gap: 11,
  },

  title: {
    fontSize: 19,

    lineHeight: 25,

    color: Theme.colors.text,
  },

  /*
   * ===================================================
   * INDICADOR
   * ===================================================
   */

  pendingBadge: {
    paddingHorizontal: 9,

    paddingVertical: 5,

    borderRadius: 20,

    backgroundColor: "#F7F6FA",
  },

  pendingBadgeText: {
    fontSize: 10,

    lineHeight: 14,

    color: Theme.colors.textSecondary,
  },

  /*
   * ===================================================
   * CHIPS
   * ===================================================
   */

  chipsContainer: {
    flexDirection: "row",

    flexWrap: "wrap",

    gap: 9,
  },

  chip: {
    minHeight: 43,

    paddingHorizontal: 18,

    borderRadius: 23,

    borderWidth: 1,

    borderColor: "#E8E6EF",

    backgroundColor: "#FFFFFF",

    justifyContent: "center",

    alignItems: "center",

    opacity: 0.65,
  },

  defaultChip: {
    backgroundColor: "#F1E9FF",

    borderColor: "#E4D9FF",

    opacity: 0.85,
  },

  chipText: {
    fontSize: 13,

    lineHeight: 18,

    color: Theme.colors.textSecondary,
  },

  defaultChipText: {
    color: Theme.colors.primary,
  },

  /*
   * ===================================================
   * DESCRIPCIÓN
   * ===================================================
   */

  description: {
    marginTop: 12,

    fontSize: 11,

    lineHeight: 17,

    color: Theme.colors.textSecondary,
  },
});