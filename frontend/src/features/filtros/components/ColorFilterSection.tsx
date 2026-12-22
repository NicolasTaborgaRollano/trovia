import {
  StyleSheet,
  View,
} from "react-native";

import {
  ChevronRight,
  Palette,
} from "lucide-react-native";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  Theme,
} from "@/theme";

/*
 * =====================================================
 * COMPONENTE
 * =====================================================
 *
 * Selector visual de colores.
 *
 * Actualmente está deshabilitado porque las prendas
 * todavía no tienen variantes de color.
 *
 * No modifica estados ni aplica filtros.
 * =====================================================
 */

export function ColorFilterSection() {
  return (
    <View style={styles.section}>
      {/*
       * ===============================================
       * ENCABEZADO
       * ===============================================
       */}

      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Palette
            size={22}
            strokeWidth={1.9}
            color={Theme.colors.text}
          />

          <AppText
            weight="bold"
            style={styles.title}
          >
            Color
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
       * TARJETA VISUAL
       * ===============================================
       *
       * View en lugar de Pressable.
       *
       * No permite seleccionar colores todavía.
       * ===============================================
       */}

      <View
        style={styles.card}
        accessibilityLabel={
          "Filtro de color disponible próximamente"
        }
      >
        {/*
         * =============================================
         * ICONO
         * =============================================
         */}

        <View style={styles.iconContainer}>
          <Palette
            size={22}
            strokeWidth={1.8}
            color={Theme.colors.textSecondary}
          />
        </View>

        {/*
         * =============================================
         * CONTENIDO
         * =============================================
         */}

        <View style={styles.content}>
          <AppText
            weight="medium"
            style={styles.value}
          >
            Todos los colores
          </AppText>

          <AppText
            style={styles.subtitle}
          >
            Disponible próximamente
          </AppText>
        </View>

        {/*
         * =============================================
         * INDICADOR
         * =============================================
         */}

        <ChevronRight
          size={22}
          strokeWidth={1.8}
          color={Theme.colors.textMuted}
        />
      </View>

      {/*
       * ===============================================
       * DESCRIPCIÓN
       * ===============================================
       */}

      <AppText style={styles.description}>
        Podrás elegir colores cuando agreguemos
        las variantes a las prendas.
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
   * PRÓXIMAMENTE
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
   * TARJETA
   * ===================================================
   */

  card: {
    width: "100%",

    minHeight: 76,

    paddingHorizontal: 14,

    paddingVertical: 12,

    borderRadius: 17,

    borderWidth: 1,

    borderColor: "#E8E6EF",

    backgroundColor: Theme.colors.white,

    flexDirection: "row",

    alignItems: "center",

    gap: 12,

    opacity: 0.65,
  },

  /*
   * ===================================================
   * ICONO
   * ===================================================
   */

  iconContainer: {
    width: 46,

    height: 46,

    borderRadius: 23,

    backgroundColor: "#F7F6FA",

    justifyContent: "center",

    alignItems: "center",
  },

  /*
   * ===================================================
   * CONTENIDO
   * ===================================================
   */

  content: {
    flex: 1,

    minWidth: 0,
  },

  value: {
    fontSize: 14,

    lineHeight: 20,

    color: Theme.colors.text,
  },

  subtitle: {
    marginTop: 4,

    fontSize: 11,

    lineHeight: 15,

    color: Theme.colors.textSecondary,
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