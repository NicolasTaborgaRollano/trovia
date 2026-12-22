import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  Alert,
  ScrollView,
  StyleSheet,
} from "react-native";

import {
  router,
  useFocusEffect,
  useLocalSearchParams,
} from "expo-router";

import {
  Screen,
} from "@/components/Screen";

import {
  Theme,
} from "@/theme";

import {
  comercioService,
  Comercio,
} from "@/features/home/services/comercio.services";

import {
  productoService,
  Producto,
} from "@/features/home/services/producto.services";

import {
  favoritoService,
} from "@/features/home/services/favorito.services";

import { addCatalogProductToCart } from "@/features/home/services/catalog-cart.services";

import {
  StoreCategoryHero,
} from "@/features/comercios/components/StoreCategoryHero";

import {
  StoreCategoryHeader,
} from "@/features/comercios/components/StoreCategoryHeader";

import {
  StoreCategoryTabs,
} from "@/features/comercios/components/StoreCategoryTabs";

import {
  StoreCategoryToolbar,
} from "@/features/comercios/components/StoreCategoryToolbar";

import {
  StoreCategoryGrid,
} from "@/features/comercios/components/StoreCategoryGrid";

import {
  StoreCategoryStatus,
} from "@/features/comercios/components/StoreCategoryStatus";

import {
  getFinitePrice,
  getProductOfferPrice,
  getProductPrice,
  getUniqueProductCategories,
  normalizeCatalogLabel,
} from "@/features/comercios/utils/catalog.utils";

import {
  getCategoryImage,
} from "@/features/comercios/utils/categoryImages";

type OrdenProductos =
  | "Nombre A-Z"
  | "Precio menor"
  | "Precio mayor";

