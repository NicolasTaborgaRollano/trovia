import {
  Pressable,
  StyleSheet,
  View,
} from "react-native";

import {
  SlidersHorizontal,
} from "lucide-react-native";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  Theme,
} from "@/theme";

interface StoreCategoryHeaderProps {
  categoria: string;
  comercioNombre: string;
  filterCount?: number;
  onFiltersPress: () => void;
}

export function StoreCategoryHeader({
  categoria,
  comercioNombre,
  filterCount = 0,
  onFiltersPress,
}: StoreCategoryHeaderProps) {
  return (
    <View style={styles.container}>
      <View style={styles.textArea}>
        <AppText
          weight="bold"
          style={styles.title}
        >
          {categoria}
        </AppText>

        <AppText
          style={styles.subtitle}
        >
          {categoria === "Todos"
            ? `Descubre todos los productos de ${comercioNombre}.`
            : `Descubre la colección de ${categoria} de ${comercioNombre}.`}
        </AppText>
      </View>

      <Pressable
        onPress={onFiltersPress}
        accessibilityRole="button"
        accessibilityLabel="Abrir filtros de productos"
        accessibilityState={{ selected: filterCount > 0 }}
        style={({ pressed }) => [
          styles.filterButton,
          pressed &&
            styles.pressed,
        ]}
      >
        <SlidersHorizontal
          size={21}
          color={
            Theme.colors.primary
          }
          strokeWidth={2}
        />

        <AppText
          weight="medium"
          style={styles.filterText}
        >
          Ofertas
        </AppText>

        {filterCount > 0 && (
          <View
            style={styles.counter}
          >
            <AppText
              weight="bold"
              style={
                styles.counterText
              }
            >
              {filterCount}
            </AppText>
          </View>
        )}
      </Pressable>
    </View>
  );
}

const styles =
  StyleSheet.create({
    container: {
      width: "100%",
      paddingHorizontal: 20,
      paddingTop: 20,

      flexDirection: "row",
      alignItems:
        "flex-start",
      justifyContent:
        "space-between",

      gap: 14,
    },

    textArea: {
      flex: 1,
      minWidth: 0,
    },

    title: {
      fontSize: 30,
      lineHeight: 36,
      color:
        Theme.colors.text,
    },

    subtitle: {
      marginTop: 6,
      fontSize: 13,
      lineHeight: 20,
      color:
        Theme.colors
          .textSecondary,
    },

    filterButton: {
      minHeight: 44,
      paddingHorizontal: 12,

      borderWidth: 1,
      borderColor:
        "#DED4FF",
      borderRadius: 24,

      backgroundColor:
        "#F7F3FF",

      flexDirection: "row",
      alignItems: "center",
      gap: 7,
    },

    filterText: {
      fontSize: 13,
      color:
        Theme.colors.primary,
    },

    counter: {
      minWidth: 25,
      height: 25,
      paddingHorizontal: 6,

      borderRadius: 13,

      backgroundColor:
        Theme.colors.primary,

      alignItems: "center",
      justifyContent:
        "center",
    },

    counterText: {
      fontSize: 11,
      color:
        Theme.colors.white,
    },

    pressed: {
      opacity: 0.72,
    },
  });
