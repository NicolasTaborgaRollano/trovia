import {
  Image,
  Pressable,
  StyleSheet,
  View,
} from "react-native";

import {
  ChevronRight,
} from "lucide-react-native";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  getCategoryImage,
} from "@/features/categories/constants/categoryImages";

import type {
  CategoryGroup as CategoryGroupType,
} from "@/features/categories/constants/categoryCatalog";

import {
  Theme,
} from "@/theme";

/*
 * =====================================================
 * IMÁGENES DE TRAJES DE BAÑO
 * =====================================================
 *
 * Ambos archivos se llaman Piscina.png.
 * Cada audiencia utiliza su propia carpeta.
 * =====================================================
 */

const HOMBRE_PISCINA = require(
  "../../../../assets/images/Hombres/Piscina.png"
);

const MUJER_PISCINA = require(
  "../../../../assets/images/Mujeres/Piscina.png"
);

/*
 * =====================================================
 * PROPS
 * =====================================================
 */

interface CategoryGroupProps {
  group: CategoryGroupType;

  audiencia: string;

  onCategoryPress: (
    category: string
  ) => void;
}

/*
 * =====================================================
 * NORMALIZAR TEXTO
 * =====================================================
 *
 * Ejemplos:
 *
 * "Trajes de baño" -> "trajesdebano"
 * "TRAJE DE BAÑO"  -> "trajedebano"
 * "Traje_Bano"     -> "trajebano"
 * =====================================================
 */

function normalizeText(
  value: string
): string {
  return String(value ?? "")
    .normalize("NFD")
    .replace(
      /[\u0300-\u036f]/g,
      ""
    )
    .replace(
      /[^a-zA-Z]/g,
      ""
    )
    .toLowerCase();
}

/*
 * =====================================================
 * OBTENER IMAGEN
 * =====================================================
 *
 * Hombre + Trajes de baño:
 * Hombres/Piscina.png
 *
 * Mujer + Trajes de baño:
 * Mujeres/Piscina.png
 *
 * Las demás categorías utilizan categoryImages.ts.
 * =====================================================
 */

function getCardImage(
  audiencia: string,
  categoria: string
) {
  const audienceKey =
    normalizeText(audiencia);

  const categoryKey =
    normalizeText(categoria);

  /*
   * Reconoce:
   *
   * Trajes de baño
   * Traje de baño
   * Traje_Bano
   * Trajes_Bano
   */

  const isTrajesBano =
    categoryKey.includes("traje") &&
    categoryKey.includes("bano");

  /*
   * ===================================================
   * TRAJES DE BAÑO: HOMBRE
   * ===================================================
   */

  if (
    isTrajesBano &&
    audienceKey === "hombre"
  ) {
    console.log(
      "[TROVIA PISCINA] Imagen de Hombre seleccionada",
      {
        audiencia,
        categoria,
        categoryKey,
      }
    );

    return HOMBRE_PISCINA;
  }

  /*
   * ===================================================
   * TRAJES DE BAÑO: MUJER
   * ===================================================
   */

  if (
    isTrajesBano &&
    audienceKey === "mujer"
  ) {
    console.log(
      "[TROVIA PISCINA] Imagen de Mujer seleccionada",
      {
        audiencia,
        categoria,
        categoryKey,
      }
    );

    return MUJER_PISCINA;
  }

  /*
   * ===================================================
   * DIAGNÓSTICO
   * ===================================================
   *
   * Si el nombre contiene "baño" pero no entra en
   * los casos anteriores, mostramos sus valores.
   */

  if (
    categoryKey.includes("ban") ||
    categoryKey.includes("piscina")
  ) {
    console.warn(
      "[TROVIA PISCINA] Categoría sin coincidencia:",
      {
        audienciaOriginal:
          JSON.stringify(audiencia),

        audienciaNormalizada:
          audienceKey,

        categoriaOriginal:
          JSON.stringify(categoria),

        categoriaNormalizada:
          categoryKey,

        esTrajesBano:
          isTrajesBano,
      }
    );
  }

  /*
   * ===================================================
   * RESTO DE CATEGORÍAS
   * ===================================================
   */

  return getCategoryImage(
    audiencia,
    categoria
  );
}

