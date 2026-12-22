import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  Theme,
} from "@/theme";

const categories = [
  "Todas",

  "Ofertas",
  "Poleras",
  "Camisas",

  "Blusas",
  "Tops",
  "Vestidos",

  "Pantalones",
  "Shorts",
  "Faldas",

  "Chamarras",
  "Hoodies",
  "Blazers",

  "Conjuntos",
  "Trajes",
  "Niños",

  "Zapatos",
  "Zapatillas",
  "Mocasines",

  "Sandalias",
  "Botas",
  "Tacos",

  "Accesorios",
  "Carteras",
  "Mochilas",

  "Anillos",
  "Cadenas",
  "Aros",

  "Manillas",
  "Relojes",
  "Gafas",

  "Maquillaje",
  "Perfumes",
  "Cuidado personal",

  "Ropa interior",
  "Trajes de baño",
  "Ropa deportiva",
];

interface CategoryFilterProps {
  selected: string;

  onSelect: (
    category: string
  ) => void;
}

export function CategoryFilter({
  selected,
  onSelect,
}: CategoryFilterProps) {
  return (
    <View
      style={
        styles.container
      }
    >
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={
          false
        }
        contentContainerStyle={
          styles.content
        }
      >
        {categories.map(
          (
            category
          ) => {
            const active =
              selected ===
              category;

            return (
              <Pressable
                key={
                  category
                }
                style={
                  active
                    ? [
                        styles.chip,
                        styles.activeChip,
                      ]
                    : styles.chip
                }
                onPress={() => {
                  onSelect(
                    category
                  );
                }}
              >
                <AppText
                  weight={
                    active
                      ? "bold"
                      : "medium"
                  }
                  style={
                    active
                      ? [
                          styles.text,
                          styles.activeText,
                        ]
                      : styles.text
                  }
                >
                  {
                    category
                  }
                </AppText>
              </Pressable>
            );
          }
        )}
      </ScrollView>
    </View>
  );
}

const styles =
  StyleSheet.create({
    container: {
      marginBottom:
        24,
    },

    content: {
      paddingRight:
        16,
    },

    chip: {
      height:
        38,

      paddingHorizontal:
        15,

      borderRadius:
        19,

      backgroundColor:
        Theme.colors.surface,

      borderWidth:
        1,

      borderColor:
        Theme.colors.border,

      justifyContent:
        "center",

      alignItems:
        "center",

      marginRight:
        8,
    },

    activeChip: {
      backgroundColor:
        Theme.colors.primary,

      borderColor:
        Theme.colors.primary,
    },

    text: {
      color:
        Theme.colors.text,

      fontSize:
        13,
    },

    activeText: {
      color:
        Theme.colors.white,
    },
  });