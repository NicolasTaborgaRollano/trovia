import {
  Image,
  Pressable,
  ScrollView,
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

import {
  getCategoryImage,
} from "@/features/comercios/utils/categoryImages";

/*
 * =====================================================
 * ORDEN GLOBAL DE CATEGORÍAS
 * =====================================================
 */

const CATEGORY_ORDER = [
  "ofertas",
  "poleras",
  "camisas",

  "blusas",
  "tops",
  "vestidos",

  "pantalones",
  "shorts",
  "faldas",

  "chamarras",
  "hoodies",
  "blazers",

  "conjuntos",
  "trajes",
  "ninos",

  "zapatos",
  "zapatillas",
  "mocasines",

  "sandalias",
  "botas",
  "tacos",

  "accesorios",
  "carteras",
  "mochilas",

  "anillos",
  "cadenas",
  "aros",

  "manillas",
  "relojes",
  "gafas",

  "maquillaje",
  "perfumes",
  "cuidado_personal",

  "ropa_interior",
  "trajes_bano",
  "ropa_deportiva",
];

/*
 * =====================================================
 * NORMALIZAR
 * =====================================================
 */

function normalizeCategory(
  value: string
) {
  return value
    .normalize("NFD")
    .replace(
      /[\u0300-\u036f]/g,
      ""
    )
    .trim()
    .toLowerCase();
}

/*
 * =====================================================
 * CLAVE DE CATEGORÍA
 * =====================================================
 */

function getCategoryKey(
  categoryName: string
) {
  const normalized =
    normalizeCategory(
      categoryName
    );

  switch (normalized) {
    case "oferta":
    case "ofertas":
      return "ofertas";

    case "ropa":
    case "polera":
    case "poleras":
      return "poleras";

    case "camisa":
    case "camisas":
      return "camisas";

    case "blusa":
    case "blusas":
      return "blusas";

    case "top":
    case "tops":
      return "tops";

    case "vestido":
    case "vestidos":
      return "vestidos";

    case "pantalon":
    case "pantalones":
      return "pantalones";

    case "short":
    case "shorts":
      return "shorts";

    case "falda":
    case "faldas":
      return "faldas";

    case "chamarra":
    case "chamarras":
      return "chamarras";

    case "hoodie":
    case "hoodies":
      return "hoodies";

    case "blazer":
    case "blazers":
      return "blazers";

    case "conjunto":
    case "conjuntos":
      return "conjuntos";

    case "traje":
    case "trajes":
      return "trajes";

    case "nino":
    case "ninos":
      return "ninos";

    case "calzado":
    case "zapato":
    case "zapatos":
      return "zapatos";

    case "zapatilla":
    case "zapatillas":
      return "zapatillas";

    case "mocasin":
    case "mocasines":
      return "mocasines";

    case "sandalia":
    case "sandalias":
      return "sandalias";

    case "bota":
    case "botas":
      return "botas";

    case "taco":
    case "tacos":
      return "tacos";

    case "accesorio":
    case "accesorios":
      return "accesorios";

    case "cartera":
    case "carteras":
      return "carteras";

    case "mochila":
    case "mochilas":
      return "mochilas";

    case "anillo":
    case "anillos":
      return "anillos";

    case "joyeria":
    case "cadena":
    case "cadenas":
      return "cadenas";

    case "aro":
    case "aros":
      return "aros";

    case "manilla":
    case "manillas":
      return "manillas";

    case "reloj":
    case "relojes":
      return "relojes";

    case "lente":
    case "lentes":
    case "gafa":
    case "gafas":
      return "gafas";

    case "maquillaje":
      return "maquillaje";

    case "belleza":
    case "perfume":
    case "perfumes":
      return "perfumes";

    case "cuidado personal":
      return "cuidado_personal";

    case "ropa interior":
      return "ropa_interior";

    case "traje de bano":
    case "trajes de bano":
      return "trajes_bano";

    case "deporte":
    case "deportes":
    case "ropa deportiva":
      return "ropa_deportiva";

    default:
      return normalized;
  }
}

interface ComercioCategoriesProps {
  categorias: string[];

  selectedCategoria?: string;

  onCategoryPress: (
    categoria: string
  ) => void;

  onSeeAll: () => void;
}

export function ComercioCategories({
  categorias,
  selectedCategoria = "Todos",
  onCategoryPress,
  onSeeAll,
}: ComercioCategoriesProps) {
  /*
   * =====================================================
   * ORDENAR CATEGORÍAS DE LA TIENDA
   * =====================================================
   */

  const categoriasOrdenadas =
    [
      ...categorias,
    ].sort(
      (
        categoriaA,
        categoriaB
      ) => {
        const keyA =
          getCategoryKey(
            categoriaA
          );

        const keyB =
          getCategoryKey(
            categoriaB
          );

        const indexA =
          CATEGORY_ORDER.indexOf(
            keyA
          );

        const indexB =
          CATEGORY_ORDER.indexOf(
            keyB
          );

        const orderA =
          indexA === -1
            ? 999
            : indexA;

        const orderB =
          indexB === -1
            ? 999
            : indexB;

        return (
          orderA -
          orderB
        );
      }
    );

  /*
   * =====================================================
   * SOLO 6 EN LA VISTA DE LA TIENDA
   * =====================================================
   */

  const visibles =
    categoriasOrdenadas.slice(
      0,
      6
    );

  return (
    <View
      style={
        styles.container
      }
    >
      {/* HEADER */}

      <View
        style={
          styles.header
        }
      >
        <AppText
          weight="bold"
          style={
            styles.title
          }
        >
          Categorías
        </AppText>

        <Pressable
          onPress={
            onSeeAll
          }
          style={({
            pressed,
          }) => [
            styles.more,

            pressed &&
              styles.pressed,
          ]}
        >
          <AppText
            weight="medium"
            style={
              styles.moreText
            }
          >
            Ver todas
          </AppText>

          <ChevronRight
            size={17}
            color={
              Theme.colors.primary
            }
          />
        </Pressable>
      </View>

      {/* LISTA */}

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={
          false
        }
        contentContainerStyle={
          styles.list
        }
      >
        {/* TODOS */}

        {(() => {
          const active =
            selectedCategoria ===
            "Todos";

          return (
            <Pressable
              onPress={() =>
                onCategoryPress(
                  "Todos"
                )
              }
              style={({
                pressed,
              }) => [
                styles.category,

                active &&
                  styles.categoryActive,

                pressed &&
                  styles.pressed,
              ]}
            >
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

              <AppText
                weight={
                  active
                    ? "medium"
                    : "regular"
                }
                style={[
                  styles.categoryText,

                  active &&
                    styles.categoryActiveText,
                ]}
              >
                Todos
              </AppText>
            </Pressable>
          );
        })()}

        {/* CATEGORÍAS */}

        {visibles.map(
          (
            categoria
          ) => {
            const image =
              getCategoryImage(
                categoria
              );

            const active =
              selectedCategoria ===
              categoria;

            return (
              <Pressable
                key={
                  categoria
                }
                onPress={() =>
                  onCategoryPress(
                    categoria
                  )
                }
                style={({
                  pressed,
                }) => [
                  styles.category,

                  active &&
                    styles.categoryActive,

                  pressed &&
                    styles.pressed,
                ]}
              >
                {image ? (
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

                <AppText
                  weight={
                    active
                      ? "medium"
                      : "regular"
                  }
                  numberOfLines={1}
                  style={[
                    styles.categoryText,

                    active &&
                      styles.categoryActiveText,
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
        18,
    },

    header: {
      paddingHorizontal:
        20,

      flexDirection:
        "row",

      alignItems:
        "center",

      justifyContent:
        "space-between",

      marginBottom:
        2,
    },

    title: {
      fontSize:
        21,

      lineHeight:
        27,

      color:
        Theme.colors.text,
    },

    more: {
      flexDirection:
        "row",

      alignItems:
        "center",

      gap:
        2,
    },

    moreText: {
      fontSize:
        12,

      color:
        Theme.colors.primary,
    },

    list: {
      paddingHorizontal:
        20,

      paddingTop:
        8,

      paddingBottom:
        2,

      gap:
        7,
    },

    category: {
      width:
        76,

      height:
        82,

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

    categoryActive: {
      borderColor:
        "#DCCFFF",

      backgroundColor:
        "#EFE7FF",
    },

    iconContainer: {
      width:
        46,

      height:
        46,

      borderRadius:
        21,

      backgroundColor:
        "#F5F5F7",

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    iconContainerActive: {
      backgroundColor:
        "#E6D8FF",
    },

    imageFilterContainer: {
      width:
        64,

      height:
        64,

      alignItems:
        "center",

      justifyContent:
        "center",
    },

    imageInactive: {
      filter:
        "grayscale(0.85) saturate(0.15) contrast(0.95)",
    },

    categoryImage: {
      width:
        52,

      height:
        52,
    },

    categoryText: {
      maxWidth:
        68,

      fontSize:
        11,

      lineHeight:
        12,

      color:
        "#777A8E",

      textAlign:
        "center",
    },

    categoryActiveText: {
      color:
        Theme.colors.primary,
    },

    pressed: {
      opacity:
        0.72,
    },
  });
