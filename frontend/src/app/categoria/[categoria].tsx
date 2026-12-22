import {
  useEffect,
  useState,
} from "react";

import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";

import {
  router,
  useLocalSearchParams,
} from "expo-router";

import {
  ArrowLeft,
  Store,
  Tag,
} from "lucide-react-native";

import {
  Screen,
} from "@/components/Screen";

import {
  AppText,
} from "@/components/Text/AppText";

import {
  Theme,
} from "@/theme";

import {
  productoService,
} from "@/features/home/services/producto.services";

import type {
  Producto,
} from "@/features/home/services/producto.services";

import {
  categoriaService,
} from "@/features/home/services/categoria.services";

import type {
  CategoriaPorAudiencia,
} from "@/features/home/services/categoria.services";

import {
  CategoryEmptyState,
} from "@/features/categories/components/CategoryEmptyState";

/*
 * =====================================================
 * AUDIENCIAS
 * =====================================================
 */

type AudienceKey =
  | "hombre"
  | "mujer"
  | "ninos";

function getAudienceKey(
  value?: string
): AudienceKey | null {
  const normalized = (value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();

  if (
    normalized === "hombre" ||
    normalized === "mujer" ||
    normalized === "ninos"
  ) {
    return normalized;
  }

  return null;
}

function getAudienceLabel(
  audience: AudienceKey | null
): string | null {
  switch (audience) {
    case "hombre":
      return "Hombre";

    case "mujer":
      return "Mujer";

    case "ninos":
      return "Niños";

    default:
      return null;
  }
}

/*
 * =====================================================
 * TARJETA COMPACTA DE PRODUCTO
 * =====================================================
 *
 * Exclusiva de esta pantalla.
 *
 * Todas las tarjetas tienen:
 *
 * - La misma proporción de imagen.
 * - La misma altura de contenido.
 * - El mismo espacio reservado para el nombre.
 * - El mismo espacio reservado para precios.
 *
 * No modifica ProductCard global.
 * =====================================================
 */

interface CategoryProductCardProps {
  producto: Producto;

  onPress: () => void;
}

function CategoryProductCard({
  producto,
  onPress,
}: CategoryProductCardProps) {
  /*
   * ===================================================
   * PRECIO
   * ===================================================
   */

  const tieneOferta =
    producto.precio_oferta !== null &&
    producto.precio_oferta !== undefined;

  const precioFinal = tieneOferta
    ? producto.precio_oferta
    : producto.precio;

  /*
   * ===================================================
   * IMAGEN
   * ===================================================
   */

  const imagen =
    producto.imagen_url ??
    "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=1200&auto=format&fit=crop";

  /*
   * ===================================================
   * UI
   * ===================================================
   */

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Ver ${producto.nombre}`}
      style={({ pressed }) => [
        styles.productCard,

        pressed &&
          styles.cardPressed,
      ]}
    >
      {/*
       * ===============================================
       * IMAGEN
       * ===============================================
       */}

      <Image
        source={{
          uri: imagen,
        }}
        resizeMode="cover"
        style={styles.productImage}
      />

      {/*
       * ===============================================
       * INFORMACIÓN
       * ===============================================
       */}

      <View style={styles.productContent}>
        {/*
         * =============================================
         * NOMBRE
         * =============================================
         */}

        <AppText
          numberOfLines={2}
          weight="bold"
          style={styles.productName}
        >
          {producto.nombre}
        </AppText>

        {/*
         * =============================================
         * TIENDA
         * =============================================
         */}

        <View style={styles.infoRow}>
          <Store
            size={11}
            color={Theme.colors.primary}
          />

          <AppText
            numberOfLines={1}
            weight="medium"
            style={styles.storeName}
          >
            {producto.comercio}
          </AppText>
        </View>

        {/*
         * =============================================
         * CATEGORÍA
         * =============================================
         */}

        <View style={styles.infoRow}>
          <Tag
            size={10}
            color={Theme.colors.textMuted}
          />

          <AppText
            numberOfLines={1}
            style={styles.categoryName}
          >
            {producto.categoria}
          </AppText>
        </View>

        {/*
         * =============================================
         * PRECIOS
         * =============================================
         *
         * El contenedor del precio anterior siempre
         * ocupa espacio, aunque no exista oferta.
         *
         * Así ambos precios finales se alinean abajo.
         * =============================================
         */}

        <View style={styles.priceContainer}>
          <View style={styles.oldPriceContainer}>
            {tieneOferta && (
              <AppText
                numberOfLines={1}
                style={styles.oldPrice}
              >
                Bs {Number(producto.precio).toFixed(2)}
              </AppText>
            )}
          </View>

          <AppText
            numberOfLines={1}
            weight="bold"
            style={[
              styles.price,

              tieneOferta &&
                styles.offerPrice,
            ]}
          >
            Bs {Number(precioFinal).toFixed(2)}
          </AppText>
        </View>
      </View>
    </Pressable>
  );
}

/*
 * =====================================================
 * PANTALLA DE CATEGORÍA
 * =====================================================
 */

export default function CategoriaScreen() {
  /*
   * ===================================================
   * PARÁMETROS
   * ===================================================
   */

  const {
    categoria,
    audiencia,
  } = useLocalSearchParams<{
    categoria?: string;
    audiencia?: string;
  }>();

  const categoriaActual =
    categoria?.trim() ?? "";

  const audienceKey =
    getAudienceKey(audiencia);

  const audienceLabel =
    getAudienceLabel(audienceKey);

  /*
   * ===================================================
   * ESTADOS
   * ===================================================
   */

  const [
    productos,
    setProductos,
  ] = useState<Producto[]>([]);

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    error,
    setError,
  ] = useState<string | null>(null);

  const [
    sugerencias,
    setSugerencias,
  ] = useState<CategoriaPorAudiencia[]>([]);

  /*
   * ===================================================
   * CARGAR PRODUCTOS
   * ===================================================
   *
   * Conserva la consulta original por categoría.
   *
   * La audiencia se conserva para la navegación.
   * ===================================================
   */

  useEffect(() => {
    let activo = true;

    async function loadProductos() {
      setLoading(true);

      setError(null);

      setProductos([]);

      if (!categoriaActual) {
        setError(
          "Categoría no encontrada."
        );

        setLoading(false);

        return;
      }

      try {
        const response =
          await productoService.getProductosByCategoria(
            categoriaActual
          );

        if (!activo) {
          return;
        }

        if (response.success) {
          setProductos(
            response.productos
          );
        } else {
          setError(
            "No se pudieron cargar los productos."
          );
        }
      } catch (error) {
        console.error(
          "Error cargando categoría:",
          error
        );

        if (activo) {
          setError(
            "No se pudieron cargar los productos."
          );
        }
      } finally {
        if (activo) {
          setLoading(false);
        }
      }
    }

    loadProductos();

    return () => {
      activo = false;
    };
  }, [
    categoriaActual,
  ]);

  /*
   * ===================================================
   * CARGAR CATEGORÍAS SUGERIDAS
   * ===================================================
   *
   * Solo se consultan cuando no hay productos.
   *
   * Provienen de la API.
   * ===================================================
   */

  useEffect(() => {
    let activo = true;

    if (
      loading ||
      error ||
      productos.length > 0 ||
      !audienceLabel
    ) {
      return;
    }

    async function loadSugerencias() {
      try {
        const response =
          await categoriaService.getCategoriasByAudiencia(
            audienceLabel!
          );

        if (
          !activo ||
          !response.success
        ) {
          return;
        }

        /*
         * =============================================
         * NORMALIZAR NOMBRES
         * =============================================
         */

        const normalizar = (
          valor: string
        ) =>
          valor
            .normalize("NFD")
            .replace(
              /[\u0300-\u036f]/g,
              ""
            )
            .trim()
            .toLowerCase();

        /*
         * =============================================
         * CATEGORÍA ACTUAL
         * =============================================
         */

        const categoriaSeleccionada =
          response.categorias.find(
            (item) =>
              normalizar(
                item.nombre
              ) ===
              normalizar(
                categoriaActual
              )
          );

        /*
         * =============================================
         * EXCLUIR CATEGORÍA ACTUAL
         * =============================================
         */

        const otrasCategorias =
          response.categorias.filter(
            (item) =>
              normalizar(
                item.nombre
              ) !==
              normalizar(
                categoriaActual
              )
          );

        /*
         * =============================================
         * PRIORIZAR MISMA SECCIÓN
         * =============================================
         */

        const mismaSeccion =
          otrasCategorias.filter(
            (item) =>
              categoriaSeleccionada?.seccion &&
              item.seccion ===
                categoriaSeleccionada.seccion
          );

        /*
         * =============================================
         * RESTANTES
         * =============================================
         */

        const restantes =
          otrasCategorias.filter(
            (item) =>
              !mismaSeccion.some(
                (sugerida) =>
                  sugerida.id ===
                  item.id
              )
          );

        /*
         * =============================================
         * MOSTRAR HASTA CUATRO
         * =============================================
         */

        if (activo) {
          setSugerencias(
            [
              ...mismaSeccion,
              ...restantes,
            ].slice(0, 4)
          );
        }
      } catch (error) {
        console.warn(
          "Error cargando sugerencias:",
          error
        );

        if (activo) {
          setSugerencias([]);
        }
      }
    }

    loadSugerencias();

    return () => {
      activo = false;
    };
  }, [
    loading,
    error,
    productos.length,
    categoriaActual,
    audienceLabel,
  ]);

  /*
   * ===================================================
   * VOLVER
   * ===================================================
   *
   * Conserva las rutas originales.
   * ===================================================
   */

  function handleGoBack() {
    if (router.canGoBack()) {
      router.back();

      return;
    }

    if (audienceKey) {
      router.replace({
        pathname:
          "/categorias/[audiencia]",

        params: {
          audiencia:
            audienceKey,
        },
      });

      return;
    }

    router.replace(
      "/(tabs)/home"
    );
  }

  /*
   * ===================================================
   * ABRIR PRODUCTO
   * ===================================================
   */

  function handleProductoPress(
    id: string
  ) {
    router.push({
      pathname:
        "/producto/[id]",

      params: {
        id,
      },
    });
  }

  /*
   * ===================================================
   * EXPLORAR OTRAS CATEGORÍAS
   * ===================================================
   */

  function handleExploreCategories() {
    if (audienceKey) {
      router.push({
        pathname:
          "/categorias/[audiencia]",

        params: {
          audiencia:
            audienceKey,
        },
      });

      return;
    }

    router.push(
      "/categories"
    );
  }

  /*
   * ===================================================
   * VER TIENDAS
   * ===================================================
   */

  function handleViewStores() {
    router.push(
      "/(tabs)/explore"
    );
  }

  /*
   * ===================================================
   * ABRIR CATEGORÍA SUGERIDA
   * ===================================================
   */

  function handleCategoryPress(
    nuevaCategoria: string
  ) {
    router.push({
      pathname:
        "/categoria/[categoria]",

      params: {
        categoria:
          nuevaCategoria,

        ...(audienceKey
          ? {
              audiencia:
                audienceKey,
            }
          : {}),
      },
    });
  }

  /*
   * ===================================================
   * UI
   * ===================================================
   */

  return (
    <Screen>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={
          styles.container
        }
      >
        {/*
         * ===============================================
         * HEADER
         * ===============================================
         */}

        <View style={styles.header}>
          <Pressable
            onPress={
              handleGoBack
            }
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Volver"
            style={
              styles.backButton
            }
          >
            <ArrowLeft
              size={22}
              color={
                Theme.colors.text
              }
            />
          </Pressable>

          <View
            style={
              styles.headerContent
            }
          >
            <AppText
              numberOfLines={2}
              style={
                styles.title
              }
            >
              {categoriaActual ||
                "Categoría"}
            </AppText>
          </View>

          <View
            style={
              styles.headerSpacer
            }
          />
        </View>

        {/*
         * ===============================================
         * CARGANDO
         * ===============================================
         */}

        {loading && (
          <View
            style={
              styles.center
            }
          >
            <ActivityIndicator
              size="large"
              color={
                Theme.colors.primary
              }
            />

            <AppText
              style={
                styles.loadingText
              }
            >
              Cargando productos...
            </AppText>
          </View>
        )}

        {/*
         * ===============================================
         * ERROR
         * ===============================================
         */}

        {!loading &&
          error && (
            <View
              style={
                styles.center
              }
            >
              <AppText
                style={
                  styles.errorText
                }
              >
                {error}
              </AppText>
            </View>
          )}

        {/*
         * ===============================================
         * SIN PRODUCTOS
         * ===============================================
         *
         * Componente separado que ya creamos.
         * ===============================================
         */}

        {!loading &&
          !error &&
          productos.length === 0 && (
            <CategoryEmptyState
              categoria={
                categoriaActual
              }
              audiencia={
                audienceLabel
              }
              sugerencias={
                sugerencias.map(
                  (item) => ({
                    id:
                      item.id,

                    nombre:
                      item.nombre,
                  })
                )
              }
              onExploreCategories={
                handleExploreCategories
              }
              onViewStores={
                handleViewStores
              }
              onCategoryPress={
                handleCategoryPress
              }
            />
          )}

        {/*
         * ===============================================
         * PRODUCTOS EN DOS COLUMNAS
         * ===============================================
         *
         * Todas las tarjetas tienen el mismo tamaño.
         * ===============================================
         */}

        {!loading &&
          !error &&
          productos.length > 0 && (
            <View
              style={
                styles.productsGrid
              }
            >
              {productos.map(
                (producto) => (
                  <View
                    key={
                      producto.id
                    }
                    style={
                      styles.productColumn
                    }
                  >
                    <CategoryProductCard
                      producto={
                        producto
                      }
                      onPress={() =>
                        handleProductoPress(
                          producto.id
                        )
                      }
                    />
                  </View>
                )
              )}
            </View>
          )}
      </ScrollView>
    </Screen>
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
   * PANTALLA
   * ===================================================
   */

  container: {
    padding: 20,

    paddingBottom: 40,
  },

  /*
   * ===================================================
   * HEADER
   * ===================================================
   */

  header: {
    flexDirection: "row",

    alignItems: "center",

    justifyContent:
      "space-between",

    marginBottom: 24,
  },

  backButton: {
    width: 44,
    height: 44,

    borderRadius: 22,

    justifyContent: "center",
    alignItems: "center",

    backgroundColor:
      Theme.colors.white,
  },

  headerContent: {
    flex: 1,

    paddingHorizontal: 8,

    alignItems: "center",
  },

  title: {
    fontSize: 24,

    fontWeight: "700",

    textAlign: "center",

    color: Theme.colors.text,
  },

  headerSpacer: {
    width: 44,
  },

  /*
   * ===================================================
   * ESTADOS
   * ===================================================
   */

  center: {
    alignItems: "center",

    justifyContent: "center",

    paddingVertical: 60,
  },

  loadingText: {
    marginTop: 12,

    color:
      Theme.colors.textSecondary,
  },

  errorText: {
    color: Theme.colors.text,

    textAlign: "center",
  },

  /*
   * ===================================================
   * DOS COLUMNAS
   * ===================================================
   */

  productsGrid: {
    width: "100%",

    flexDirection: "row",

    flexWrap: "wrap",

    justifyContent:
      "space-between",

    alignItems:
      "flex-start",

    rowGap: 14,
  },

  productColumn: {
    width: "48%",

    minWidth: 0,
  },

  /*
   * ===================================================
   * TARJETA
   * ===================================================
   */

  productCard: {
    width: "100%",

    overflow: "hidden",

    borderRadius: 15,

    borderWidth: 1,

    borderColor: "#EAE7F0",

    backgroundColor:
      Theme.colors.white,
  },

  cardPressed: {
    opacity: 0.75,
  },

  /*
   * ===================================================
   * IMAGEN
   * ===================================================
   */

  productImage: {
    width: "100%",

    aspectRatio: 1.05,

    backgroundColor:
      "#F7F6FA",
  },

  /*
   * ===================================================
   * CONTENIDO
   * ===================================================
   *
   * Altura fija para todas las tarjetas.
   * ===================================================
   */

  productContent: {
    height: 154,

    paddingHorizontal: 10,

    paddingTop: 10,

    paddingBottom: 12,
  },

  /*
   * ===================================================
   * NOMBRE
   * ===================================================
   *
   * Reserva espacio para dos líneas.
   * ===================================================
   */

  productName: {
    height: 34,

    fontSize: 12,

    lineHeight: 16,

    color: Theme.colors.text,

    marginBottom: 7,
  },

  /*
   * ===================================================
   * TIENDA Y CATEGORÍA
   * ===================================================
   */

  infoRow: {
    flexDirection: "row",

    alignItems: "center",

    gap: 5,

    marginBottom: 5,

    minHeight: 14,
  },

  storeName: {
    flex: 1,

    minWidth: 0,

    fontSize: 10,

    lineHeight: 14,

    color: Theme.colors.primary,
  },

  categoryName: {
    flex: 1,

    minWidth: 0,

    fontSize: 10,

    lineHeight: 14,

    color:
      Theme.colors.textSecondary,
  },

  /*
   * ===================================================
   * PRECIOS
   * ===================================================
   *
   * marginTop auto coloca los precios al final
   * de todas las tarjetas.
   * ===================================================
   */

  priceContainer: {
    marginTop: "auto",

    alignItems: "flex-end",

    justifyContent:
      "flex-end",

    gap: 3,
  },

  /*
   * ===================================================
   * ESPACIO DEL PRECIO ANTERIOR
   * ===================================================
   *
   * Siempre tiene altura, incluso sin oferta.
   * ===================================================
   */

  oldPriceContainer: {
    height: 13,

    justifyContent: "center",

    alignItems: "flex-end",
  },

  oldPrice: {
    fontSize: 9,

    lineHeight: 13,

    color: Theme.colors.textMuted,

    textDecorationLine:
      "line-through",
  },

  /*
   * ===================================================
   * PRECIO FINAL
   * ===================================================
   */

  price: {
    fontSize: 12,

    lineHeight: 17,

    color: Theme.colors.text,
  },

  offerPrice: {
    color: Theme.colors.primary,
  },
});