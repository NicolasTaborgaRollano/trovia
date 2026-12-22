
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Alert,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";

import {
  router,
  useFocusEffect,
  useLocalSearchParams,
} from "expo-router";

import { Screen } from "@/components/Screen";
import { Theme } from "@/theme";

import {
  comercioService,
  Comercio,
} from "@/features/home/services/comercio.services";

import {
  productoService,
  Producto,
} from "@/features/home/services/producto.services";

import { addCatalogProductToCart } from "@/features/home/services/catalog-cart.services";

import {
  favoritoService,
} from "@/features/home/services/favorito.services";

import {
  ComercioHero,
} from "@/features/comercios/components/ComercioHero";

import {
  ComercioIdentityCard,
} from "@/features/comercios/components/ComercioIdentityCard";

import {
  ComercioStats,
} from "@/features/comercios/components/ComercioStats";

import {
  ComercioCategories,
} from "@/features/comercios/components/ComercioCategories";

import {
  ComercioPromoBanner,
} from "@/features/comercios/components/ComercioPromoBanner";

import {
  ComercioProductsSection,
} from "@/features/comercios/components/ComercioProductsSection";

import {
  ComercioDetailStatus,
} from "@/features/comercios/components/ComercioDetailStatus";

import {
  getUniqueProductCategories,
} from "@/features/comercios/utils/catalog.utils";