/*
 * =====================================================
 * COMPONENTE
 * =====================================================
 */

export function CategoryGroup({
  group,
  audiencia,
  onCategoryPress,
}: CategoryGroupProps) {
  return (
    <View
      style={
        styles.section
      }
    >
      {/*
       * ===============================================
       * HEADER
       * ===============================================
       */}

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
          {group.title}
        </AppText>

        <AppText
          style={
            styles.count
          }
        >
          {group.categories.length} categorías
        </AppText>
      </View>

      {/*
       * ===============================================
       * GRID DE CATEGORÍAS
       * ===============================================
       */}

      <View
        style={
          styles.grid
        }
      >
        {group.categories.map(
          (category) => {
            /*
             * =======================================
             * OBTENER IMAGEN
             * =======================================
             */

            const image = getCardImage(
              audiencia,
              category.label
            );

            /*
             * =======================================
             * TARJETA
             * =======================================
             */

            return (
              <Pressable
                key={
                  category.key
                }
                onPress={() =>
                  onCategoryPress(
                    category.label
                  )
                }
                accessibilityRole="button"
                accessibilityLabel={
                  `Explorar ${category.label}`
                }
                style={({ pressed }) => [
                  styles.card,

                  pressed &&
                    styles.cardPressed,
                ]}
              >
                {/*
                 * ===================================
                 * IMAGEN CIRCULAR
                 * ===================================
                 */}

                <View
                  style={
                    styles.imageContainer
                  }
                >
                  {image ? (
                    <Image
                      source={
                        image
                      }
                      resizeMode="contain"
                      style={
                        styles.categoryImage
                      }
                    />
                  ) : (
                    <ChevronRight
                      size={25}
                      color={
                        Theme.colors.primary
                      }
                    />
                  )}
                </View>

                {/*
                 * ===================================
                 * NOMBRE DE LA CATEGORÍA
                 * ===================================
                 */}

                <AppText
                  numberOfLines={2}
                  style={
                    styles.categoryName
                  }
                >
                  {category.label}
                </AppText>
              </Pressable>
            );
          }
        )}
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

    marginBottom: 30,
  },

  /*
   * ===================================================
   * HEADER
   * ===================================================
   */

  header: {
    width: "100%",

    flexDirection: "row",

    alignItems: "center",

    justifyContent: "space-between",

    marginBottom: 16,
  },

  title: {
    fontSize: 21,

    lineHeight: 27,

    color: Theme.colors.text,
  },

  count: {
    fontSize: 11,

    color: Theme.colors.textSecondary,
  },

  /*
   * ===================================================
   * GRID
   * ===================================================
   */

  grid: {
    width: "100%",

    flexDirection: "row",

    flexWrap: "wrap",

    justifyContent: "flex-start",

    columnGap: "3.5%",

    rowGap: 18,
  },

  /*
   * ===================================================
   * TARJETA
   * ===================================================
   */

  card: {
    width: "31%",

    alignItems: "center",

    justifyContent: "flex-start",
  },

  cardPressed: {
    opacity: 0.7,

    transform: [
      {
        scale: 0.96,
      },
    ],
  },

  /*
   * ===================================================
   * IMAGEN CIRCULAR
   * ===================================================
   */

  imageContainer: {
    width: "100%",

    aspectRatio: 1,

    borderRadius: 999,

    overflow: "hidden",

    alignItems: "center",

    justifyContent: "center",

    backgroundColor:
      Theme.colors.white,

    borderWidth: 1,

    borderColor:
      "rgba(20,20,30,0.07)",
  },

  categoryImage: {
    width: "100%",

    height: "100%",
  },

  /*
   * ===================================================
   * NOMBRE
   * ===================================================
   */

  categoryName: {
    width: "100%",

    marginTop: 8,

    fontSize: 12,

    lineHeight: 16,

    fontWeight: "600",

    textAlign: "center",

    color: Theme.colors.text,
  },
});