import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";

import {
  Grid2X2,
  ShoppingBag,
} from "lucide-react-native";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  Theme,
} from "@/theme";

import {
  getCategoryImage,
} from "@/features/comercios/utils/categoryImages";

import {
  normalizeCatalogLabel,
} from "@/features/comercios/utils/catalog.utils";

interface StoreCategoryTabsProps {
  categorias: string[];

  selected: string;

  onSelect: (
    categoria: string
  ) => void;
}

export function StoreCategoryTabs({
  categorias,
  selected,
  onSelect,
}: StoreCategoryTabsProps) {
  const options = [
    "Todos",

    ...categorias.filter(
      (
        categoria
      ) =>
        categoria !==
        "Todos"
    ),
  ];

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
          styles.list
        }
      >
        {options.map(
          (
            categoria
          ) => {
            const active =
              normalizeCatalogLabel(selected) ===
              normalizeCatalogLabel(categoria);

            const image =
              categoria ===
              "Todos"
                ? null
                : getCategoryImage(
                    categoria
                  );

            return (
              <Pressable
                key={
                  categoria
                }
                onPress={() =>
                  onSelect(
                    categoria
                  )
                }
                style={({
                  pressed,
                }) => [
                  styles.tab,

                  active &&
                    styles.tabActive,

                  pressed &&
                    styles.pressed,
                ]}
              >
                {/* TODOS */}

                {categoria ===
                "Todos" ? (
                  <View
                    style={[
                      styles.iconContainer,

                      active &&
                        styles.iconContainerActive,
                    ]}
                  >
                    <Grid2X2
                      size={23}
                      color={
                        active
                          ? Theme.colors.primary
                          : "#8F93A3"
                      }
                      strokeWidth={1.8}
                    />
                  </View>
                ) : image ? (
                  /*
                   * PNG
                   */

                  <View
                    style={[
                      styles.imageFilterContainer,

                      !active &&
                        styles.imageInactive,
                    ]}
                  >
                    <Image
                      source={
                        image
                      }
                      resizeMode="contain"
                      style={
                        styles.categoryImage
                      }
                    />
                  </View>
                ) : (
                  /*
                   * FALLBACK
                   */

                  <View
                    style={[
                      styles.iconContainer,

                      active &&
                        styles.iconContainerActive,
                    ]}
                  >
                    <ShoppingBag
                      size={23}
                      color={
                        active
                          ? Theme.colors.primary
                          : "#8F93A3"
                      }
                      strokeWidth={1.7}
                    />
                  </View>
                )}

                {/* TEXTO */}

                <AppText
                  weight={
                    active
                      ? "medium"
                      : "regular"
                  }
                  numberOfLines={
                    1
                  }
                  style={[
                    styles.text,

                    active &&
                      styles.textActive,
                  ]}
                >
                  {categoria}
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
      width:
        "100%",

      marginTop:
        14,
    },

    list: {
      paddingHorizontal:
        20,

      paddingBottom:
        2,

      gap:
        7,
    },

    /*
     * TAB NORMAL
     */

    tab: {
      minWidth:
        72,

      width:
        72,

      height:
        72,

      paddingHorizontal:
        4,

      borderWidth:
        1,

      borderColor:
        "#E8E8EE",

      borderRadius:
        15,

      backgroundColor:
        Theme.colors.white,

      alignItems:
        "center",

      justifyContent:
        "center",

      gap:
        0,
    },

    /*
     * TAB SELECCIONADO
     */

    tabActive: {
      borderColor:
        "#DCCFFF",

      backgroundColor:
        "#EFE7FF",
    },

    /*
     * ICONO GENERICO
     */

    iconContainer: {
      width:
        44,

      height:
        44,

      borderRadius:
        23,

      alignItems:
        "center",

      justifyContent:
        "center",

      backgroundColor:
        "#F5F5F7",
    },

    iconContainerActive: {
      backgroundColor:
        "#E6D8FF",
    },

    /*
     * CONTENEDOR PNG
     */

    imageFilterContainer: {
      width:
        52,

      height:
        52,

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    /*
     * NO SELECCIONADO
     */

    imageInactive: {
      filter:
        "grayscale(0.85) saturate(0.15) contrast(0.95)",
    },

    /*
     * PNG
     */

    categoryImage: {
      width:
        52,

      height:
        52,
    },

    /*
     * TEXTO
     */

    text: {
      maxWidth:
        74,

      fontSize:
        9,

      lineHeight:
        12,

      color:
        "#777A8E",

      textAlign:
        "center",
    },

    textActive: {
      color:
        Theme.colors.primary,
    },

    pressed: {
      opacity:
        0.75,
    },
  });
