import {
  ActivityIndicator,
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

import {
  FilterOption,
} from "../types";

interface FilterChipsSectionProps {
  title: string;

  items: FilterOption[];

  selectedId:
    | string
    | null;

  loading?: boolean;

  loadingText?: string;

  onSelect: (
    id: string
  ) => void;
}

export function FilterChipsSection({
  title,
  items,
  selectedId,
  loading = false,
  loadingText = "Cargando...",
  onSelect,
}: FilterChipsSectionProps) {
  return (
    <View
      style={
        styles.section
      }
    >
      <AppText
        style={
          styles.sectionTitle
        }
      >
        {title}
      </AppText>

      {loading ? (
        <View
          style={
            styles.loadingRow
          }
        >
          <ActivityIndicator
            size="small"
            color={
              Theme.colors.primary
            }
          />

          <AppText
            style={
              styles.loadingText
            }
          >
            {loadingText}
          </AppText>
        </View>
      ) : (
        <View
          style={
            styles.chipsContainer
          }
        >
          {items.map(
            (
              item
            ) => {
              const selected =
                selectedId ===
                item.id;

              return (
                <Pressable
                  key={
                    item.id
                  }
                  onPress={() =>
                    onSelect(
                      item.id
                    )
                  }
                  style={({
                    pressed,
                  }) => [
                    styles.chip,

                    selected &&
                      styles.chipActive,

                    pressed &&
                      styles.pressed,
                  ]}
                >
                  <AppText
                    style={[
                      styles.chipText,

                      selected &&
                        styles.chipTextActive,
                    ]}
                  >
                    {
                      item.label
                    }
                  </AppText>
                </Pressable>
              );
            }
          )}
        </View>
      )}
    </View>
  );
}

const styles =
  StyleSheet.create({
    section: {
      marginBottom:
        32,
    },

    sectionTitle: {
      fontSize:
        19,

      fontWeight:
        "700",

      color:
        Theme.colors.text,

      marginBottom:
        16,
    },

    loadingRow: {
      flexDirection:
        "row",

      alignItems:
        "center",

      gap:
        10,
    },

    loadingText: {
      fontSize:
        14,

      color:
        Theme.colors
          .textSecondary,
    },

    chipsContainer: {
      flexDirection:
        "row",

      flexWrap:
        "wrap",

      gap:
        10,
    },

    chip: {
      minHeight:
        40,

      paddingHorizontal:
        16,

      borderRadius:
        20,

      borderWidth:
        1,

      borderColor:
        Theme.colors.border,

      backgroundColor:
        Theme.colors.white,

      justifyContent:
        "center",

      alignItems:
        "center",
    },

    chipActive: {
      backgroundColor:
        Theme.colors.primary,

      borderColor:
        Theme.colors.primary,
    },

    chipText: {
      fontSize:
        14,

      fontWeight:
        "500",

      color:
        Theme.colors.text,
    },

    chipTextActive: {
      color:
        Theme.colors.white,

      fontWeight:
        "600",
    },

    pressed: {
      opacity:
        0.75,
    },
  });