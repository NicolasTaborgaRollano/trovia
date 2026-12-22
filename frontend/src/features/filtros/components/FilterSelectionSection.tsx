import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  View,
} from "react-native";

import {
  ChevronRight,
  Grid2X2,
  ShoppingBag,
} from "lucide-react-native";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  Theme,
} from "@/theme";

/*
 * =====================================================
 * TIPOS
 * =====================================================
 */

type SelectionType =
  | "categoria"
  | "tienda";

interface FilterSelectionSectionProps {
  type: SelectionType;

  title: string;

  selectedLabel?: string | null;

  placeholder: string;

  loading?: boolean;

  onPress: () => void;
}

/*
 * =====================================================
 * COMPONENTE
 * =====================================================
 */

export function FilterSelectionSection({
  type,
  title,
  selectedLabel,
  placeholder,
  loading = false,
  onPress,
}: FilterSelectionSectionProps) {
  const isCategory =
    type === "categoria";

  const Icon = isCategory
    ? Grid2X2
    : ShoppingBag;

  const hasSelection =
    Boolean(selectedLabel);

  return (
    <View style={styles.section}>
      {/*
       * ===============================================
       * TÍTULO
       * ===============================================
       */}

      <View style={styles.header}>
        <Icon
          size={21}
          strokeWidth={1.9}
          color={Theme.colors.text}
        />

        <AppText
          weight="bold"
          style={styles.sectionTitle}
        >
          {title}
        </AppText>
      </View>

      {/*
       * ===============================================
       * TARJETA SELECTORA
       * ===============================================
       */}

      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={
          `Seleccionar ${title.toLowerCase()}`
        }
        style={({ pressed }) => [
          styles.card,

          hasSelection &&
            styles.cardSelected,

          pressed &&
            styles.pressed,
        ]}
      >
        {/*
         * =============================================
         * ICONO
         * =============================================
         */}

        <View
          style={[
            styles.iconContainer,

            hasSelection &&
              styles.iconContainerSelected,
          ]}
        >
          <Icon
            size={22}
            strokeWidth={1.8}
            color={
              hasSelection
                ? Theme.colors.primary
                : Theme.colors.text
            }
          />
        </View>

        {/*
         * =============================================
         * TEXTO
         * =============================================
         */}

        <View style={styles.content}>
          <AppText
            weight={
              hasSelection
                ? "bold"
                : "medium"
            }
            numberOfLines={1}
            style={[
              styles.value,

              hasSelection &&
                styles.valueSelected,
            ]}
          >
            {selectedLabel ||
              placeholder}
          </AppText>

          {hasSelection && (
            <AppText
              numberOfLines={1}
              style={styles.subtitle}
            >
              {isCategory
                ? "Categoría seleccionada"
                : "Tienda seleccionada"}
            </AppText>
          )}
        </View>

        {/*
         * =============================================
         * INDICADOR
         * =============================================
         */}

        {loading ? (
          <ActivityIndicator
            size="small"
            color={Theme.colors.primary}
          />
        ) : (
          <ChevronRight
            size={22}
            strokeWidth={1.8}
            color={
              hasSelection
                ? Theme.colors.primary
                : Theme.colors.textSecondary
            }
          />
        )}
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
   * SECCIÓN
   * ===================================================
   */

  section: {
    width: "100%",
    marginBottom: 28,
  },

  /*
   * ===================================================
   * TÍTULO
   * ===================================================
   */

  header: {
    flexDirection: "row",
    alignItems: "center",

    gap: 11,

    marginBottom: 15,
  },

  sectionTitle: {
    fontSize: 19,
    lineHeight: 25,

    color: Theme.colors.text,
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

    backgroundColor:
      Theme.colors.white,

    flexDirection: "row",
    alignItems: "center",

    gap: 12,
  },

  cardSelected: {
    borderColor: "#D9CBFF",
    backgroundColor: "#FCFAFF",
  },

  pressed: {
    opacity: 0.7,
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

    alignItems: "center",
    justifyContent: "center",
  },

  iconContainerSelected: {
    backgroundColor: "#F1E9FF",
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

  valueSelected: {
    color: Theme.colors.primary,
  },

  subtitle: {
    marginTop: 4,

    fontSize: 11,
    lineHeight: 15,

    color: Theme.colors.textSecondary,
  },
});