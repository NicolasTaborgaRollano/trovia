import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";

import {
  router,
} from "expo-router";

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

interface CategorySectionProps {
  selected?: string;

  onSelect?: (
    category: string
  ) => void;
}

type AudienceKey =
  | "hombre"
  | "mujer"
  | "ninos";

/*
 * =====================================================
 * AUDIENCIAS
 * =====================================================
 *
 * Las imágenes se encuentran en:
 *
 * assets/images/Extras/
 *
 * Las categorías específicas se cargan desde
 * PostgreSQL en /categorias/[audiencia].
 * =====================================================
 */

const audiences = [
  {
    key: "hombre" as AudienceKey,

    label: "Hombre",

    image: require(
      "../../../../assets/images/Extras/Hombre.png"
    ),
  },

  {
    key: "mujer" as AudienceKey,

    label: "Mujer",

    image: require(
      "../../../../assets/images/Extras/mujer.png"
    ),
  },

  {
    key: "ninos" as AudienceKey,

    label: "Niños",

    image: require(
      "../../../../assets/images/Extras/Ninos.png"
    ),
  },
];

/*
 * =====================================================
 * COMPONENTE
 * =====================================================
 */

export function CategorySection(
  _props: CategorySectionProps
) {
  /*
   * =====================================================
   * ABRIR AUDIENCIA
   * =====================================================
   */

  function handleAudiencePress(
    audiencia: AudienceKey
  ) {
    router.push({
      pathname:
        "/categorias/[audiencia]",

      params: {
        audiencia,
      },
    });
  }

  /*
   * =====================================================
   * VER TODAS
   * =====================================================
   */

  function handleSeeAllPress() {
    router.push(
      "/categories"
    );
  }

  /*
   * =====================================================
   * UI
   * =====================================================
   */

  return (
    <View
      style={
        styles.container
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
          Categorías
        </AppText>

        <Pressable
          onPress={
            handleSeeAllPress
          }
          hitSlop={
            10
          }
          accessibilityRole="button"
          accessibilityLabel="Ver todas las categorías"
          style={({ pressed }) => [
            pressed &&
              styles.seeAllPressed,
          ]}
        >
          <AppText
            weight="medium"
            style={
              styles.seeAll
            }
          >
            Ver todas
          </AppText>
        </Pressable>
      </View>

      {/*
       * ===============================================
       * AUDIENCIAS
       * ===============================================
       */}

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={
          false
        }
        contentContainerStyle={
          styles.list
        }
      >
        {audiences.map(
          (audience) => (
            <Pressable
              key={
                audience.key
              }
              onPress={() =>
                handleAudiencePress(
                  audience.key
                )
              }
              accessibilityRole="button"
              accessibilityLabel={
                `Explorar categorías de ${audience.label}`
              }
              style={({ pressed }) => [
                styles.card,

                pressed &&
                  styles.cardPressed,
              ]}
            >
              {/*
               * ===================================
               * IMAGEN
               * ===================================
               */}

              <View
                style={
                  styles.imageContainer
                }
              >
                <Image
                  source={
                    audience.image
                  }
                  resizeMode="cover"
                  style={
                    styles.categoryImage
                  }
                />
              </View>

              {/*
               * ===================================
               * NOMBRE
               * ===================================
               */}

              <AppText
                numberOfLines={
                  1
                }
                weight="medium"
                style={
                  styles.name
                }
              >
                {
                  audience.label
                }
              </AppText>
            </Pressable>
          )
        )}
      </ScrollView>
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
   * CONTENEDOR
   * ===================================================
   */

  container: {
    width: "100%",

    marginBottom: 30,
  },

  /*
   * ===================================================
   * HEADER
   * ===================================================
   */

  header: {
    flexDirection: "row",

    justifyContent: "space-between",

    alignItems: "center",

    marginBottom: 16,
  },

  title: {
    fontSize: 20,

    color: Theme.colors.text,
  },

  seeAll: {
    fontSize: 13,

    color: Theme.colors.primary,
  },

  seeAllPressed: {
    opacity: 0.55,
  },

  /*
   * ===================================================
   * LISTA
   * ===================================================
   */

  list: {
    paddingRight: 16,

    gap: 12,
  },

  /*
   * ===================================================
   * TARJETA
   * ===================================================
   */

  card: {
    width: 100,

    alignItems: "center",
  },

  cardPressed: {
    opacity: 0.65,

    transform: [
      {
        scale: 0.97,
      },
    ],
  },

  /*
   * ===================================================
   * IMAGEN
   * ===================================================
   */

  imageContainer: {
    width: 88,

    height: 88,

    borderRadius: 44,

    overflow: "hidden",

    justifyContent: "center",

    alignItems: "center",

    marginBottom: 8,

    backgroundColor: Theme.colors.white,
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

  name: {
    width: "100%",

    textAlign: "center",

    fontSize: 13,

    lineHeight: 18,

    color: Theme.colors.text,
  },
});