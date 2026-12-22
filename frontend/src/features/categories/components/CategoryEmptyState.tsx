import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";

import {
  ChevronRight,
  Shirt,
} from "lucide-react-native";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  getCategoryImage,
} from "@/features/categories/constants/categoryImages";

import {
  Theme,
} from "@/theme";

/*
 * =====================================================
 * IMAGEN DE ESTADO VACÍO
 * =====================================================
 */

const EMPTY_IMAGE = require(
  "../../../../assets/images/Extras/Empty.png"
);

/*
 * =====================================================
 * TIPOS
 * =====================================================
 */

interface SuggestedCategory {
  id: string;
  nombre: string;
}

interface CategoryEmptyStateProps {
  categoria: string;

  audiencia: string | null;

  sugerencias: SuggestedCategory[];

  onExploreCategories: () => void;

  onViewStores: () => void;

  onCategoryPress: (
    categoria: string
  ) => void;
}

/*
 * =====================================================
 * COMPONENTE
 * =====================================================
 */

export function CategoryEmptyState({
  categoria,
  audiencia,
  sugerencias,
  onExploreCategories,
  onViewStores,
  onCategoryPress,
}: CategoryEmptyStateProps) {
  return (
    <View style={styles.container}>
      {/*
       * ===============================================
       * ILUSTRACIÓN
       * ===============================================
       *
       * Imagen real:
       * assets/Extras/Empty.png
       * ===============================================
       */}

      <View style={styles.illustration}>
        <Image
          source={EMPTY_IMAGE}
          resizeMode="contain"
          style={styles.emptyImage}
          accessibilityLabel="Caja vacía con un avión de papel"
        />
      </View>

      {/*
       * ===============================================
       * MENSAJE
       * ===============================================
       */}

      <View style={styles.messageContainer}>
        <AppText
          weight="bold"
          style={styles.title}
        >
          No hay productos
        </AppText>

        <AppText style={styles.description}>
          Todavía no hay productos en la categoría{" "}
          {categoria}. Pero sigue explorando, tenemos
          muchas más opciones para ti.
        </AppText>
      </View>

      {/*
       * ===============================================
       * BOTONES
       * ===============================================
       */}

      <View style={styles.actions}>
        {/*
         * =============================================
         * EXPLORAR CATEGORÍAS
         * =============================================
         */}

        <Pressable
          onPress={onExploreCategories}
          accessibilityRole="button"
          accessibilityLabel="Explorar otras categorías"
          style={({ pressed }) => [
            styles.button,
            styles.primaryButton,

            pressed && styles.pressed,
          ]}
        >
          <AppText
            weight="bold"
            style={styles.primaryButtonText}
          >
            Explorar otras categorías
          </AppText>
        </Pressable>

        {/*
         * =============================================
         * VER TIENDAS
         * =============================================
         */}

        <Pressable
          onPress={onViewStores}
          accessibilityRole="button"
          accessibilityLabel="Ver todas las tiendas"
          style={({ pressed }) => [
            styles.button,
            styles.secondaryButton,

            pressed && styles.pressed,
          ]}
        >
          <AppText
            weight="bold"
            style={styles.secondaryButtonText}
          >
            Ver todas las tiendas
          </AppText>
        </Pressable>
      </View>

      {/*
       * ===============================================
       * CATEGORÍAS SUGERIDAS
       * ===============================================
       *
       * Utiliza las categorías recibidas desde la API.
       * ===============================================
       */}

      {sugerencias.length > 0 && (
        <View style={styles.suggestionsSection}>
          {/*
           * =============================================
           * ENCABEZADO
           * =============================================
           */}

          <View style={styles.suggestionsHeader}>
            <AppText
              weight="bold"
              style={styles.suggestionsTitle}
            >
              Te puede interesar
            </AppText>

            <Pressable
              onPress={onExploreCategories}
              accessibilityRole="button"
              accessibilityLabel="Ver todas las categorías"
              style={styles.viewAll}
            >
              <AppText style={styles.viewAllText}>
                Ver todas
              </AppText>

              <ChevronRight
                size={18}
                color={Theme.colors.primary}
              />
            </Pressable>
          </View>

          {/*
           * =============================================
           * CATEGORÍAS
           * =============================================
           */}

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={
              styles.suggestionsList
            }
          >
            {sugerencias.map((item) => {
              const image = audiencia
                ? getCategoryImage(
                    audiencia,
                    item.nombre
                  )
                : null;

              return (
                <Pressable
                  key={item.id}
                  onPress={() =>
                    onCategoryPress(item.nombre)
                  }
                  accessibilityRole="button"
                  accessibilityLabel={
                    `Explorar ${item.nombre}`
                  }
                  style={({ pressed }) => [
                    styles.suggestionCard,

                    pressed && styles.pressed,
                  ]}
                >
                  {/*
                   * =====================================
                   * IMAGEN DE CATEGORÍA
                   * =====================================
                   */}

                  <View style={styles.imageContainer}>
                    {image ? (
                      <Image
                        source={image}
                        resizeMode="contain"
                        style={styles.categoryImage}
                      />
                    ) : (
                      <Shirt
                        size={44}
                        color={Theme.colors.primary}
                        strokeWidth={1.4}
                      />
                    )}
                  </View>

                  {/*
                   * =====================================
                   * NOMBRE
                   * =====================================
                   */}

                  <AppText
                    numberOfLines={2}
                    weight="medium"
                    style={styles.categoryName}
                  >
                    {item.nombre}
                  </AppText>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      )}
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
   * CONTENEDOR PRINCIPAL
   * ===================================================
   */

  container: {
    width: "100%",

    paddingBottom: 30,
  },

  /*
   * ===================================================
   * ILUSTRACIÓN
   * ===================================================
   */

  illustration: {
    width: "100%",

    height: 260,

    marginTop: 16,

    marginBottom: 24,

    alignItems: "center",

    justifyContent: "center",
  },

  emptyImage: {
    width: "100%",

    height: "100%",
  },

  /*
   * ===================================================
   * MENSAJE
   * ===================================================
   */

  messageContainer: {
    width: "100%",

    alignItems: "center",

    marginBottom: 30,
  },

  title: {
    fontSize: 28,

    lineHeight: 36,

    color: Theme.colors.text,

    textAlign: "center",

    marginBottom: 14,
  },

  description: {
    fontSize: 15,

    lineHeight: 23,

    color: Theme.colors.textSecondary,

    textAlign: "center",

    paddingHorizontal: 6,
  },

  /*
   * ===================================================
   * BOTONES
   * ===================================================
   */

  actions: {
    width: "100%",

    gap: 12,

    marginBottom: 45,
  },

  button: {
    width: "100%",

    minHeight: 54,

    borderRadius: 14,

    alignItems: "center",

    justifyContent: "center",

    paddingHorizontal: 12,
  },

  /*
   * ===================================================
   * BOTÓN PRINCIPAL
   * ===================================================
   */

  primaryButton: {
    backgroundColor: Theme.colors.primary,
  },

  primaryButtonText: {
    fontSize: 14,

    color: Theme.colors.white,

    textAlign: "center",
  },

  /*
   * ===================================================
   * BOTÓN SECUNDARIO
   * ===================================================
   */

  secondaryButton: {
    backgroundColor: Theme.colors.white,

    borderWidth: 1.5,

    borderColor: Theme.colors.primary,
  },

  secondaryButtonText: {
    fontSize: 14,

    color: Theme.colors.primary,

    textAlign: "center",
  },

  /*
   * ===================================================
   * SUGERENCIAS
   * ===================================================
   */

  suggestionsSection: {
    width: "100%",
  },

  /*
   * ===================================================
   * ENCABEZADO DE SUGERENCIAS
   * ===================================================
   */

  suggestionsHeader: {
    flexDirection: "row",

    alignItems: "center",

    justifyContent: "space-between",

    gap: 10,

    marginBottom: 17,
  },

  suggestionsTitle: {
    flex: 1,

    fontSize: 18,

    color: Theme.colors.text,
  },

  /*
   * ===================================================
   * VER TODAS
   * ===================================================
   */

  viewAll: {
    flexDirection: "row",

    alignItems: "center",

    gap: 2,
  },

  viewAllText: {
    fontSize: 12,

    color: Theme.colors.primary,
  },

  /*
   * ===================================================
   * LISTA HORIZONTAL
   * ===================================================
   */

  suggestionsList: {
    gap: 10,

    paddingRight: 4,
  },

  /*
   * ===================================================
   * TARJETA DE CATEGORÍA
   * ===================================================
   */

  suggestionCard: {
    width: 103,

    minHeight: 136,

    padding: 8,

    borderRadius: 16,

    backgroundColor: "#F8F4FF",

    alignItems: "center",
  },

  /*
   * ===================================================
   * IMAGEN DE CATEGORÍA
   * ===================================================
   */

  imageContainer: {
    width: "100%",

    height: 96,

    alignItems: "center",

    justifyContent: "center",

    marginBottom: 5,
  },

  categoryImage: {
    width: "100%",

    height: "100%",
  },

  /*
   * ===================================================
   * NOMBRE DE CATEGORÍA
   * ===================================================
   */

  categoryName: {
    fontSize: 11,

    lineHeight: 15,

    color: Theme.colors.text,

    textAlign: "center",
  },

  /*
   * ===================================================
   * INTERACCIÓN
   * ===================================================
   */

  pressed: {
    opacity: 0.7,
  },
});