export default function ComercioDetailScreen() {
  const {
    id,
  } = useLocalSearchParams<{
    id: string;
  }>();

  /*
   * =====================================================
   * STATE
   * =====================================================
   */

  const [
    comercio,
    setComercio,
  ] = useState<Comercio | null>(
    null
  );

  const [
    productos,
    setProductos,
  ] = useState<Producto[]>(
    []
  );

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    productosLoading,
    setProductosLoading,
  ] = useState(true);

  const [
    error,
    setError,
  ] = useState<string | null>(
    null
  );

  const [
    favoritosIds,
    setFavoritosIds,
  ] = useState<Set<string>>(
    new Set()
  );

  /*
   * =====================================================
   * CARGAR COMERCIO
   * =====================================================
   */

  useEffect(() => {
    let mounted = true;

    async function loadComercio() {
      if (!id) {
        setError(
          "Comercio no encontrado."
        );

        setLoading(false);

        return;
      }

      try {
        setLoading(true);
        setError(null);

        const response =
          await comercioService.getComercioById(
            id
          );

        if (!mounted) {
          return;
        }

        if (response.success) {
          setComercio(
            response.comercio
          );

          return;
        }

        setError(
          "Comercio no encontrado."
        );
      } catch (error) {
        console.error(
          "Error cargando comercio:",
          error
        );

        if (mounted) {
          setError(
            "No se pudo cargar el comercio."
          );
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadComercio();

    return () => {
      mounted = false;
    };
  }, [id]);

  /*
   * =====================================================
   * PRODUCTOS
   * =====================================================
   */

  useFocusEffect(
    useCallback(
      () => {
        let mounted = true;

        async function loadProductos() {
          if (!id) {
            setProductos([]);
            setProductosLoading(false);

            return;
          }

          try {
            setProductosLoading(true);

            const response =
              await productoService.getProductosByComercio(
                id
              );

            if (!mounted) {
              return;
            }

            if (response.success) {
              setProductos(
                response.productos
              );
            } else {
              setProductos([]);
            }
          } catch (error) {
            console.error(
              "Error cargando productos del comercio:",
              error
            );

            if (mounted) {
              setProductos([]);
            }
          } finally {
            if (mounted) {
              setProductosLoading(false);
            }
          }
        }

        loadProductos();

        return () => {
          mounted = false;
        };
      },
      [id]
    )
  );

  /*
   * =====================================================
   * FAVORITOS
   * =====================================================
   */

  useEffect(() => {
    let mounted = true;

    async function loadFavoritos() {
      try {
        const response =
          await favoritoService.getFavoritos();

        if (
          mounted &&
          response.success
        ) {
          setFavoritosIds(
            new Set(
              response.favoritos.map(
                (producto) =>
                  producto.id
              )
            )
          );
        }
      } catch (error) {
        console.error(
          "Error cargando favoritos:",
          error
        );
      }
    }

    loadFavoritos();

    return () => {
      mounted = false;
    };
  }, []);

  /*
   * =====================================================
   * CATEGORÍAS DEL CATÁLOGO
   * =====================================================
   */

  const categorias =
    useMemo(
      () => getUniqueProductCategories(productos),
      [productos]
    );

  /*
   * =====================================================
   * NAVEGACIÓN
   * =====================================================
   */

  function handleGoBack() {
    if (
      router.canGoBack()
    ) {
      router.back();

      return;
    }

    router.replace(
      "/(tabs)/home"
    );
  }

  function handleCart() {
    router.push(
      "/carrito"
    );
  }

  function handleProductoPress(
    productoId: string
  ) {
    router.push({
      pathname:
        "/producto/[id]",

      params: {
        id: productoId,
      },
    });
  }

  /*
   * =====================================================
   * UBICACIÓN DEL COMERCIO
   * =====================================================
   */

  function handleDireccionPress() {
    if (!id) {
      return;
    }

    router.push({
      pathname:
        "/comercio/ubicacion/[id]",

      params: {
        id,
      },
    });
  }

  /*
   * =====================================================
   * CATEGORÍAS
   * =====================================================
   */

  function handleCategoryPress(
    categoria: string
  ) {
    if (!id) {
      return;
    }

    router.push({
      pathname:
        "/comercio/categoria/[categoria]",

      params: {
        categoria,
        id,
      },
    });
  }

  function handleSeeAllCategories() {
    handleCategoryPress(
      "Todos"
    );
  }

  function handleSeeAllProducts() {
    handleCategoryPress(
      "Todos"
    );
  }

  /*
   * =====================================================
   * ACCESO A FAVORITOS
   * =====================================================
   */

  function handleFavoritesPress() {
    router.push("/favoritos");
  }

  /*
   * =====================================================
   * FAVORITO PRODUCTO
   * =====================================================
   */

  async function handleProductFavorite(
    productoId: string
  ) {
    try {
      const esFavorito =
        favoritosIds.has(
          productoId
        );

      if (esFavorito) {
        const response =
          await favoritoService.quitarFavorito(
            productoId
          );

        if (
          response.success
        ) {
          setFavoritosIds(
            (actuales) => {
              const siguiente =
                new Set(
                  actuales
                );

              siguiente.delete(
                productoId
              );

              return siguiente;
            }
          );
        }

        return;
      }

      const response =
        await favoritoService.agregarFavorito(
          productoId
        );

      if (
        response.success
      ) {
        setFavoritosIds(
          (actuales) => {
            const siguiente =
              new Set(
                actuales
              );

            siguiente.add(
              productoId
            );

            return siguiente;
          }
        );
      }
    } catch (error) {
      console.error(
        "Error actualizando favorito:",
        error
      );
    }
  }

  /*
   * =====================================================
   * CARRITO
   * =====================================================
   */

  async function handleAddCart(
    productoId: string
  ) {
    const result = await addCatalogProductToCart(productoId);
    if (result.status === "select_variant") {
      handleProductoPress(productoId);
    } else if (result.status === "unavailable") {
      Alert.alert("Producto no disponible", result.message);
    } else if (result.status === "error") {
      Alert.alert("No se pudo agregar", "Inténtalo de nuevo más tarde.");
    } else if (result.status === "added") {
      Alert.alert("Listo", "Producto agregado al carrito.");
    }
  }

  /*
   * =====================================================
   * PROMO
   * =====================================================
   */

  function handlePromoPress() {
    handleCategoryPress(
      "Todos"
    );
  }

  /*
   * =====================================================
   * LOADING
   * =====================================================
   */

  if (loading) {
    return (
      <Screen>
        <ComercioDetailStatus
          loading
          error={null}
          onBack={
            handleGoBack
          }
        />
      </Screen>
    );
  }

  /*
   * =====================================================
   * ERROR
   * =====================================================
   */

  if (
    error ||
    !comercio
  ) {
    return (
      <Screen>
        <ComercioDetailStatus
          loading={false}
          error={
            error ??
            "Comercio no encontrado."
          }
          onBack={
            handleGoBack
          }
        />
      </Screen>
    );
  }

  /*
   * =====================================================
   * IMÁGENES
   * =====================================================
   */

  const heroImage =
    comercio.imagen_url;

  const logoImage =
    comercio.imagen_url;

  const promoImage =
    productos.find(
      (producto) =>
        Boolean(
          producto.imagen_url
        )
    )?.imagen_url ??
    comercio.imagen_url;

  /*
   * =====================================================
   * UI
   * =====================================================
   */

  return (
    <Screen padded={false}>
      <ScrollView
        showsVerticalScrollIndicator={
          false
        }
        style={styles.scrollView}
        contentContainerStyle={
          styles.container
        }
      >
        {/* =================================================
         * HERO
         * ================================================= */}

        <ComercioHero
          imageUrl={
            heroImage
          }
          onBack={
            handleGoBack
          }
          onFavoritesPress={
            handleFavoritesPress
          }
          onCart={
            handleCart
          }
        />

        {/* =================================================
         * CONTENIDO
         * ================================================= */}

        <View
          style={
            styles.content
          }
        >
          <View
            style={
              styles.identityWrapper
            }
          >
            <ComercioIdentityCard
              nombre={
                comercio.nombre
              }
              categoria={
                comercio.categoria
              }
              descripcion={
                comercio.descripcion
              }
              logoUrl={
                logoImage
              }
            />
          </View>

          {/* =================================================
           * ESTADÍSTICAS
           * ================================================= */}

          <View
            style={
              styles.statsWrapper
            }
          >
            <ComercioStats
              calificacion={
                comercio.calificacion
              }
              horarioCierre={
                comercio.horario_cierre
              }
              direccion={
                comercio.direccion
              }
              ciudad={
                comercio.ciudad
              }
              ubicacionDisponible={
                Number.isFinite(comercio.latitud) &&
                Number.isFinite(comercio.longitud)
              }
              onDireccionPress={
                handleDireccionPress
              }
            />
          </View>

          {/* =================================================
           * CATEGORÍAS
           * ================================================= */}

          <ComercioCategories
            categorias={
              categorias
            }
            onCategoryPress={
              handleCategoryPress
            }
            onSeeAll={
              handleSeeAllCategories
            }
          />

          {/* =================================================
           * PROMO
           * ================================================= */}

          <ComercioPromoBanner
            imageUrl={
              promoImage
            }
            onPress={
              handlePromoPress
            }
          />

          {/* =================================================
           * PRODUCTOS
           * ================================================= */}

          <ComercioProductsSection
            productos={
              productos
            }
            loading={
              productosLoading
            }
            favoritosIds={
              favoritosIds
            }
            onProductoPress={
              handleProductoPress
            }
            onFavorite={
              handleProductFavorite
            }
            onAddCart={
              handleAddCart
            }
            onSeeAll={
              handleSeeAllProducts
            }
          />
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles =
  StyleSheet.create({
    /*
     * =====================================================
     * SCROLLVIEW
     * =====================================================
     */

    scrollView: {
      flex: 1,

      margin: 0,

      padding: 0,
    },

    /*
     * =====================================================
     * CONTENEDOR
     * =====================================================
     */

    container: {
      width:
        "100%",

      paddingTop:
        0,

      paddingBottom:
        28,

      margin: 0,

      backgroundColor:
        Theme.colors.white,
    },

    /*
     * =====================================================
     * CONTENIDO
     * =====================================================
     */

    content: {
      width:
        "100%",

      margin: 0,

      paddingHorizontal:
        0,

      paddingTop:
        0,
    },

    /*
     * =====================================================
     * IDENTITY
     * =====================================================
     */

    identityWrapper: {
      width:
        "100%",

      marginTop:
        0,

      marginBottom:
        -4,

      padding: 0,
    },

    /*
     * =====================================================
     * STATS
     * =====================================================
     */

    statsWrapper: {
      width:
        "100%",

      margin: 0,

      padding: 0,
    },
  });