export default function StoreCategoryScreen() {
  const {
    id,
    categoria,
    categoria_filtro: categoriaFiltroParam,
    comercio_id: comercioFiltroParam,
    precio_min: precioMinParam,
    precio_max: precioMaxParam,
    ofertas: ofertasParam,
    orden: ordenParam,
  } = useLocalSearchParams<{
    id: string;

    categoria: string;
    categoria_filtro?: string;
    comercio_id?: string;
    precio_min?: string;
    precio_max?: string;
    ofertas?: string;
    orden?: string;
  }>();

  /*
   * =====================================================
   * STATE
   * =====================================================
   */

  const [
    comercio,
    setComercio,
  ] = useState<
    Comercio | null
  >(
    null
  );

  const [
    productos,
    setProductos,
  ] = useState<
    Producto[]
  >(
    []
  );

  const [
    favoritosIds,
    setFavoritosIds,
  ] = useState<
    Set<string>
  >(
    new Set()
  );

  const [
    loading,
    setLoading,
  ] = useState(
    true
  );

  const [
    error,
    setError,
  ] = useState<
    string | null
  >(
    null
  );

  /*
   * =====================================================
   * CATEGORÍA ACTUAL
   * =====================================================
   */

  const categoriaActual =
    categoria ||
    "Todos";

  const categoriaFiltro =
    categoriaFiltroParam?.trim() ||
    "";

  const comercioFiltro =
    comercioFiltroParam?.trim() ||
    "";

  const precioMinFiltro =
    getFinitePrice(precioMinParam);

  const precioMaxFiltro =
    getFinitePrice(precioMaxParam);

  const soloOfertas =
    ofertasParam === "true";

  const orden: OrdenProductos =
    ordenParam === "precio_asc"
      ? "Precio menor"
      : ordenParam === "precio_desc"
        ? "Precio mayor"
        : "Nombre A-Z";

  const skipNextFocusReload =
    useRef(false);

  /*
   * =====================================================
   * CARGAR COMERCIO + PRODUCTOS
   * =====================================================
   */

  useFocusEffect(
    useCallback(
      () => {
        if (skipNextFocusReload.current) {
          skipNextFocusReload.current = false;
          return;
        }

        let mounted =
          true;

        async function loadData() {
          if (
            !id
          ) {
            setError(
              "Comercio no encontrado."
            );

            setLoading(
              false
            );

            return;
          }

          try {
            setLoading(
              true
            );

            setError(
              null
            );

            const [
              comercioResponse,
              productosResponse,
            ] =
              await Promise.all([
                comercioService.getComercioById(
                  id
                ),

                productoService.getProductosByComercio(
                  id
                ),
              ]);

            if (
              !mounted
            ) {
              return;
            }

            if (
              comercioResponse.success
            ) {
              setComercio(
                comercioResponse.comercio
              );
            } else {
              setError(
                "No se pudo cargar la tienda."
              );

              return;
            }

            if (
              productosResponse.success
            ) {
              setProductos(
                productosResponse.productos
              );
            } else {
              setProductos(
                []
              );
            }
          } catch (error) {
            console.error(
              "Error cargando categoría de comercio:",
              error
            );

            if (
              mounted
            ) {
              setError(
                "No se pudo cargar esta categoría."
              );
            }
          } finally {
            if (
              mounted
            ) {
              setLoading(
                false
              );
            }
          }
        }

        loadData();

        return () => {
          mounted =
            false;
        };
      },
      [
        id,
      ]
    )
  );

  /*
   * =====================================================
   * FAVORITOS
   * =====================================================
   */

  useEffect(() => {
    let mounted =
      true;

    async function loadFavoritos() {
      try {
        const response =
          await favoritoService.getFavoritos();

        if (
          !mounted ||
          !response.success
        ) {
          return;
        }

        setFavoritosIds(
          new Set(
            response.favoritos.map(
              (
                producto
              ) =>
                producto.id
            )
          )
        );
      } catch (error) {
        console.error(
          "Error cargando favoritos:",
          error
        );
      }
    }

    loadFavoritos();

    return () => {
      mounted =
        false;
    };
  }, []);

  /*
   * =====================================================
   * CATEGORÍAS DEL COMERCIO
   * =====================================================
   */

  const categorias =
    useMemo(
      () => getUniqueProductCategories(productos),
      [productos]
    );

  /*
   * =====================================================
   * SI LA CATEGORÍA YA NO EXISTE
   * =====================================================
   */

  useEffect(() => {
    if (
      loading
    ) {
      return;
    }

    if (
      categoriaActual ===
      "Todos"
    ) {
      return;
    }

    const categoriaNormalizada =
      normalizeCatalogLabel(categoriaActual);

    const existe = categorias.some(
      (categoriaDisponible) =>
        normalizeCatalogLabel(categoriaDisponible) ===
        categoriaNormalizada
    );

    if (
      !existe
    ) {
      router.setParams({
        categoria:
          "Todos",
      });
    }
  }, [
    loading,
    categorias,
    categoriaActual,
  ]);

  /*
   * =====================================================
   * FILTRAR Y ORDENAR PRODUCTOS
   * =====================================================
   */

  const productosFiltrados =
    useMemo(
      () => {
        let resultado = [...productos];

        /*
         * CATEGORÍA
         */

        if (
          categoriaActual !==
          "Todos"
        ) {
          resultado =
            resultado.filter(
              (
                producto
              ) =>
                typeof producto.categoria === "string" &&
                normalizeCatalogLabel(producto.categoria) ===
                  normalizeCatalogLabel(categoriaActual)
            );
        }

        if (categoriaFiltro) {
          resultado = resultado.filter(
            (producto) =>
              typeof producto.categoria === "string" &&
              normalizeCatalogLabel(producto.categoria) ===
                normalizeCatalogLabel(categoriaFiltro)
          );
        }

        if (comercioFiltro) {
          resultado = resultado.filter(
            (producto) => producto.comercio_id === comercioFiltro
          );
        }

        if (
          precioMinFiltro !== null ||
          precioMaxFiltro !== null
        ) {
          resultado = resultado.filter((producto) => {
            const precio = getProductPrice(producto);

            return (
              precio !== null &&
              (precioMinFiltro === null || precio >= precioMinFiltro) &&
              (precioMaxFiltro === null || precio <= precioMaxFiltro)
            );
          });
        }

        /*
         * OFERTAS
         */

        if (
          soloOfertas
        ) {
          resultado =
            resultado.filter(
              (
                producto
              ) =>
                getProductOfferPrice(producto) !== null
            );
        }

        /*
         * ORDEN
         */

        switch (
          orden
        ) {
          case "Precio menor":
            resultado.sort(
              (
                a,
                b
              ) =>
                compareProductPrices(a, b)
            );

            break;

          case "Precio mayor":
            resultado.sort(
              (
                a,
                b
              ) =>
                compareProductPrices(a, b, true)
            );

            break;

          case "Nombre A-Z":
            resultado.sort(
              (
                a,
                b
              ) =>
                a.nombre.localeCompare(
                  b.nombre
                )
            );

            break;

          default:
            resultado.sort((a, b) =>
              a.nombre.localeCompare(b.nombre)
            );
        }

        return resultado;
      },
      [
        productos,
        categoriaActual,
        categoriaFiltro,
        comercioFiltro,
        precioMinFiltro,
        precioMaxFiltro,
        soloOfertas,
        orden,
      ]
    );

  const activeFilterCount = [
    Boolean(categoriaFiltro),
    Boolean(comercioFiltro),
    precioMinFiltro !== null,
    precioMaxFiltro !== null,
    soloOfertas,
  ].filter(Boolean).length;

  /*
   * =====================================================
   * PRECIO
   * =====================================================
   */

  function compareProductPrices(
    a: Producto,
    b: Producto,
    descending = false
  ) {
    const priceA = getProductPrice(a);
    const priceB = getProductPrice(b);

    if (priceA === null) {
      return priceB === null
        ? a.nombre.localeCompare(b.nombre)
        : 1;
    }

    if (priceB === null) {
      return -1;
    }

    return descending
      ? priceB - priceA
      : priceA - priceB;
  }

  /*
   * =====================================================
   * VOLVER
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
    router.push("/carrito");
  }

  /*
   * =====================================================
   * CAMBIAR CATEGORÍA
   * =====================================================
   */

  function handleCategorySelect(
    nuevaCategoria: string
  ) {
    router.setParams({
      categoria:
        nuevaCategoria,
    });
  }

  /*
   * =====================================================
   * PRODUCTO
   * =====================================================
   */

  function handleProductoPress(
    productoId: string
  ) {
    router.push({
      pathname:
        "/producto/[id]",

      params: {
        id:
          productoId,
      },
    });
  }

  /*
   * =====================================================
   * FAVORITOS
   * =====================================================
   */

  async function handleFavorite(
    productoId: string
  ) {
    try {
      const esFavorito =
        favoritosIds.has(
          productoId
        );

      if (
        esFavorito
      ) {
        const response =
          await favoritoService.quitarFavorito(
            productoId
          );

        if (
          response.success
        ) {
          setFavoritosIds(
            (
              actuales
            ) => {
              const nuevos =
                new Set(
                  actuales
                );

              nuevos.delete(
                productoId
              );

              return nuevos;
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
          (
            actuales
          ) => {
            const nuevos =
              new Set(
                actuales
              );

            nuevos.add(
              productoId
            );

            return nuevos;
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
   * FILTROS
   * =====================================================
   */

  function handleFiltersPress() {
    skipNextFocusReload.current = true;

    router.push({
      pathname: "/filtros",
      params: {
        contexto_comercio_id: id,
        contexto_categoria: categoriaActual,
        categoria: categoriaFiltro,
        comercio_id: comercioFiltro,
        precio_min: precioMinParam ?? "",
        precio_max: precioMaxParam ?? "",
        ofertas: soloOfertas ? "true" : "false",
        orden:
          orden === "Precio menor"
            ? "precio_asc"
            : orden === "Precio mayor"
              ? "precio_desc"
              : "relevancia",
      },
    });
  }

  /*
   * =====================================================
   * ORDEN
   * =====================================================
   */

  function handleOrderPress() {
    const siguienteOrden: OrdenProductos =
      orden === "Nombre A-Z"
        ? "Precio menor"
        : orden === "Precio menor"
          ? "Precio mayor"
          : "Nombre A-Z";

    router.setParams({
      orden:
        siguienteOrden === "Precio menor"
          ? "precio_asc"
          : siguienteOrden === "Precio mayor"
            ? "precio_desc"
            : "relevancia",
    });
  }

  /*
   * =====================================================
   * LOADING
   * =====================================================
   */

  if (
    loading
  ) {
    return (
      <Screen>
        <StoreCategoryStatus
          loading
          error={
            null
          }
          empty={
            false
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
        <StoreCategoryStatus
          loading={
            false
          }
          error={
            error ??
            "Comercio no encontrado."
          }
          empty={
            false
          }
        />
      </Screen>
    );
  }

  /*
   * =====================================================
   * UI
   * =====================================================
   */

  return (
    <Screen padded={false}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={
          false
        }
        contentContainerStyle={
          styles.container
        }
      >
        <StoreCategoryHero
          imageUrl={
            comercio.imagen_url
          }
          fallbackImage={
            getCategoryImage(categoriaActual)
          }
          onBack={
            handleGoBack
          }
          onCart={
            handleCart
          }
        />

        <StoreCategoryHeader
          categoria={
            categoriaActual
          }
          comercioNombre={
            comercio.nombre
          }
          filterCount={
            activeFilterCount
          }
          onFiltersPress={
            handleFiltersPress
          }
        />

        {/* =============================================
         * CATEGORÍAS
         * ============================================= */}

        <StoreCategoryTabs
          categorias={
            categorias
          }
          selected={
            categoriaActual
          }
          onSelect={
            handleCategorySelect
          }
        />

        <StoreCategoryToolbar
          cantidad={
            productosFiltrados.length
          }
          orden={
            orden
          }
          onOrderPress={
            handleOrderPress
          }
        />

        {productosFiltrados.length ===
        0 ? (
          <StoreCategoryStatus
            loading={
              false
            }
            error={
              null
            }
          emptyMessage={
            activeFilterCount > 0
              ? "No hay productos que coincidan con los filtros seleccionados."
              : undefined
          }
            empty
          />
        ) : (
          <StoreCategoryGrid
            productos={
              productosFiltrados
            }
            favoritosIds={
              favoritosIds
            }
            onProductoPress={
              handleProductoPress
            }
            onFavorite={
              handleFavorite
            }
            onAddCart={
              handleAddCart
            }
          />
        )}
      </ScrollView>
    </Screen>
  );
}

const styles =
  StyleSheet.create({
    scrollView: {
      flex: 1,
      margin: 0,
      padding: 0,
    },

    container: {
      paddingBottom:
        30,

      backgroundColor:
        Theme.colors.white,
    },
  });
